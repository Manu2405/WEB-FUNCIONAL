import React, { useState } from 'react';
import { Truck, Package, CheckCircle, Clock, Search, Eye, Filter, X, MapPin, Phone, Calendar, DollarSign, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

const ShipmentsManager = ({ envios, loading, fetchData }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedEnvio, setSelectedEnvio] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const updateShipmentStatus = async (id, status) => {
    try {
      await axios.patch(`${API_URL}/Envios/${id}/estado?estado=${status}`);
      toast.success(`Estado actualizado a ${status}`);
      fetchData();
    } catch (error) {
      toast.error('Error al actualizar estado');
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Entregado': return <CheckCircle size={16} className="text-green-500" />;
      case 'Enviado': return <Truck size={16} className="text-blue-500" />;
      default: return <Clock size={16} className="text-yellow-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Entregado': return 'bg-green-100 text-green-700';
      case 'Enviado': return 'bg-blue-100 text-blue-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Entregado': return { bg: 'bg-green-100', text: 'text-green-700', label: '✅ Entregado' };
      case 'Enviado': return { bg: 'bg-blue-100', text: 'text-blue-700', label: '🚚 Enviado' };
      default: return { bg: 'bg-yellow-100', text: 'text-yellow-700', label: '⏳ Pendiente' };
    }
  };

  const formatPrice = (price) => {
    return `Bs. ${parseFloat(price || 0).toFixed(2)}`;
  };

  const openDetailModal = (envio) => {
    setSelectedEnvio(envio);
    setShowDetailModal(true);
  };

  const filteredEnvios = envios?.filter(e => {
    const matchesSearch = e.direccion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         e.ciudad?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         e.idVenta?.toString().includes(searchTerm);
    const matchesStatus = filterStatus === 'all' || e.estado === filterStatus;
    return matchesSearch && matchesStatus;
  }) || [];

  const stats = {
    total: envios?.length || 0,
    pendientes: envios?.filter(e => e.estado === 'Pendiente').length || 0,
    enviados: envios?.filter(e => e.estado === 'Enviado').length || 0,
    entregados: envios?.filter(e => e.estado === 'Entregado').length || 0,
  };

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-gray-700">{stats.total}</p>
          <p className="text-sm text-gray-600">Total Envíos</p>
        </div>
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-yellow-600">{stats.pendientes}</p>
          <p className="text-sm text-gray-600">Pendientes</p>
        </div>
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-blue-600">{stats.enviados}</p>
          <p className="text-sm text-gray-600">Enviados</p>
        </div>
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-green-600">{stats.entregados}</p>
          <p className="text-sm text-gray-600">Entregados</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por dirección, ciudad o #pedido..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-primary"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border rounded-xl focus:ring-2 focus:ring-primary"
        >
          <option value="all">Todos los estados</option>
          <option value="Pendiente">Pendientes</option>
          <option value="Enviado">Enviados</option>
          <option value="Entregado">Entregados</option>
        </select>
      </div>

      {/* Shipments List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEnvios.map((envio) => (
            <div key={envio.idEnvio} className="bg-white rounded-xl border p-4 hover:shadow-md transition-all group">
              <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div className="flex-1 cursor-pointer" onClick={() => openDetailModal(envio)}>
                  <div className="flex items-center gap-2 mb-2">
                    <Package size={18} className="text-primary" />
                    <span className="font-semibold">Pedido #{envio.idVenta}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs flex items-center gap-1 ${getStatusColor(envio.estado)}`}>
                      {getStatusIcon(envio.estado)}
                      {envio.estado}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    📍 {envio.direccion}, {envio.ciudad}
                  </p>
                  {envio.referencia && (
                    <p className="text-xs text-gray-400 mt-1">📝 {envio.referencia}</p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-500">
                    {envio.fechaEnvio && <span>📅 Envío: {new Date(envio.fechaEnvio).toLocaleDateString()}</span>}
                    {envio.fechaEntrega && <span>✅ Entrega: {new Date(envio.fechaEntrega).toLocaleDateString()}</span>}
                  </div>
                </div>
                <div className="flex gap-2">
                  {envio.estado === 'Pendiente' && (
                    <button
                      onClick={() => updateShipmentStatus(envio.idEnvio, 'Enviado')}
                      className="px-3 py-1 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      Marcar Enviado
                    </button>
                  )}
                  {envio.estado === 'Enviado' && (
                    <button
                      onClick={() => updateShipmentStatus(envio.idEnvio, 'Entregado')}
                      className="px-3 py-1 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors"
                    >
                      Marcar Entregado
                    </button>
                  )}
                  <button
                    onClick={() => openDetailModal(envio)}
                    className="p-2 text-gray-400 hover:text-primary transition-colors rounded-lg hover:bg-gray-100"
                    title="Ver detalles"
                  >
                    <Eye size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredEnvios.length === 0 && (
            <div className="text-center py-12">
              <Truck size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No se encontraron envíos</p>
            </div>
          )}
        </div>
      )}

      {/* Modal de Detalles del Envío */}
      <AnimatePresence>
        {showDetailModal && selectedEnvio && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Header con gradiente según estado */}
              <div className={`p-5 text-white rounded-t-2xl ${
                selectedEnvio.estado === 'Entregado' ? 'bg-gradient-to-r from-green-500 to-emerald-600' :
                selectedEnvio.estado === 'Enviado' ? 'bg-gradient-to-r from-blue-500 to-cyan-600' :
                'bg-gradient-to-r from-yellow-500 to-orange-600'
              }`}>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Truck size={28} />
                    <div>
                      <h3 className="text-xl font-bold">Detalle del Envío</h3>
                      <p className="text-sm opacity-90">Pedido #{selectedEnvio.idVenta}</p>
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
                {/* Estado actual */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Estado Actual</p>
                      <div className="flex items-center gap-2 mt-1">
                        {getStatusIcon(selectedEnvio.estado)}
                        <span className={`font-semibold text-lg ${getStatusColor(selectedEnvio.estado)}`}>
                          {selectedEnvio.estado}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Última actualización</p>
                      <p className="text-sm font-medium">
                        {selectedEnvio.fechaEntrega ? new Date(selectedEnvio.fechaEntrega).toLocaleDateString() :
                         selectedEnvio.fechaEnvio ? new Date(selectedEnvio.fechaEnvio).toLocaleDateString() :
                         new Date().toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Información del destinatario */}
                <div className="border rounded-xl p-4">
                  <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <User size={18} className="text-primary" />
                    Información del Destinatario
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <MapPin size={16} className="text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Dirección</p>
                        <p className="font-medium">{selectedEnvio.direccion}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin size={16} className="text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Ciudad</p>
                        <p className="font-medium">{selectedEnvio.ciudad}</p>
                      </div>
                    </div>
                    {selectedEnvio.referencia && (
                      <div className="flex items-start gap-2">
                        <MapPin size={16} className="text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-600">Referencia</p>
                          <p className="font-medium">{selectedEnvio.referencia}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Timeline de seguimiento */}
                <div className="border rounded-xl p-4">
                  <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Clock size={18} className="text-primary" />
                    Línea de Tiempo
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        selectedEnvio.estado !== 'Pendiente' ? 'bg-green-100' : 'bg-gray-100'
                      }`}>
                        <Package size={16} className={selectedEnvio.estado !== 'Pendiente' ? 'text-green-600' : 'text-gray-400'} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Pedido Creado</p>
                        <p className="text-sm text-gray-500">
                          {new Date(selectedEnvio.createdAt || Date.now()).toLocaleDateString()}
                        </p>
                      </div>
                      {selectedEnvio.estado !== 'Pendiente' && (
                        <CheckCircle size={16} className="text-green-500" />
                      )}
                    </div>

                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        selectedEnvio.estado === 'Enviado' || selectedEnvio.estado === 'Entregado' ? 'bg-green-100' : 'bg-gray-100'
                      }`}>
                        <Truck size={16} className={selectedEnvio.estado === 'Enviado' || selectedEnvio.estado === 'Entregado' ? 'text-green-600' : 'text-gray-400'} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Enviado</p>
                        <p className="text-sm text-gray-500">
                          {selectedEnvio.fechaEnvio ? new Date(selectedEnvio.fechaEnvio).toLocaleDateString() : 'Pendiente'}
                        </p>
                      </div>
                      {selectedEnvio.estado === 'Enviado' && (
                        <CheckCircle size={16} className="text-green-500" />
                      )}
                    </div>

                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        selectedEnvio.estado === 'Entregado' ? 'bg-green-100' : 'bg-gray-100'
                      }`}>
                        <CheckCircle size={16} className={selectedEnvio.estado === 'Entregado' ? 'text-green-600' : 'text-gray-400'} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Entregado</p>
                        <p className="text-sm text-gray-500">
                          {selectedEnvio.fechaEntrega ? new Date(selectedEnvio.fechaEntrega).toLocaleDateString() : 'Pendiente'}
                        </p>
                      </div>
                      {selectedEnvio.estado === 'Entregado' && (
                        <CheckCircle size={16} className="text-green-500" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Información del repartidor */}
                {selectedEnvio.repartidor && (
                  <div className="border rounded-xl p-4">
                    <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <User size={18} className="text-primary" />
                      Información del Repartidor
                    </h4>
                    <div className="space-y-2">
                      <p className="font-medium">{selectedEnvio.repartidor}</p>
                      <p className="text-sm text-gray-500">Repartidor asignado</p>
                    </div>
                  </div>
                )}

                {/* Botones de acción */}
                <div className="flex gap-3 pt-2">
                  {selectedEnvio.estado === 'Pendiente' && (
                    <button
                      onClick={() => {
                        updateShipmentStatus(selectedEnvio.idEnvio, 'Enviado');
                        setShowDetailModal(false);
                      }}
                      className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-xl hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <Truck size={18} />
                      Marcar como Enviado
                    </button>
                  )}
                  {selectedEnvio.estado === 'Enviado' && (
                    <button
                      onClick={() => {
                        updateShipmentStatus(selectedEnvio.idEnvio, 'Entregado');
                        setShowDetailModal(false);
                      }}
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

export default ShipmentsManager;