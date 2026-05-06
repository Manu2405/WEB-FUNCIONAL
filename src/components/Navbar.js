import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingCart, User, LogOut, Menu, X, Home, Package, 
  LayoutDashboard, Store, Shield
} from 'lucide-react';
import LogoutModal from './LogoutModal';

const Navbar = () => {
  const { user, logout, isAuthenticated, isAdmin, isVendedor, isCliente } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Links de navegación según el rol
  const getNavLinks = () => {
    const links = [
      { path: '/', name: 'Inicio', icon: Home, show: true },
      { path: '/products', name: 'Productos', icon: Package, show: true },
    ];
    
    // Dashboard para todos los autenticados
    if (isAuthenticated) {
      links.push({ path: '/dashboard', name: 'Mi Cuenta', icon: User, show: true });
    }
    
    // Panel de Vendedor
    if (isVendedor) {
      links.push({ path: '/vendedor', name: 'Panel Ventas', icon: Store, show: true });
    }
    
    // Panel de Admin
    if (isAdmin) {
      links.push({ path: '/admin', name: 'Admin Panel', icon: Shield, show: true });
    }
    
    return links;
  };

  const getRolName = () => {
    if (user?.rol === 'Admin') return 'Administrador';
    if (user?.rol === 'Vendedor') return 'Vendedor';
    return 'Cliente';
  };

  const handleLogout = () => {
    setShowLogoutModal(false);
    logout();
    navigate('/');
  };

  const handleNavigation = (path) => {
    setIsMenuOpen(false);
    navigate(path);
  };

  const navLinks = getNavLinks();

  return (
    <>
      <nav className="bg-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 group">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="text-3xl"
              >
                🎀
              </motion.div>
              <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Ecoment Belleza
              </span>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-6">
              {navLinks.filter(link => link.show).map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="flex items-center space-x-1 text-gray-700 hover:text-primary transition-colors duration-300"
                >
                  <item.icon size={18} />
                  <span>{item.name}</span>
                </Link>
              ))}
              
              {/* Carrito - visible solo para clientes */}
              {isAuthenticated && isCliente && (
                <Link to="/cart" className="relative">
                  <ShoppingCart className="text-gray-700 hover:text-primary transition-colors" size={24} />
                  {cart.totalItems > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2 -right-2 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"
                    >
                      {cart.totalItems}
                    </motion.span>
                  )}
                </Link>
              )}

              {isAuthenticated ? (
                <div className="flex items-center space-x-3">
                  {/* Solo foto de perfil y dropdown con Mi Perfil y Cerrar Sesión */}
                  <div className="relative group">
                    {user?.fotoUrl ? (
                      <img
                        src={user.fotoUrl}
                        alt={user.nombre}
                        className="w-8 h-8 rounded-full object-cover cursor-pointer border-2 border-primary"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center text-white font-bold text-sm cursor-pointer">
                        {user?.nombre?.charAt(0) || 'U'}
                      </div>
                    )}
                    {/* Dropdown menu simplificado */}
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                      <div className="p-3 border-b bg-gradient-to-r from-pink-50 to-purple-50 rounded-t-lg">
                        <p className="font-semibold text-gray-800">{user?.nombre}</p>
                        <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                        <p className="text-xs text-gray-400 mt-1">{getRolName()}</p>
                      </div>
                      <div className="py-1">
                        <Link to="/dashboard" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                          👤 Mi Perfil
                        </Link>
                        <hr className="my-1" />
                        <button 
                          onClick={() => setShowLogoutModal(true)} 
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                        >
                          <LogOut size={14} />
                          Cerrar Sesión
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex space-x-3">
                  <Link
                    to="/login"
                    className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-pink-600 transition-colors"
                  >
                    Iniciar Sesión
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-2 border-2 border-primary text-primary rounded-lg hover:bg-primary hover:text-white transition-colors"
                  >
                    Registrarse
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden pb-4"
              >
                {/* Links principales */}
                {navLinks.filter(link => link.show).map((item) => (
                  <button
                    key={item.path}
                    onClick={() => handleNavigation(item.path)}
                    className="w-full flex items-center space-x-2 px-4 py-3 text-gray-700 hover:bg-pink-50 rounded-lg transition-colors"
                  >
                    <item.icon size={20} />
                    <span>{item.name}</span>
                  </button>
                ))}
                
                {/* Carrito en móvil - solo clientes */}
                {isAuthenticated && isCliente && (
                  <button
                    onClick={() => handleNavigation('/cart')}
                    className="w-full flex items-center justify-between px-4 py-3 text-gray-700 hover:bg-pink-50 rounded-lg transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      <ShoppingCart size={20} />
                      <span>Carrito</span>
                    </div>
                    {cart.totalItems > 0 && (
                      <span className="bg-primary text-white text-xs px-2 py-1 rounded-full">
                        {cart.totalItems}
                      </span>
                    )}
                  </button>
                )}
                
                {isAuthenticated && (
                  <div className="border-t pt-2 mt-2">
                    <div className="flex items-center space-x-3 px-4 py-3 bg-pink-50 rounded-lg mb-2">
                      {user?.fotoUrl ? (
                        <img 
                          src={user.fotoUrl} 
                          alt={user.nombre} 
                          className="w-10 h-10 rounded-full object-cover border-2 border-primary" 
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center text-white font-bold">
                          {user?.nombre?.charAt(0) || 'U'}
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{user?.nombre}</p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleNavigation('/dashboard')}
                      className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                    >
                      👤 Mi Perfil
                    </button>
                    
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        setShowLogoutModal(true);
                      }}
                      className="w-full flex items-center justify-center space-x-2 px-4 py-3 mt-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <LogOut size={20} />
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>
                )}
                
                {!isAuthenticated && (
                  <div className="px-4 pt-2 space-y-2">
                    <button
                      onClick={() => handleNavigation('/login')}
                      className="block w-full px-4 py-2 bg-primary text-white rounded-lg text-center"
                    >
                      Iniciar Sesión
                    </button>
                    <button
                      onClick={() => handleNavigation('/register')}
                      className="block w-full px-4 py-2 border-2 border-primary text-primary rounded-lg text-center"
                    >
                      Registrarse
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      {/* Modal de confirmación de cierre de sesión */}
      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
        userName={user?.nombre}
      />
    </>
  );
};

export default Navbar;