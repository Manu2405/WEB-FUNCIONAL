import React, { useState } from 'react';
import { Plus, Edit, Trash2, X, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

const PaymentsManager = ({ metodosPago, loading, fetchData }) => {
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [paymentToDelete, setPaymentToDelete] = useState(null);
  const [formData, setFormData] = useState({ tipo: '', descripcion: '' });
  const [deleting, setDeleting] = useState(false);

  const paymentIcons = {
    'Tarjeta de Crédito': '💳',
    'Yape': '📱',
    'Plin': '📲',
    'Transferencia Bancaria': '🏦',
    'Efectivo': '💵'
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPayment) {
        await axios.put(`${API_URL}/MetodosPago/${editingPayment.idMetodoPago}`, formData);
        toast.success('Método de pago actualizado');
      } else {
        await axios.post(`${API_URL}/MetodosPago`, formData);
        toast.success('Método de pago creado');
      }
      fetchData();
      setShowModal(false);
      resetForm();
    } catch (error) {
      toast.error('Error al guardar');
    }
  };

  const handleDelete = async () => {
    if (!paymentToDelete) return;
    
    setDeleting(true);
    try {
      await axios.delete(`${API_URL}/MetodosPago/${paymentToDelete.idMetodoPago}`);
      toast.success('Método de pago eliminado');
      fetchData();
      setShowDeleteModal(false);
      setPaymentToDelete(null);
    } catch (error) {
      toast.error('Error al eliminar');
    } finally {
      setDeleting(false);
    }
  };

  const openDeleteModal = (payment) => {
    setPaymentToDelete(payment);
    setShowDeleteModal(true);
  };

  const resetForm = () => {
    setFormData({ tipo: '', descripcion: '' });
    setEditingPayment(null);
  };

  const openModal = (payment = null) => {
    if (payment) {
      setEditingPayment(payment);
      setFormData({ tipo: payment.tipo, descripcion: payment.descripcion || '' });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">Métodos de Pago</h3>
        <button
          onClick={() => openModal()}
          className="bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-xl flex items-center space-x-2 hover:shadow-lg transition-all"
        >
          <Plus size={20} />
          <span>Nuevo Método</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {metodosPago.map((metodo) => (
            <div key={metodo.idMetodoPago} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-lg transition-all group">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-3xl">
                    {paymentIcons[metodo.tipo] || '💳'}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">{metodo.tipo}</h4>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{metodo.descripcion || 'Sin descripción'}</p>
                  </div>
                </div>
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => openModal(metodo)} 
                    className="p-2 text-green-500 hover:bg-green-50 rounded-lg transition-colors"
                    title="Editar"
                  >
                    <Edit size={18} />
                  </button>
                  <button 
                    onClick={() => openDeleteModal(metodo)} 
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal para crear/editar método de pago */}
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
                <h3 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  {editingPayment ? '✏️ Editar Método' : '✨ Nuevo Método de Pago'}
                </h3>
                <button 
                  onClick={() => setShowModal(false)} 
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Tipo de Pago *</label>
                  <select
                    value={formData.tipo}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                    className="input-field"
                    required
                  >
                    <option value="">📌 Seleccionar método de pago</option>
                    <option value="Tarjeta de Crédito">💳 Tarjeta de Crédito/Débito</option>
                    <option value="Yape">📱 Yape</option>
                    <option value="Plin">📲 Plin</option>
                    <option value="Transferencia Bancaria">🏦 Transferencia Bancaria</option>
                    <option value="Efectivo">💵 Efectivo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Descripción</label>
                  <textarea
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    className="input-field"
                    rows="3"
                    placeholder="Información adicional sobre el método de pago (ej: número de cuenta, instrucciones, etc.)"
                  />
                  <p className="text-xs text-gray-400 mt-1">Máximo 200 caracteres</p>
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setShowModal(false)} 
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 btn-primary"
                  >
                    {editingPayment ? 'Actualizar' : 'Crear'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de confirmación de eliminación */}
      <AnimatePresence>
        {showDeleteModal && paymentToDelete && (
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
                <p className="text-gray-700 mb-2">
                  ¿Estás seguro de que deseas eliminar el método de pago?
                </p>
                <div className="bg-gray-50 rounded-xl p-3 mb-4">
                  <div className="flex items-center justify-center space-x-2">
                    <span className="text-2xl">{paymentIcons[paymentToDelete.tipo] || '💳'}</span>
                    <span className="font-bold text-gray-800">{paymentToDelete.tipo}</span>
                  </div>
                  {paymentToDelete.descripcion && (
                    <p className="text-xs text-gray-500 mt-1">{paymentToDelete.descripcion}</p>
                  )}
                </div>
                <p className="text-sm text-red-600 mb-4">
                  ⚠️ Esta acción no se puede deshacer.
                </p>
                
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteModal(false);
                      setPaymentToDelete(null);
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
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

export default PaymentsManager;