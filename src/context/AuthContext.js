import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

const API_URL = 'http://localhost:5000/api';

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API_URL}/Auth/me`);
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/Auth/login`, { email, password });
      const { token, ...userData } = response.data;
      localStorage.setItem('token', token);
      setToken(token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(userData);
      toast.success(`¡Bienvenido/a ${userData.nombre}!`);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al iniciar sesión');
      return false;
    }
  };

  const register = async (userData) => {
    try {
      const config = userData instanceof FormData
        ? { headers: { 'Content-Type': 'multipart/form-data' } }
        : { headers: { 'Content-Type': 'application/json' } };
      
      let dataToSend = userData;
      if (!(userData instanceof FormData)) {
        dataToSend = {
          nombre: userData.nombre,
          email: userData.email,
          password: userData.password,
          confirmPassword: userData.confirmPassword,
          telefono: userData.telefono || '',
          direccion: userData.direccion || ''
        };
      }
      
      await axios.post(`${API_URL}/Auth/register`, dataToSend, config);
      toast.success('Registro exitoso. Ahora puedes iniciar sesión.');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al registrarse');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
    toast.success('Sesión cerrada');
  };

  const forgotPassword = async (email) => {
    try {
      await axios.post(`${API_URL}/Auth/forgot-password`, { email });
      toast.success('Si el email existe, recibirás instrucciones para recuperar tu contraseña');
      return true;
    } catch (error) {
      toast.error('Error al enviar solicitud');
      return false;
    }
  };

  const resetPassword = async (token, email, newPassword) => {
    try {
      await axios.post(`${API_URL}/Auth/reset-password`, { token, email, newPassword, confirmNewPassword: newPassword });
      toast.success('Contraseña restablecida exitosamente');
      return true;
    } catch (error) {
      toast.error('Error al restablecer contraseña');
      return false;
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      await axios.post(`${API_URL}/Auth/change-password`, { currentPassword, newPassword, confirmNewPassword: newPassword });
      toast.success('Contraseña cambiada exitosamente');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al cambiar contraseña');
      return false;
    }
  };

  const updateProfilePhoto = async (fotoFile) => {
    try {
      const formData = new FormData();
      formData.append('foto', fotoFile);
      
      const response = await axios.put(`${API_URL}/Usuarios/foto`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      if (response.data.fotoUrl) {
        setUser(prev => ({ ...prev, fotoUrl: response.data.fotoUrl }));
        toast.success('Foto de perfil actualizada');
        return true;
      }
      return false;
    } catch (error) {
      toast.error('Error al actualizar la foto');
      return false;
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await axios.put(`${API_URL}/Usuarios/perfil`, profileData);
      setUser(prev => ({ ...prev, ...response.data }));
      toast.success('Perfil actualizado correctamente');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al actualizar perfil');
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      register,
      logout,
      forgotPassword,
      resetPassword,
      changePassword,
      updateProfilePhoto,
      updateProfile,
      isAuthenticated: !!user,
      isAdmin: user?.rol === 'Admin',
      isVendedor: user?.rol === 'Vendedor',
      isCliente: user?.rol === 'Cliente',
    }}>
      {children}
    </AuthContext.Provider>
  );
};