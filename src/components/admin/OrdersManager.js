import React, { useState } from 'react';
import { Search, Package, Truck, CheckCircle, Clock, Eye, TrendingUp, X, MapPin, User, Calendar, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

const OrdersManager = ({ ventas, loading, fetchData }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const formatPrice = (price) => {
    return `Bs. ${parseFloat(price || 0).toFixed(2)}`;
  };

  const stats = {
    total: ventas.length,
    totalSales: ventas.reduce((sum, v) => sum + v.total, 0),
    pending: ventas.filter(v => v.estado === 'Pendiente').length,
    completed: ventas.filter(v => v.estado === 'Entregado').length,
    shipped: ventas.filter(v => v.estado === 'Enviado').length,
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await axios.patch(`${API_URL}/Ventas/${id}/estado?estado=${newStatus}`);
      toast.success(`Estado actualizado a ${newStatus}`);
      fetchData();
      if (showDetailModal) setShowDetailModal(false);
    } catch (error) {
      toast.error('Error al actualizar estado');
    }
  };

  const openDetailModal = (venta) => {
    setSelectedOrder(venta);
    setShowDetailModal(true);
  };

  const filteredOrders = ventas.filter(v => {
    const matchesSearch = v.usuario?.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         v.idVenta.toString().includes(searchTerm);
    const matchesStatus = filterStatus === 'all' || v.estado === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'Pendiente': return 'bg-yellow-100 text-yellow-700';
      case 'Enviado': return 'bg-blue-100 text-blue-700';
      case 'Entregado': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Pendiente': return <Clock size={14} />;
      case 'Enviado': return <Truck size={14} />;
      case 'Entregado': return <CheckCircle size={14} />;
      default: return <Package size={14} />;
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Pendiente': return { bg: 'bg-yellow-100', text: 'text-yellow-700', label: '⏳ Pendiente' };
      case 'Enviado': return { bg: 'bg-blue-100', text: 'text-blue-700', label: '🚚 Enviado' };
      case 'Entregado': return { bg: 'bg-green-100', text: 'text-green-700', label: '✅ Entregado' };
      default: return { bg: 'bg-gray-100', text: 'text-gray-700', label: '📦 Desconocido' };
    }
  };

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4">
          <p className="text-2xl font-bold text-purple-600">{formatPrice(stats.totalSales)}</p>
          <p className="text-sm text-gray-600">Ventas Totales</p>
        </div>
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4">
          <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
          <p className="text-sm text-gray-600">Pedidos</p>
        </div>
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4">
          <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
          <p className="text-sm text-gray-600">Pendientes</p>
        </div>
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4">
          <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
          <p className="text-sm text-gray-600">Completados</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por cliente o #pedido..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary"
        >
          <option value="all">Todos los estados</option>
          <option value="Pendiente">Pendientes</option>
          <option value="Enviado">Enviados</option>
          <option value="Entregado">Entregados</option>
        </select>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((venta) => (
            <div key={venta.idVenta} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-all group">
              <div className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1 cursor-pointer" onClick={() => openDetailModal(venta)}>
                    <div className="flex items-center space-x-3 flex-wrap gap-2">
                      <span className="font-bold text-gray-800">Pedido #{venta.idVenta}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(venta.estado)}`}>
                        {getStatusIcon(venta.estado)}
                        <span>{venta.estado}</span>
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      📅 {new Date(venta.fecha).toLocaleDateString()} - 👤 {venta.usuario?.nombre || 'Cliente'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xl font-bold text-primary">{formatPrice(venta.total)}</span>
                    <button
                      onClick={() => openDetailModal(venta)}
                      className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Ver detalles"
                    >
                      <Eye size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de Detalles del Pedido */}
      <AnimatePresence>
        {showDetailModal && selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Header con gradiente según estado */}
              <div className={`p-5 text-white rounded-t-2xl ${
                selectedOrder.estado === 'Entregado' ? 'bg-gradient-to-r from-green-500 to-emerald-600' :
                selectedOrder.estado === 'Enviado' ? 'bg-gradient-to-r from-blue-500 to-cyan-600' :
                'bg-gradient-to-r from-yellow-500 to-orange-600'
              }`}>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Package size={28} />
                    <div>
                      <h3 className="text-xl font-bold">Detalle del Pedido</h3>
                      <p className="text-sm opacity-90">Pedido #{selectedOrder.idVenta}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="text-white hover:text-gray-200 transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-5">
                {/* Información del cliente */}
                <div className="border rounded-xl p-4">
                  <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <User size={18} className="text-primary" />
                    Información del Cliente
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <p className="text-sm text-gray-500">Nombre</p>
                      <p className="font-medium">{selectedOrder.usuario?.nombre || 'Cliente'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium">{selectedOrder.usuario?.email || 'No disponible'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Teléfono</p>
                      <p className="font-medium">{selectedOrder.usuario?.telefono || 'No disponible'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Fecha del pedido</p>
                      <p className="font-medium">{new Date(selectedOrder.fecha).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                {/* Estado actual */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Estado Actual</p>
                      <div className="flex items-center gap-2 mt-1">
                        {getStatusIcon(selectedOrder.estado)}
                        <span className={`font-semibold text-lg ${getStatusColor(selectedOrder.estado)}`}>
                          {selectedOrder.estado}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Método de Pago</p>
                      <p className="font-medium">{selectedOrder.metodoPago || 'No especificado'}</p>
                    </div>
                  </div>
                </div>

                {/* Lista de productos */}
                <div className="border rounded-xl p-4">
                  <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Package size={18} className="text-primary" />
                    Productos
                  </h4>
                  <div className="space-y-3">
                    {selectedOrder.detalles?.map((detalle, idx) => (
                      <div key={idx} className="flex justify-between items-center py-2 border-b last:border-0">
                        <div>
                          <p className="font-medium">{detalle.productoNombre}</p>
                          <p className="text-sm text-gray-500">Cantidad: {detalle.cantidad} x {formatPrice(detalle.precioUnitario)}</p>
                        </div>
                        <p className="font-semibold">{formatPrice(detalle.subtotal)}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t flex justify-between font-bold">
                    <span>Total</span>
                    <span className="text-primary text-lg">{formatPrice(selectedOrder.total)}</span>
                  </div>
                </div>

                {/* Información de envío */}
                {selectedOrder.envio && (
                  <div className="border rounded-xl p-4">
                    <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <MapPin size={18} className="text-primary" />
                      Información de Envío
                    </h4>
                    <div className="space-y-2">
                      <div>
                        <p className="text-sm text-gray-500">Dirección</p>
                        <p className="font-medium">{selectedOrder.envio.direccion}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Ciudad</p>
                        <p className="font-medium">{selectedOrder.envio.ciudad}</p>
                      </div>
                      {selectedOrder.envio.referencia && (
                        <div>
                          <p className="text-sm text-gray-500">Referencia</p>
                          <p className="font-medium">{selectedOrder.envio.referencia}</p>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {selectedOrder.envio.fechaEnvio && (
                          <div>
                            <p className="text-sm text-gray-500">Fecha de envío</p>
                            <p className="font-medium">{new Date(selectedOrder.envio.fechaEnvio).toLocaleDateString()}</p>
                          </div>
                        )}
                        {selectedOrder.envio.fechaEntrega && (
                          <div>
                            <p className="text-sm text-gray-500">Fecha de entrega</p>
                            <p className="font-medium">{new Date(selectedOrder.envio.fechaEntrega).toLocaleDateString()}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Timeline de seguimiento */}
                <div className="border rounded-xl p-4">
                  <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Clock size={18} className="text-primary" />
                    Línea de Tiempo
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        selectedOrder.estado !== 'Pendiente' ? 'bg-green-100' : 'bg-gray-100'
                      }`}>
                        <Package size={16} className={selectedOrder.estado !== 'Pendiente' ? 'text-green-600' : 'text-gray-400'} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Pedido Creado</p>
                        <p className="text-sm text-gray-500">{new Date(selectedOrder.fecha).toLocaleDateString()}</p>
                      </div>
                      {selectedOrder.estado !== 'Pendiente' && (
                        <CheckCircle size={16} className="text-green-500" />
                      )}
                    </div>

                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        selectedOrder.estado === 'Enviado' || selectedOrder.estado === 'Entregado' ? 'bg-green-100' : 'bg-gray-100'
                      }`}>
                        <Truck size={16} className={selectedOrder.estado === 'Enviado' || selectedOrder.estado === 'Entregado' ? 'text-green-600' : 'text-gray-400'} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Pedido Enviado</p>
                        <p className="text-sm text-gray-500">
                          {selectedOrder.envio?.fechaEnvio ? new Date(selectedOrder.envio.fechaEnvio).toLocaleDateString() : 'Pendiente'}
                        </p>
                      </div>
                      {selectedOrder.estado === 'Enviado' && (
                        <CheckCircle size={16} className="text-green-500" />
                      )}
                    </div>

                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        selectedOrder.estado === 'Entregado' ? 'bg-green-100' : 'bg-gray-100'
                      }`}>
                        <CheckCircle size={16} className={selectedOrder.estado === 'Entregado' ? 'text-green-600' : 'text-gray-400'} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Pedido Entregado</p>
                        <p className="text-sm text-gray-500">
                          {selectedOrder.envio?.fechaEntrega ? new Date(selectedOrder.envio.fechaEntrega).toLocaleDateString() : 'Pendiente'}
                        </p>
                      </div>
                      {selectedOrder.estado === 'Entregado' && (
                        <CheckCircle size={16} className="text-green-500" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Botones de acción */}
                <div className="flex gap-3 pt-2">
                  {selectedOrder.estado === 'Pendiente' && (
                    <button
                      onClick={() => handleUpdateStatus(selectedOrder.idVenta, 'Enviado')}
                      className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-xl hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <Truck size={18} />
                      Marcar como Enviado
                    </button>
                  )}
                  {selectedOrder.estado === 'Enviado' && (
                    <button
                      onClick={() => handleUpdateStatus(selectedOrder.idVenta, 'Entregado')}
                      className="flex-1 bg-green-500 text-white px-4 py-2 rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <CheckCircle size={18} />
                      Marcar como Entregado
                    </button>
                  )}
                  <button
                    onClick={() => setShowDetailModal(false)}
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
    </div>
  );
};

export default OrdersManager;