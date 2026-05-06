import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, Search, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

const CategoriesManager = ({ categorias, loading, fetchData }) => {
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [viewingCat, setViewingCat] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '' });
  const [formErrors, setFormErrors] = useState({ nombre: '' });

  const categoryIcons = {
    1: '💄', 2: '🧴', 3: '💇', 4: '🌸', 5: '🧼', 6: '💅'
  };

  // Validar formulario
  const validateForm = () => {
    const errors = { nombre: '' };
    let isValid = true;

    if (!formData.nombre.trim()) {
      errors.nombre = 'El nombre de la categoría es requerido';
      isValid = false;
    } else if (formData.nombre.length < 3) {
      errors.nombre = 'El nombre debe tener al menos 3 caracteres';
      isValid = false;
    } else if (formData.nombre.length > 50) {
      errors.nombre = 'El nombre no puede exceder 50 caracteres';
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Por favor, corrige los errores del formulario');
      return;
    }
    
    setSaving(true);
    try {
      if (editingCat) {
        const updateData = {
          nombre: formData.nombre.trim(),
          descripcion: formData.descripcion || ''
        };
        
        await axios.put(`${API_URL}/Categorias/${editingCat.idCategoria}`, updateData);
        toast.success('Categoría actualizada exitosamente');
      } else {
        const newData = {
          nombre: formData.nombre.trim(),
          descripcion: formData.descripcion || ''
        };
        
        await axios.post(`${API_URL}/Categorias`, newData);
        toast.success('Categoría creada exitosamente');
      }
      
      await fetchData();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error completo:', error);
      
      if (error.response?.status === 400) {
        toast.error(error.response.data?.message || 'Datos inválidos. Verifica los campos.');
      } else if (error.response?.status === 409) {
        toast.error('Ya existe una categoría con ese nombre');
      } else if (error.response?.status === 404) {
        toast.error('Categoría no encontrada');
      } else if (error.response?.status === 500) {
        toast.error('Error del servidor. Contacta al administrador.');
      } else {
        toast.error(error.response?.data?.message || 'Error al guardar la categoría');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!categoryToDelete || !categoryToDelete.idCategoria) return;
    
    setDeleting(true);
    try {
      await axios.delete(`${API_URL}/Categorias/${categoryToDelete.idCategoria}`);
      toast.success('Categoría eliminada exitosamente');
      await fetchData();
      setShowDeleteModal(false);
      setCategoryToDelete(null);
    } catch (error) {
      console.error('Error al eliminar:', error);
      
      if (error.response?.status === 404) {
        toast.error('Categoría no encontrada');
      } else if (error.response?.status === 409) {
        toast.error('No se puede eliminar la categoría porque tiene productos asociados');
      } else {
        toast.error(error.response?.data?.message || 'Error al eliminar la categoría');
      }
    } finally {
      setDeleting(false);
    }
  };

  const openModal = (cat = null) => {
    if (cat) {
      setEditingCat({ idCategoria: cat.idCategoria });
      setFormData({ 
        nombre: cat.nombre || '', 
        descripcion: cat.descripcion || '' 
      });
    } else {
      setEditingCat(null);
      setFormData({ nombre: '', descripcion: '' });
    }
    setFormErrors({ nombre: '' });
    setShowModal(true);
  };

  const openViewModal = (cat) => {
    setViewingCat(cat);
    setShowViewModal(true);
  };

  const resetForm = () => {
    setFormData({ nombre: '', descripcion: '' });
    setEditingCat(null);
    setFormErrors({ nombre: '' });
  };

  const filteredCategories = categorias.filter(cat => 
    cat && cat.nombre && (
      cat.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (cat.descripcion && cat.descripcion.toLowerCase().includes(searchTerm.toLowerCase()))
    )
  );

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar categorías..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
        <button
          onClick={() => openModal()}
          className="bg-gradient-to-r from-primary to-secondary text-white px-6 py-2 rounded-xl flex items-center space-x-2 hover:shadow-lg transition-all"
        >
          <Plus size={20} />
          <span>Nueva Categoría</span>
        </button>
      </div>

      {/* Categories Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
          {filteredCategories.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <p className="text-gray-500">No se encontraron categorías</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredCategories.map((cat) => (
                <motion.div
                  key={cat.idCategoria}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-lg transition-all group"
                >
                  <div className="text-5xl mb-3 text-center">
                    {categoryIcons[cat.idCategoria] || '📦'}
                  </div>
                  <h4 className="font-bold text-center text-gray-800 line-clamp-1">{cat.nombre}</h4>
                  <p className="text-xs text-gray-500 text-center mt-1 line-clamp-2">
                    {cat.descripcion || 'Sin descripción'}
                  </p>
                  <div className="flex justify-center space-x-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => openViewModal(cat)} 
                      className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Ver detalles"
                    >
                      <Eye size={16} />
                    </button>
                    <button 
                      onClick={() => openModal(cat)} 
                      className="p-2 text-green-500 hover:bg-green-50 rounded-lg transition-colors"
                      title="Editar"
                    >
                      <Edit size={16} />
                    </button>
                    <button 
                      onClick={() => {
                        setCategoryToDelete(cat);
                        setShowDeleteModal(true);
                      }} 
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Modal para crear/editar categoría */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-md w-full shadow-2xl"
            >
              <div className="flex justify-between items-center p-6 border-b">
                <h3 className="text-xl font-bold">{editingCat ? '✏️ Editar Categoría' : '✨ Nueva Categoría'}</h3>
                <button 
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }} 
                  className="text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2 font-medium">
                    Nombre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => {
                      setFormData({ ...formData, nombre: e.target.value });
                      if (formErrors.nombre) setFormErrors({ ...formErrors, nombre: '' });
                    }}
                    className={`w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent ${
                      formErrors.nombre ? 'border-red-500' : 'border-gray-300'
                    }`}
                    required
                    placeholder="Ej: Maquillaje"
                  />
                  {formErrors.nombre && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.nombre}</p>
                  )}
                </div>
                <div>
                  <label className="block text-gray-700 mb-2 font-medium">Descripción</label>
                  <textarea
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                    rows="3"
                    placeholder="Breve descripción de la categoría (opcional)"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.descripcion.length}/500 caracteres
                  </p>
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button" 
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }} 
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                    disabled={saving}
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    disabled={saving}
                    className="flex-1 bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      editingCat ? 'Actualizar' : 'Crear'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal para ver detalles - SIN ID */}
      <AnimatePresence>
        {showViewModal && viewingCat && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden"
            >
              <div className="bg-gradient-to-r from-primary to-secondary p-5 text-center">
                <div className="text-7xl mb-3">
                  {categoryIcons[viewingCat.idCategoria] || '📦'}
                </div>
                <h3 className="text-2xl font-bold text-white">{viewingCat.nombre}</h3>
              </div>
              
              <div className="p-6">
                <div className="space-y-4">
                  {/* Información de la categoría (sin ID) */}
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">🏷️</div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 mb-1">Nombre</p>
                        <p className="text-gray-800 font-semibold text-lg">{viewingCat.nombre}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">📝</div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 mb-1">Descripción</p>
                        <p className="text-gray-700">{viewingCat.descripcion || 'Sin descripción'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">📅</div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 mb-1">Fecha de creación</p>
                        <p className="text-gray-700">{viewingCat.createdAt ? new Date(viewingCat.createdAt).toLocaleDateString() : 'No disponible'}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowViewModal(false);
                      openModal(viewingCat);
                    }}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Edit size={16} />
                    <span>Editar Categoría</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowViewModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de confirmación de eliminación */}
      <AnimatePresence>
        {showDeleteModal && categoryToDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden"
            >
              <div className="bg-gradient-to-r from-red-500 to-pink-500 p-4 text-center">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-2">
                  <AlertTriangle className="text-red-500" size={32} />
                </div>
                <h3 className="text-xl font-bold text-white">Confirmar Eliminación</h3>
              </div>
              
              <div className="p-6 text-center">
                <p className="text-gray-700 mb-3">
                  ¿Estás seguro de que deseas eliminar esta categoría?
                </p>
                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <div className="text-center">
                    <div className="text-5xl mb-2">
                      {categoryIcons[categoryToDelete.idCategoria] || '📦'}
                    </div>
                    <p className="font-bold text-gray-800 text-lg">{categoryToDelete.nombre}</p>
                    {categoryToDelete.descripcion && (
                      <p className="text-sm text-gray-500 mt-2">{categoryToDelete.descripcion}</p>
                    )}
                  </div>
                </div>
                <p className="text-sm text-red-600 mb-5">
                  ⚠️ Esta acción no se puede deshacer. Los productos en esta categoría quedarán sin categoría.
                </p>
                
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteModal(false);
                      setCategoryToDelete(null);
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                    disabled={deleting}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteConfirm}
                    disabled={deleting}
                    className="flex-1 bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-2 rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {deleting ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <>
                        <Trash2 size={16} />
                        <span>Eliminar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CategoriesManager;