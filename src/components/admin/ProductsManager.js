import React, { useState } from 'react';
import { Plus, Edit, Trash2, Eye, Search, TrendingUp, TrendingDown, Package, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import axios from 'axios';
import ProductModal from './ProductModal';

const API_URL = 'http://localhost:5000/api';

const ProductsManager = ({ productos, loading, setLoading, fetchData, categorias }) => {
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleting, setDeleting] = useState(false);

  const formatPrice = (price) => {
    return `Bs. ${parseFloat(price).toFixed(2)}`;
  };

  const handleDeleteClick = (producto) => {
    setProductToDelete(producto);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    
    setDeleting(true);
    try {
      await axios.delete(`${API_URL}/Productos/${productToDelete.idProducto}`);
      toast.success('Producto eliminado exitosamente');
      fetchData();
      setShowDeleteModal(false);
      setProductToDelete(null);
    } catch (error) {
      toast.error('Error al eliminar el producto');
    } finally {
      setDeleting(false);
    }
  };

  const handleViewDetails = (producto) => {
    setSelectedProduct(producto);
    setShowDetailModal(true);
  };

  const filteredProducts = productos.filter(p => 
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.marca?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalStock = productos.reduce((sum, p) => sum + p.stock, 0);
  const lowStock = productos.filter(p => p.stock < 10).length;

  return (
    <div>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Productos</p>
              <p className="text-2xl font-bold text-green-600">{productos.length}</p>
            </div>
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
              <TrendingUp className="text-white" size={24} />
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Stock Total</p>
              <p className="text-2xl font-bold text-blue-600">{totalStock} uds</p>
            </div>
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
              <Package className="text-white" size={24} />
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Stock Bajo</p>
              <p className="text-2xl font-bold text-red-600">{lowStock} productos</p>
            </div>
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
              <TrendingDown className="text-white" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar productos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
        <button
          onClick={() => {
            setEditingProduct(null);
            setShowModal(true);
          }}
          className="bg-gradient-to-r from-primary to-secondary text-white px-6 py-2 rounded-xl flex items-center space-x-2 hover:shadow-lg transition-all"
        >
          <Plus size={20} />
          <span>Nuevo Producto</span>
        </button>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((producto) => (
            <div key={producto.idProducto} className="bg-white rounded-xl border border-gray-100 hover:shadow-lg transition-all group">
              <div className="relative h-48 overflow-hidden rounded-t-xl">
                <img
                  src={producto.imagenUrl || 'https://via.placeholder.com/300x200?text=Producto'}
                  alt={producto.nombre}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {producto.stock < 10 && producto.stock > 0 && (
                  <span className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full">
                    ¡Últimas {producto.stock}!
                  </span>
                )}
                {producto.stock === 0 && (
                  <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                    Agotado
                  </span>
                )}
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-gray-800">{producto.nombre}</h3>
                    <p className="text-sm text-gray-500">{producto.marca || 'Sin marca'}</p>
                  </div>
                  <span className="text-sm px-2 py-1 bg-gray-100 rounded-full text-gray-600">
                    {producto.categoriaNombre}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-3">
                  <div>
                    <p className="text-2xl font-bold text-primary">{formatPrice(producto.precio)}</p>
                    <p className={`text-sm ${producto.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      Stock: {producto.stock} uds
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => handleViewDetails(producto)}
                      className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" 
                      title="Ver detalles"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      onClick={() => {
                        setEditingProduct(producto);
                        setShowModal(true);
                      }}
                      className="p-2 text-green-500 hover:bg-green-50 rounded-lg transition-colors"
                      title="Editar"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(producto)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal para crear/editar producto */}
      <ProductModal
        show={showModal}
        onClose={() => setShowModal(false)}
        editingProduct={editingProduct}
        fetchData={fetchData}
        categorias={categorias}
      />

      {/* Modal de detalles del producto */}
      <AnimatePresence>
        {showDetailModal && selectedProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="relative">
                {/* Imagen de cabecera */}
                <div className="relative h-64 overflow-hidden rounded-t-2xl">
                  <img
                    src={selectedProduct.imagenUrl || 'https://via.placeholder.com/800x400?text=Producto'}
                    alt={selectedProduct.nombre}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors"
                  >
                    <X size={24} />
                  </button>
                  
                  {/* Badges */}
                  <div className="absolute bottom-4 left-4 flex gap-2">
                    {selectedProduct.stock < 10 && selectedProduct.stock > 0 && (
                      <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full">
                        ¡Últimas {selectedProduct.stock} unidades!
                      </span>
                    )}
                    {selectedProduct.stock === 0 && (
                      <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                        Agotado
                      </span>
                    )}
                  </div>
                </div>

                {/* Contenido */}
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">{selectedProduct.nombre}</h2>
                      <p className="text-gray-500 mt-1">{selectedProduct.marca || 'Sin marca'}</p>
                    </div>
                    <span className="px-3 py-1 bg-gray-100 rounded-full text-gray-600 text-sm">
                      {selectedProduct.categoriaNombre}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-green-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Precio</p>
                      <p className="text-2xl font-bold text-green-600">{formatPrice(selectedProduct.precio)}</p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Stock disponible</p>
                      <p className={`text-2xl font-bold ${selectedProduct.stock > 0 ? 'text-blue-600' : 'text-red-600'}`}>
                        {selectedProduct.stock} unidades
                      </p>
                    </div>
                  </div>

                  {selectedProduct.descripcion && (
                    <div className="mb-6">
                      <h3 className="font-semibold text-gray-800 mb-2">Descripción</h3>
                      <p className="text-gray-600 leading-relaxed">{selectedProduct.descripcion}</p>
                    </div>
                  )}

                  <div className="border-t pt-4">
                    <h3 className="font-semibold text-gray-800 mb-2">Información adicional</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-500">Código de producto:</span>
                        <span className="font-medium text-gray-700">{selectedProduct.idProducto}</span>
                      </div>
                      {selectedProduct.codigoBarra && (
                        <div className="flex justify-between py-2 border-b">
                          <span className="text-gray-500">Código de barras:</span>
                          <span className="font-medium text-gray-700">{selectedProduct.codigoBarra}</span>
                        </div>
                      )}
                      {selectedProduct.createdAt && (
                        <div className="flex justify-between py-2 border-b">
                          <span className="text-gray-500">Fecha de registro:</span>
                          <span className="font-medium text-gray-700">
                            {new Date(selectedProduct.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6 pt-4 border-t">
                    <button
                      onClick={() => {
                        setShowDetailModal(false);
                        setEditingProduct(selectedProduct);
                        setShowModal(true);
                      }}
                      className="flex-1 px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <Edit size={16} /> Editar Producto
                    </button>
                    <button
                      onClick={() => setShowDetailModal(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de confirmación de eliminación */}
      <AnimatePresence>
        {showDeleteModal && productToDelete && (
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
                  ¿Estás seguro de que deseas eliminar este producto?
                </p>
                <div className="bg-gray-50 rounded-xl p-3 mb-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={productToDelete.imagenUrl || 'https://via.placeholder.com/50'} 
                      alt={productToDelete.nombre}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="text-left">
                      <p className="font-bold text-gray-800">{productToDelete.nombre}</p>
                      <p className="text-sm text-gray-500">{productToDelete.marca || 'Sin marca'}</p>
                      <p className="text-xs text-primary font-bold">{formatPrice(productToDelete.precio)}</p>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-red-600 mb-4">
                  ⚠️ Esta acción no se puede deshacer. El producto será eliminado permanentemente.
                </p>
                
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteModal(false);
                      setProductToDelete(null);
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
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

export default ProductsManager;