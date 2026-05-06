import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { User, Package, CreditCard, MapPin, LogOut, Edit2, Key, Camera, X, Check, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';

const Dashboard = () => {
  const { user, logout, changePassword, updateProfilePhoto, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showEditPhoto, setShowEditPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });

  const [editData, setEditData] = useState({
    telefono: '',
    direccion: ''
  });

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchVentas();
    }
    // Cargar datos de edición cuando se abre el modal
    if (user) {
      setEditData({
        telefono: user.telefono || '',
        direccion: user.direccion || ''
      });
    }
  }, [activeTab, user]);

  const fetchVentas = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/Ventas/mis-compras`);
      setVentas(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      toast.error('Las contraseñas no coinciden');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error('La nueva contraseña debe tener al menos 6 caracteres');
      return;
    }
    const success = await changePassword(passwordData.currentPassword, passwordData.newPassword);
    if (success) {
      setShowChangePassword(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    }
  };

  const handleEditProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    const success = await updateProfile(editData);
    setSaving(false);
    if (success) {
      setShowEditProfile(false);
      toast.success('Perfil actualizado correctamente');
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('La imagen no debe superar los 2MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        toast.error('Por favor selecciona una imagen válida');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdatePhoto = async () => {
    if (!imageFile) {
      toast.error('Selecciona una foto primero');
      return;
    }
    setSaving(true);
    const success = await updateProfilePhoto(imageFile);
    setSaving(false);
    if (success) {
      setShowEditPhoto(false);
      setImageFile(null);
      setImagePreview(null);
      toast.success('Foto de perfil actualizada');
    }
  };

  const tabs = [
    { id: 'profile', name: 'Mi Perfil', icon: User },
    { id: 'orders', name: 'Mis Pedidos', icon: Package },
    { id: 'addresses', name: 'Direcciones', icon: MapPin },
    { id: 'payments', name: 'Métodos de Pago', icon: CreditCard },
  ];

  const paymentMethods = [
    { id: 1, name: 'Tarjeta de Crédito', icon: '💳', description: 'Pago con tarjeta de crédito/débito' },
    { id: 4, name: 'Transferencia Bancaria', icon: '🏦', description: 'Transferencia bancaria' },
    { id: 5, name: 'Efectivo', icon: '💵', description: 'Pago en efectivo (solo recojo en tienda)' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
              <div className="text-center mb-6">
                <div className="relative w-24 h-24 mx-auto mb-3 group">
                  {user?.fotoUrl ? (
                    <img
                      src={user.fotoUrl}
                      alt={user.nombre}
                      className="w-24 h-24 rounded-full object-cover border-4 border-primary shadow-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
                      <span className="text-4xl font-bold text-white">
                        {user?.nombre?.charAt(0) || 'U'}
                      </span>
                    </div>
                  )}
                  <button
                    onClick={() => setShowEditPhoto(true)}
                    className="absolute bottom-0 right-0 bg-primary text-white rounded-full p-2 shadow-lg hover:bg-pink-600 transition-colors"
                    title="Cambiar foto"
                  >
                    <Camera size={16} />
                  </button>
                </div>
                <h3 className="font-semibold text-lg">{user?.nombre}</h3>
                <p className="text-gray-500 text-sm">{user?.email}</p>
                <span className={`inline-block mt-2 px-3 py-1 text-xs rounded-full ${
                  user?.rol === 'Admin' ? 'bg-purple-100 text-purple-700' :
                  user?.rol === 'Vendedor' ? 'bg-blue-100 text-blue-700' :
                  user?.rol === 'Repartidor' ? 'bg-green-100 text-green-700' :
                  'bg-primary/10 text-primary'
                }`}>
                  {user?.rol === 'Admin' ? '👑 Administrador' :
                   user?.rol === 'Vendedor' ? '🛍️ Vendedor' :
                   user?.rol === 'Repartidor' ? '🚚 Repartidor' :
                   '👤 Cliente'}
                </span>
              </div>
              
              <div className="space-y-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-md'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <tab.icon size={20} />
                    <span>{tab.name}</span>
                  </button>
                ))}
                <button
                  onClick={() => setShowChangePassword(true)}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-all duration-300"
                >
                  <Key size={20} />
                  <span>Cambiar Contraseña</span>
                </button>
                <button
                  onClick={logout}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-500 hover:bg-red-50 transition-all duration-300"
                >
                  <LogOut size={20} />
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-xl shadow-md p-6"
            >
              {/* Perfil */}
              {activeTab === 'profile' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Mi Perfil</h2>
                    <button
                      onClick={() => setShowEditProfile(true)}
                      className="text-primary hover:text-pink-600 transition-colors flex items-center gap-2"
                    >
                      <Edit2 size={16} />
                      <span className="text-sm">Editar</span>
                    </button>
                  </div>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <label className="block text-gray-500 text-sm mb-1">Nombre Completo</label>
                        <p className="text-gray-800 font-medium">{user?.nombre}</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <label className="block text-gray-500 text-sm mb-1">Correo Electrónico</label>
                        <p className="text-gray-800 font-medium">{user?.email}</p>
                        <p className="text-xs text-gray-400 mt-1">No se puede cambiar</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <label className="block text-gray-500 text-sm mb-1">Teléfono</label>
                        <p className="text-gray-800 font-medium">{user?.telefono || 'No registrado'}</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <label className="block text-gray-500 text-sm mb-1">Dirección</label>
                        <p className="text-gray-800 font-medium">{user?.direccion || 'No registrada'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Mis Pedidos */}
              {activeTab === 'orders' && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">Mis Pedidos</h2>
                  {loading ? (
                    <div className="flex justify-center py-12">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                    </div>
                  ) : ventas.length === 0 ? (
                    <div className="text-center py-12">
                      <Package size={48} className="mx-auto text-gray-300 mb-3" />
                      <p className="text-gray-500">No tienes pedidos aún</p>
                      <Link to="/products" className="mt-3 inline-block text-primary hover:underline">
                        Comenzar a comprar
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {ventas.map((venta) => (
                        <div key={venta.idVenta} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <p className="text-sm text-gray-500">Pedido #{venta.idVenta}</p>
                              <p className="text-sm text-gray-500">{new Date(venta.fecha).toLocaleDateString()}</p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              venta.estado === 'Entregado' ? 'bg-green-100 text-green-700' :
                              venta.estado === 'Enviado' ? 'bg-blue-100 text-blue-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                              {venta.estado}
                            </span>
                          </div>
                          <div className="space-y-2">
                            {venta.detalles?.map((detalle, idx) => (
                              <div key={idx} className="flex justify-between text-sm">
                                <span>{detalle.cantidad}x {detalle.productoNombre}</span>
                                <span>Bs {detalle.subtotal.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                          <div className="border-t mt-3 pt-3 flex justify-between font-bold">
                            <span>Total</span>
                            <span className="text-primary">Bs {venta.total.toFixed(2)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Direcciones */}
              {activeTab === 'addresses' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Mi Dirección</h2>
                    <button
                      onClick={() => setShowEditProfile(true)}
                      className="text-primary hover:text-pink-600 transition-colors flex items-center gap-2"
                    >
                      <Edit2 size={16} />
                      <span className="text-sm">Editar</span>
                    </button>
                  </div>
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <MapPin className="text-primary mb-2" size={20} />
                    <p className="text-gray-800">{user?.direccion || 'No hay dirección registrada'}</p>
                  </div>
                </div>
              )}

              {/* Métodos de Pago */}
              {activeTab === 'payments' && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">Métodos de Pago</h2>
                  <div className="space-y-3">
                    {paymentMethods.map((method) => (
                      <div key={method.id} className="border rounded-lg p-4 flex items-center justify-between hover:shadow-md transition-shadow">
                        <div className="flex items-center space-x-3">
                          <div className="text-3xl">{method.icon}</div>
                          <div>
                            <p className="font-semibold">{method.name}</p>
                            <p className="text-sm text-gray-500">{method.description}</p>
                          </div>
                        </div>
                        <span className="text-green-600 text-sm">✓ Disponible</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Modal Editar Perfil */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-md w-full p-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Editar Perfil</h3>
              <button onClick={() => setShowEditProfile(false)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleEditProfile} className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Teléfono</label>
                <input
                  type="tel"
                  value={editData.telefono}
                  onChange={(e) => setEditData({ ...editData, telefono: e.target.value })}
                  className="input-field"
                  placeholder="Ej: 76543210"
                />
                <p className="text-xs text-gray-400 mt-1">Formato: 8 dígitos</p>
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Dirección</label>
                <textarea
                  value={editData.direccion}
                  onChange={(e) => setEditData({ ...editData, direccion: e.target.value })}
                  className="input-field"
                  rows="3"
                  placeholder="Calle, número, zona, ciudad"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditProfile(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {saving ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <Check size={16} />
                      <span>Guardar Cambios</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Modal Cambiar Foto de Perfil */}
      {showEditPhoto && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-md w-full p-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Cambiar Foto de Perfil</h3>
              <button onClick={() => setShowEditPhoto(false)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-center">
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Vista previa"
                      className="w-32 h-32 rounded-full object-cover border-4 border-primary shadow-lg"
                    />
                    <button
                      onClick={() => {
                        setImagePreview(null);
                        setImageFile(null);
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gray-100 flex items-center justify-center border-2 border-dashed border-gray-300">
                    <User size={48} className="text-gray-400" />
                  </div>
                )}
              </div>
              
              <div>
                <label className="cursor-pointer block">
                  <div className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-center transition-colors flex items-center justify-center gap-2">
                    <Upload size={18} />
                    <span>Seleccionar imagen</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Formatos: JPG, PNG (Max 2MB)
                </p>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditPhoto(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleUpdatePhoto}
                  disabled={saving || !imageFile}
                  className="flex-1 btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {saving ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <Camera size={16} />
                      <span>Actualizar Foto</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Modal Change Password */}
      {showChangePassword && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-md w-full p-6"
          >
            <h3 className="text-xl font-bold mb-4">Cambiar Contraseña</h3>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Contraseña Actual</label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Nueva Contraseña</label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  className="input-field"
                  required
                  minLength="6"
                />
                <p className="text-xs text-gray-400 mt-1">Mínimo 6 caracteres</p>
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Confirmar Nueva Contraseña</label>
                <input
                  type="password"
                  value={passwordData.confirmNewPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmNewPassword: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowChangePassword(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary"
                >
                  Cambiar
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;