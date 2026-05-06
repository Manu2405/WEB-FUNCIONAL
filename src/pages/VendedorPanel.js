import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Package, ShoppingCart, TrendingUp, Users, 
  Eye, Edit, Trash2, Plus, Search, X,
  AlertTriangle, CheckCircle, Clock, DollarSign
} from 'lucide-react';
import toast from 'react-hot-toast';
import ProductModal from '../components/admin/ProductModal';

const API_URL = 'http://localhost:5000/api';

const VendedorPanel = () => {
  const { user, isVendedor, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [activeTab, setActiveTab] = useState('products');
  const [searchTerm, setSearchTerm] = useState('');
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    if (!isVendedor && !isAdmin) {
      navigate('/');
      toast.error('No tienes acceso a este panel');
    } else {
      fetchData();
    }
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'products') {
        const productsRes = await axios.get(`${API_URL}/Productos`);
        setProductos(productsRes.data);
        const categoriesRes = await axios.get(`${API_URL}/Categorias`);
        setCategorias(categoriesRes.data);
      } else if (activeTab === 'sales') {
        const ventasRes = await axios.get(`${API_URL}/Ventas`);
        setVentas(ventasRes.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este producto?')) {
      try {
        await axios.delete(`${API_URL}/Productos/${id}`);
        toast.success('Producto eliminado');
        fetchData();
      } catch (error) {
        toast.error('Error al eliminar');
      }
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await axios.patch(`${API_URL}/Ventas/${id}/estado?estado=${newStatus}`);
      toast.success(`Estado actualizado a ${newStatus}`);
      fetchData();
    } catch (error) {
      toast.error('Error al actualizar estado');
    }
  };

  const formatPrice = (price) => {
    return `Bs. ${parseFloat(price).toFixed(2)}`;
  };

  const filteredProducts = productos.filter(p =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.marca?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    totalProducts: productos.length,
    lowStock: productos.filter(p => p.stock < 10).length,
    totalSales: ventas.reduce((sum, v) => sum + v.total, 0),
    pendingOrders: ventas.filter(v => v.estado === 'Pendiente').length,
  };

  const tabs = [
    { id: 'products', name: 'Mis Productos', icon: Package },
    { id: 'sales', name: 'Mis Ventas', icon: ShoppingCart },
    { id: 'stats', name: 'Estadísticas', icon: TrendingUp },
  ];

  const getStatusColor = (status) => {
    switch(status) {
      case 'Pendiente': return 'bg-yellow-100 text-yellow-700';
      case 'Enviado': return 'bg-blue-100 text-blue-700';
      case 'Entregado': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (!isVendedor && !isAdmin) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Panel del Vendedor
          </h1>
          <p className="text-gray-600 mt-1">
            Bienvenido, {user?.nombre} - Gestiona tus productos y ventas
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Productos</p>
                <p className="text-2xl font-bold text-primary">{stats.totalProducts}</p>
              </div>
              <Package size={32} className="text-primary opacity-50" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Stock Bajo</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.lowStock}</p>
              </div>
              <AlertTriangle size={32} className="text-yellow-500 opacity-50" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Ventas Totales</p>
                <p className="text-2xl font-bold text-green-600">{formatPrice(stats.totalSales)}</p>
              </div>
              <DollarSign size={32} className="text-green-500 opacity-50" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pedidos Pendientes</p>
                <p className="text-2xl font-bold text-orange-600">{stats.pendingOrders}</p>
              </div>
              <Clock size={32} className="text-orange-500 opacity-50" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-t-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-primary border-b-2 border-primary shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon size={18} />
              <span>{tab.name}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-md p-6"
        >
          {/* Products Tab */}
          {activeTab === 'products' && (
            <div>
              <div className="flex justify-between items-center mb-6">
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
                    setShowProductModal(true);
                  }}
                  className="bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:shadow-lg transition-all"
                >
                  <Plus size={20} />
                  <span>Nuevo Producto</span>
                </button>
              </div>

              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredProducts.map((producto) => (
                    <div key={producto.idProducto} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-lg transition-all group">
                      <div className="relative h-40 overflow-hidden rounded-lg">
                        <img
                          src={producto.imagenUrl || 'https://via.placeholder.com/200'}
                          alt={producto.nombre}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {producto.stock < 10 && producto.stock > 0 && (
                          <span className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full">
                            ¡Stock bajo!
                          </span>
                        )}
                      </div>
                      <div className="mt-3">
                        <h3 className="font-bold text-gray-800">{producto.nombre}</h3>
                        <p className="text-sm text-gray-500">{producto.marca || 'Sin marca'}</p>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xl font-bold text-primary">{formatPrice(producto.precio)}</span>
                          <span className={`text-sm ${producto.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            Stock: {producto.stock}
                          </span>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={() => {
                              setEditingProduct(producto);
                              setShowProductModal(true);
                            }}
                            className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-1"
                          >
                            <Edit size={16} /> Editar
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(producto.idProducto)}
                            className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-1"
                          >
                            <Trash2 size={16} /> Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Sales Tab */}
          {activeTab === 'sales' && (
            <div>
              <h3 className="text-xl font-bold mb-4">Historial de Ventas</h3>
              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
              ) : ventas.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart size={48} className="mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">No hay ventas registradas</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {ventas.map((venta) => (
                    <div key={venta.idVenta} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                        <div>
                          <p className="text-sm text-gray-500">Pedido #{venta.idVenta}</p>
                          <p className="text-sm text-gray-500">{new Date(venta.fecha).toLocaleDateString()}</p>
                          <p className="text-sm font-medium mt-1">
                            Cliente: {venta.usuario?.nombre || 'Cliente'}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(venta.estado)}`}>
                            {venta.estado}
                          </span>
                          <span className="text-xl font-bold text-primary">{formatPrice(venta.total)}</span>
                        </div>
                      </div>
                      
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-sm font-medium mb-2">Productos:</p>
                        <div className="space-y-1">
                          {venta.detalles?.map((detalle, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span>{detalle.cantidad}x {detalle.productoNombre}</span>
                              <span>{formatPrice(detalle.subtotal)}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-3 flex gap-2">
                        {venta.estado === 'Pendiente' && (
                          <button
                            onClick={() => handleUpdateStatus(venta.idVenta, 'Enviado')}
                            className="px-3 py-1 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
                          >
                            Marcar como Enviado
                          </button>
                        )}
                        {venta.estado === 'Enviado' && (
                          <button
                            onClick={() => handleUpdateStatus(venta.idVenta, 'Entregado')}
                            className="px-3 py-1 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors"
                          >
                            Marcar como Entregado
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Stats Tab */}
          {activeTab === 'stats' && (
            <div>
              <h3 className="text-xl font-bold mb-6">Estadísticas de Ventas</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6">
                  <h4 className="font-semibold text-lg mb-4">Resumen General</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Total de productos</span>
                      <span className="font-bold">{stats.totalProducts}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Productos con stock bajo</span>
                      <span className="font-bold text-yellow-600">{stats.lowStock}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total de ventas</span>
                      <span className="font-bold text-green-600">{formatPrice(stats.totalSales)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Pedidos pendientes</span>
                      <span className="font-bold text-orange-600">{stats.pendingOrders}</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6">
                  <h4 className="font-semibold text-lg mb-4">Consejos</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle size={16} className="text-green-500" />
                      Mantén tu inventario actualizado
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle size={16} className="text-green-500" />
                      Revisa los productos con stock bajo
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle size={16} className="text-green-500" />
                      Procesa los pedidos pendientes rápidamente
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle size={16} className="text-green-500" />
                      Agrega nuevos productos regularmente
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Product Modal */}
      <ProductModal
        show={showProductModal}
        onClose={() => {
          setShowProductModal(false);
          setEditingProduct(null);
        }}
        editingProduct={editingProduct}
        fetchData={fetchData}
        categorias={categorias}
      />
    </div>
  );
};

export default VendedorPanel;