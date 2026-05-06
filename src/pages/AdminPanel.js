import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X, LayoutDashboard, Package, Users, ShoppingCart, Tag, Store, CreditCard, Truck, FileText } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import AdminSidebar from '../components/admin/AdminSidebar';
import ProductsManager from '../components/admin/ProductsManager';
import UsersManager from '../components/admin/UsersManager';
import OrdersManager from '../components/admin/OrdersManager';
import CategoriesManager from '../components/admin/CategoriesManager';
import BranchesManager from '../components/admin/BranchesManager';
import PaymentsManager from '../components/admin/PaymentsManager';
import ReportsManager from '../components/admin/ReportsManager';
import ShipmentsManager from '../components/admin/ShipmentsManager';

const API_URL = 'http://localhost:5000/api';

const AdminPanel = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('products');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [sucursales, setSucursales] = useState([]);
  const [metodosPago, setMetodosPago] = useState([]);
  const [envios, setEnvios] = useState([]);
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      toast.error('No tienes acceso al panel de administración');
    } else {
      fetchData();
    }
  }, [activeTab, isAdmin]);

  const fetchData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'products':
          const productsRes = await axios.get(`${API_URL}/Productos`);
          setProductos(productsRes.data);
          break;
        case 'users':
          const usersRes = await axios.get(`${API_URL}/Usuarios`);
          setUsuarios(usersRes.data);
          break;
        case 'orders':
          const ordersRes = await axios.get(`${API_URL}/Ventas`);
          setVentas(ordersRes.data);
          break;
        case 'categories':
          const categoriesRes = await axios.get(`${API_URL}/Categorias`);
          setCategorias(categoriesRes.data);
          break;
        case 'branches':
          const branchesRes = await axios.get(`${API_URL}/Sucursales`);
          setSucursales(branchesRes.data);
          break;
        case 'payments':
          const paymentsRes = await axios.get(`${API_URL}/MetodosPago`);
          setMetodosPago(paymentsRes.data);
          break;
        case 'shipments':
          const shipmentsRes = await axios.get(`${API_URL}/Envios`);
          setEnvios(shipmentsRes.data);
          break;
        case 'reports':
          const [ventasReport, productosReport, usuariosReport] = await Promise.all([
            axios.get(`${API_URL}/Ventas`),
            axios.get(`${API_URL}/Productos`),
            axios.get(`${API_URL}/Usuarios`)
          ]);
          setReportData({
            ventas: ventasReport.data,
            productos: productosReport.data,
            usuarios: usuariosReport.data
          });
          break;
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'products', name: 'Productos', icon: Package, color: 'from-pink-500 to-rose-500' },
    { id: 'users', name: 'Usuarios', icon: Users, color: 'from-blue-500 to-cyan-500' },
    { id: 'orders', name: 'Ventas', icon: ShoppingCart, color: 'from-green-500 to-emerald-500' },
    { id: 'categories', name: 'Categorías', icon: Tag, color: 'from-purple-500 to-indigo-500' },
    { id: 'branches', name: 'Sucursales', icon: Store, color: 'from-orange-500 to-amber-500' },
    { id: 'payments', name: 'Pagos', icon: CreditCard, color: 'from-teal-500 to-cyan-500' },
    { id: 'shipments', name: 'Envíos', icon: Truck, color: 'from-indigo-500 to-blue-500' },
    { id: 'reports', name: 'Reportes', icon: FileText, color: 'from-red-500 to-pink-500' },
  ];

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-pink-50">
      {/* Header móvil */}
      <div className="lg:hidden sticky top-0 z-30 bg-white shadow-md px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="text-2xl">🎀</div>
          <span className="font-bold text-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Admin Panel
          </span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div className="container mx-auto px-4 py-4 lg:py-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Sidebar - Desktop */}
          <div className="hidden lg:block lg:w-72 xl:w-80">
            <div className="sticky top-24">
              <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} />
            </div>
          </div>

          {/* Sidebar - Mobile (overlay) */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-40 lg:hidden">
              <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setSidebarOpen(false)} />
              <div className="absolute left-0 top-0 h-full w-80 bg-white shadow-xl overflow-y-auto">
                <div className="p-4">
                  <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} />
                </div>
              </div>
            </div>
          )}

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Indicador de carga */}
            {loading && (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            )}

            {/* Contenido según tab activa */}
            <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
              {/* Título móvil */}
              <div className="lg:hidden mb-4 pb-3 border-b">
                <h2 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  {tabs.find(t => t.id === activeTab)?.name || 'Panel'}
                </h2>
              </div>

              {/* Productos */}
              {activeTab === 'products' && !loading && (
                <ProductsManager
                  productos={productos}
                  loading={loading}
                  fetchData={fetchData}
                  categorias={categorias}
                />
              )}
              
              {/* Usuarios */}
              {activeTab === 'users' && !loading && (
                <UsersManager
                  usuarios={usuarios}
                  loading={loading}
                  fetchData={fetchData}
                />
              )}
              
              {/* Ventas / Pedidos */}
              {activeTab === 'orders' && !loading && (
                <OrdersManager
                  ventas={ventas}
                  loading={loading}
                  fetchData={fetchData}
                />
              )}
              
              {/* Categorías */}
              {activeTab === 'categories' && !loading && (
                <CategoriesManager
                  categorias={categorias}
                  loading={loading}
                  fetchData={fetchData}
                />
              )}
              
              {/* Sucursales */}
              {activeTab === 'branches' && !loading && (
                <BranchesManager
                  sucursales={sucursales}
                  loading={loading}
                  fetchData={fetchData}
                />
              )}
              
              {/* Métodos de Pago */}
              {activeTab === 'payments' && !loading && (
                <PaymentsManager
                  metodosPago={metodosPago}
                  loading={loading}
                  fetchData={fetchData}
                />
              )}
              
              {/* Envíos */}
              {activeTab === 'shipments' && !loading && (
                <ShipmentsManager
                  envios={envios}
                  loading={loading}
                  fetchData={fetchData}
                />
              )}
              
              {/* Reportes */}
              {activeTab === 'reports' && !loading && (
                <ReportsManager
                  reportData={reportData}
                  loading={loading}
                  fetchData={fetchData}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;