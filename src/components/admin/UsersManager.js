import React, { useState } from 'react';
import { Search, Shield, UserCheck, UserX, Mail, Phone, MapPin, Edit2, Eye, Crown, UserCog, X, Check, AlertTriangle, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

const UsersManager = ({ usuarios, loading, fetchData }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editFormData, setEditFormData] = useState({ telefono: '', direccion: '' });
  const [newRole, setNewRole] = useState('');

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      if (currentStatus) {
        await axios.put(`${API_URL}/Usuarios/${id}/desactivar`);
        toast.success('Usuario desactivado');
      } else {
        await axios.put(`${API_URL}/Usuarios/${id}/activar`);
        toast.success('Usuario activado');
      }
      fetchData();
    } catch (error) {
      toast.error('Error al cambiar estado');
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    
    setDeleting(true);
    try {
      await axios.put(`${API_URL}/Usuarios/${userToDelete.idUsuario}/desactivar`);
      toast.success('Usuario eliminado correctamente');
      fetchData();
      setShowDeleteModal(false);
      setUserToDelete(null);
    } catch (error) {
      toast.error('Error al eliminar el usuario');
    } finally {
      setDeleting(false);
    }
  };

  const handleHardDeleteUser = async () => {
    if (!userToDelete) return;
    
    setDeleting(true);
    try {
      await axios.delete(`${API_URL}/Usuarios/${userToDelete.idUsuario}`);
      toast.success('Usuario eliminado permanentemente');
      fetchData();
      setShowDeleteModal(false);
      setUserToDelete(null);
    } catch (error) {
      toast.error('Error al eliminar el usuario');
    } finally {
      setDeleting(false);
    }
  };

  const handleChangeRole = async () => {
    if (!selectedUser || !newRole) return;
    
    try {
      await axios.put(`${API_URL}/Usuarios/rol`, {
        idUsuario: selectedUser.idUsuario,
        rol: newRole
      });
      toast.success(`Rol cambiado a ${newRole}`);
      fetchData();
      setShowRoleModal(false);
      setSelectedUser(null);
      setNewRole('');
    } catch (error) {
      toast.error('Error al cambiar el rol');
    }
  };

  const handleEditProfile = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(`${API_URL}/Usuarios/perfil`, editFormData);
      if (response.data) {
        toast.success('Perfil actualizado correctamente');
        fetchData();
        setShowEditModal(false);
        setEditingUser(null);
      }
    } catch (error) {
      toast.error('Error al actualizar el perfil');
    }
  };

  const openDetailModal = (user) => {
    setSelectedUser(user);
    setShowDetailModal(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setEditFormData({
      telefono: user.telefono || '',
      direccion: user.direccion || ''
    });
    setShowEditModal(true);
  };

  const openRoleModal = (user) => {
    setSelectedUser(user);
    setNewRole(user.rol);
    setShowRoleModal(true);
  };

  const openDeleteModal = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  const getRoleBadgeColor = (rol) => {
    switch (rol) {
      case 'Admin': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Vendedor': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getRoleIcon = (rol) => {
    switch (rol) {
      case 'Admin': return <Crown size={14} />;
      case 'Vendedor': return <Shield size={14} />;
      default: return <UserCheck size={14} />;
    }
  };

  const filteredUsers = usuarios.filter(u =>
    u.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: usuarios.length,
    admins: usuarios.filter(u => u.rol === 'Admin').length,
    vendedores: usuarios.filter(u => u.rol === 'Vendedor').length,
    active: usuarios.filter(u => u.isActive).length,
    clients: usuarios.filter(u => u.rol === 'Cliente').length,
  };

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-purple-600">{stats.total}</p>
          <p className="text-xs text-gray-600">Total Usuarios</p>
        </div>
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-green-600">{stats.active}</p>
          <p className="text-xs text-gray-600">Activos</p>
        </div>
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-blue-600">{stats.clients}</p>
          <p className="text-xs text-gray-600">Clientes</p>
        </div>
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-purple-600">{stats.admins}</p>
          <p className="text-xs text-gray-600">Administradores</p>
        </div>
        <div className="bg-gradient-to-r from-blue-50 to-sky-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-blue-600">{stats.vendedores}</p>
          <p className="text-xs text-gray-600">Vendedores</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Buscar usuarios por nombre o email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
        />
      </div>

      {/* Users Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredUsers.map((usuario) => (
            <div key={usuario.idUsuario} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-all group">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center space-x-4">
                  {/* Avatar con foto o inicial */}
                  {usuario.fotoUrl ? (
                    <img 
                      src={usuario.fotoUrl} 
                      alt={usuario.nombre} 
                      className="w-12 h-12 rounded-full object-cover border-2 border-primary"
                    />
                  ) : (
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg ${
                      usuario.rol === 'Admin' ? 'bg-gradient-to-r from-purple-500 to-pink-500' : 
                      usuario.rol === 'Vendedor' ? 'bg-gradient-to-r from-blue-500 to-cyan-500' :
                      'bg-gradient-to-r from-gray-500 to-gray-600'
                    }`}>
                      {usuario.nombre.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold text-gray-800">{usuario.nombre}</h4>
                    <div className="flex flex-wrap gap-2 mt-1">
                      <span className="flex items-center text-xs text-gray-500">
                        <Mail size={12} className="mr-1" /> {usuario.email}
                      </span>
                      {usuario.telefono && (
                        <span className="flex items-center text-xs text-gray-500">
                          <Phone size={12} className="mr-1" /> {usuario.telefono}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${getRoleBadgeColor(usuario.rol)}`}>
                    {getRoleIcon(usuario.rol)}
                    {usuario.rol}
                  </span>
                  
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    usuario.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {usuario.isActive ? 'Activo' : 'Inactivo'}
                  </span>

                  {/* Botones de acción */}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openDetailModal(usuario)}
                      className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Ver detalles"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => openEditModal(usuario)}
                      className="p-1.5 text-green-500 hover:bg-green-50 rounded-lg transition-colors"
                      title="Editar perfil"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => openRoleModal(usuario)}
                      className="p-1.5 text-purple-500 hover:bg-purple-50 rounded-lg transition-colors"
                      title="Cambiar rol"
                    >
                      <Shield size={16} />
                    </button>
                    <button
                      onClick={() => openDeleteModal(usuario)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 size={16} />
                    </button>
                    <button
                      onClick={() => handleToggleStatus(usuario.idUsuario, usuario.isActive)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        usuario.isActive
                          ? 'text-orange-500 hover:bg-orange-50'
                          : 'text-green-500 hover:bg-green-50'
                      }`}
                      title={usuario.isActive ? 'Desactivar' : 'Activar'}
                    >
                      {usuario.isActive ? <UserX size={16} /> : <UserCheck size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              {usuario.direccion && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <span className="flex items-center text-xs text-gray-500">
                    <MapPin size={12} className="mr-1" /> {usuario.direccion}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* MODAL DE DETALLES DEL USUARIO */}
      <AnimatePresence>
        {showDetailModal && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
            >
              <div className={`p-5 text-white rounded-t-2xl ${
                selectedUser.rol === 'Admin' ? 'bg-gradient-to-r from-purple-600 to-pink-600' :
                selectedUser.rol === 'Vendedor' ? 'bg-gradient-to-r from-blue-600 to-cyan-600' :
                'bg-gradient-to-r from-gray-600 to-gray-700'
              }`}>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    {selectedUser.fotoUrl ? (
                      <img src={selectedUser.fotoUrl} alt={selectedUser.nombre} className="w-16 h-16 rounded-full object-cover border-2 border-white" />
                    ) : (
                      <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                        {selectedUser.nombre?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h3 className="text-xl font-bold">{selectedUser.nombre}</h3>
                      <p className="text-sm opacity-90">{selectedUser.email}</p>
                    </div>
                  </div>
                  <button onClick={() => setShowDetailModal(false)} className="text-white hover:text-gray-200">
                    <X size={24} />
                  </button>
                </div>
              </div>
              
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Teléfono</p>
                    <p className="font-medium">{selectedUser.telefono || 'No registrado'}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Rol</p>
                    <p className="font-medium flex items-center gap-1">
                      {getRoleIcon(selectedUser.rol)}
                      {selectedUser.rol}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Estado</p>
                    <p className={`font-medium ${selectedUser.isActive ? 'text-green-600' : 'text-red-600'}`}>
                      {selectedUser.isActive ? 'Activo' : 'Inactivo'}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 col-span-2">
                    <p className="text-xs text-gray-500">Dirección</p>
                    <p className="font-medium">{selectedUser.direccion || 'No registrada'}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 col-span-2">
                    <p className="text-xs text-gray-500">Fecha de registro</p>
                    <p className="font-medium">{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t">
                  <button
                    onClick={() => { setShowDetailModal(false); openEditModal(selectedUser); }}
                    className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <Edit2 size={16} /> Editar
                  </button>
                  <button
                    onClick={() => { setShowDetailModal(false); openRoleModal(selectedUser); }}
                    className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <Shield size={16} /> Cambiar Rol
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL DE EDICIÓN DE PERFIL */}
      <AnimatePresence>
        {showEditModal && editingUser && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-md w-full p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Editar Perfil</h3>
                <button onClick={() => setShowEditModal(false)} className="text-gray-500 hover:text-gray-700">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleEditProfile} className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2">Teléfono</label>
                  <input
                    type="tel"
                    value={editFormData.telefono}
                    onChange={(e) => setEditFormData({ ...editFormData, telefono: e.target.value })}
                    className="input-field"
                    placeholder="Número de teléfono"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Dirección</label>
                  <textarea
                    value={editFormData.direccion}
                    onChange={(e) => setEditFormData({ ...editFormData, direccion: e.target.value })}
                    className="input-field"
                    rows="3"
                    placeholder="Dirección completa"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 px-4 py-2 border rounded-xl hover:bg-gray-50">
                    Cancelar
                  </button>
                  <button type="submit" className="flex-1 btn-primary">
                    Guardar Cambios
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL DE CAMBIO DE ROL */}
      <AnimatePresence>
        {showRoleModal && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-md w-full p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Cambiar Rol de Usuario</h3>
                <button onClick={() => setShowRoleModal(false)} className="text-gray-500 hover:text-gray-700">
                  <X size={24} />
                </button>
              </div>
              <div className="mb-4">
                <p className="text-gray-600 mb-2">Usuario: <span className="font-semibold">{selectedUser.nombre}</span></p>
                <p className="text-gray-600 mb-4">Rol actual: <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${getRoleBadgeColor(selectedUser.rol)}`}>
                  {getRoleIcon(selectedUser.rol)} {selectedUser.rol}
                </span></p>
              </div>
              <div className="space-y-3">
                <label className="block text-gray-700 mb-2">Nuevo Rol</label>
                <div className="grid grid-cols-3 gap-3">
                  {['Admin', 'Vendedor', 'Cliente'].map((rol) => (
                    <button
                      key={rol}
                      type="button"
                      onClick={() => setNewRole(rol)}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        newRole === rol
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-gray-200 hover:border-primary'
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-2xl mb-1">
                          {rol === 'Admin' && '👑'}
                          {rol === 'Vendedor' && '🛍️'}
                          {rol === 'Cliente' && '👤'}
                        </div>
                        <p className="text-sm font-medium">{rol}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowRoleModal(false)} className="flex-1 px-4 py-2 border rounded-xl hover:bg-gray-50">
                  Cancelar
                </button>
                <button
                  onClick={handleChangeRole}
                  disabled={!newRole || newRole === selectedUser.rol}
                  className="flex-1 btn-primary disabled:opacity-50"
                >
                  <Check size={16} className="inline mr-1" /> Cambiar Rol
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL DE CONFIRMACIÓN DE ELIMINACIÓN */}
      <AnimatePresence>
        {showDeleteModal && userToDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden"
            >
              <div className="bg-gradient-to-r from-red-500 to-pink-500 p-5 text-center">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3">
                  <AlertTriangle className="text-red-500" size={32} />
                </div>
                <h3 className="text-xl font-bold text-white">Confirmar Eliminación</h3>
              </div>
              
              <div className="p-6 text-center">
                <p className="text-gray-700 mb-3">
                  ¿Estás seguro de que deseas eliminar este usuario?
                </p>
                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <div className="flex items-center gap-3">
                    {userToDelete.fotoUrl ? (
                      <img src={userToDelete.fotoUrl} alt={userToDelete.nombre} className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 font-bold">
                        {userToDelete.nombre?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="text-left">
                      <p className="font-bold text-gray-800">{userToDelete.nombre}</p>
                      <p className="text-sm text-gray-500">{userToDelete.email}</p>
                      <p className="text-xs text-gray-400 mt-1">Rol: {userToDelete.rol}</p>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-red-600 mb-5">
                  ⚠️ Esta acción no se puede deshacer. El usuario será eliminado permanentemente.
                </p>
                
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteModal(false);
                      setUserToDelete(null);
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteUser}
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

export default UsersManager;