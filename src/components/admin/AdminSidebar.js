import React from 'react';
import { Package, Users, ShoppingCart, Tag, Store, CreditCard, Truck, FileText, BarChart3, Settings, Bell } from 'lucide-react';

const AdminSidebar = ({ activeTab, setActiveTab, user }) => {
  const tabs = [
    { id: 'products', name: 'Productos', icon: Package, color: 'from-pink-500 to-rose-500' },
    { id: 'users', name: 'Usuarios', icon: Users, color: 'from-blue-500 to-cyan-500' },
    { id: 'orders', name: 'Ventas', icon: ShoppingCart, color: 'from-green-500 to-emerald-500' },
    { id: 'categories', name: 'Categorías', icon: Tag, color: 'from-purple-500 to-indigo-500' },
    { id: 'branches', name: 'Sucursales', icon: Store, color: 'from-orange-500 to-amber-500' },
    { id: 'payments', name: 'Métodos Pago', icon: CreditCard, color: 'from-teal-500 to-cyan-500' },
    { id: 'shipments', name: 'Envíos', icon: Truck, color: 'from-indigo-500 to-blue-500' },
    { id: 'reports', name: 'Reportes', icon: FileText, color: 'from-red-500 to-pink-500' },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 sticky top-24">
      <div className="text-center mb-8">
        <div className="w-24 h-24 bg-gradient-to-r from-primary to-secondary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg transform rotate-45">
          <span className="text-3xl font-bold text-white transform -rotate-45">AD</span>
        </div>
        <h3 className="font-bold text-xl text-gray-800">{user?.nombre}</h3>
        <p className="text-gray-500 text-sm mt-1">{user?.email}</p>
        <div className="inline-flex items-center mt-3 px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 text-xs font-semibold rounded-full">
          <span className="w-2 h-2 bg-purple-500 rounded-full mr-2 animate-pulse"></span>
          Administrador
        </div>
      </div>
      
      <div className="space-y-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
              activeTab === tab.id
                ? `bg-gradient-to-r ${tab.color} text-white shadow-lg transform scale-105`
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <tab.icon size={20} />
            <span className="font-medium">{tab.name}</span>
            {activeTab === tab.id && (
              <span className="ml-auto text-xs bg-white bg-opacity-30 px-2 py-0.5 rounded-full">
                Activo
              </span>
            )}
          </button>
        ))}
      </div>
      
      <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl p-4">
          <p className="text-xs text-gray-600 text-center">
            Panel de Administración<br />
            Ecoment Belleza
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminSidebar;