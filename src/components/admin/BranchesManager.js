// src/components/admin/BranchesManager.jsx
import React, { useState, useRef } from 'react';
import { Plus, Edit, Trash2, X, MapPin, Phone, Clock, AlertTriangle, Eye, Navigation, Crosshair, Search, Upload, Loader, Move } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import MapaComponent from './MapaComponent';

const API_URL = 'http://localhost:5000/api';

// Coordenadas de Cochabamba, Bolivia
const COCHABAMBA_CENTER = { lat: -17.3895, lng: -66.1568 };

const BranchesManager = ({ sucursales, loading, fetchData }) => {
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  const [branchToDelete, setBranchToDelete] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [geocoding, setGeocoding] = useState(false);
  
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    nombre: '',
    direccion: '',
    telefono: '',
    horario: '',
    latitud: '',
    longitud: '',
    fotoUrl: ''
  });

  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await axios.get('https://nominatim.openstreetmap.org/reverse', {
        params: { lat: lat, lon: lng, format: 'json', addressdetails: 1, 'accept-language': 'es' },
        timeout: 5000
      });
      if (response.data?.display_name) {
        const parts = response.data.display_name.split(',');
        const address = parts.slice(0, 4).join(', ');
        return address;
      }
      return '';
    } catch (error) {
      return '';
    }
  };

  const geocodeAddress = async () => {
    if (!formData.direccion) {
      toast.error('Ingresa una dirección primero');
      return;
    }

    toast.loading('🔍 Buscando dirección...', { id: 'geocode' });
    setGeocoding(true);
    
    try {
      const response = await axios.get('https://nominatim.openstreetmap.org/search', {
        params: { q: formData.direccion + ', Cochabamba, Bolivia', format: 'json', limit: 1, 'accept-language': 'es' },
        timeout: 10000
      });

      if (response.data?.length > 0) {
        const location = response.data[0];
        const newLat = parseFloat(location.lat).toFixed(6);
        const newLng = parseFloat(location.lon).toFixed(6);
        
        setFormData(prev => ({ ...prev, latitud: newLat, longitud: newLng }));
        toast.success('✅ Ubicación encontrada', { id: 'geocode' });
      } else {
        toast.error('No se encontró la dirección', { id: 'geocode' });
      }
    } catch (error) {
      toast.error('Error al buscar la dirección', { id: 'geocode' });
    } finally {
      setGeocoding(false);
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocalización no soportada');
      return;
    }
    
    toast.loading('📍 Obteniendo tu ubicación...', { id: 'location' });
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const newLat = position.coords.latitude.toFixed(6);
        const newLng = position.coords.longitude.toFixed(6);
        
        setFormData(prev => ({ ...prev, latitud: newLat, longitud: newLng }));
        
        const address = await reverseGeocode(position.coords.latitude, position.coords.longitude);
        if (address) {
          setFormData(prev => ({ ...prev, direccion: address }));
        }
        
        toast.success('✅ Ubicación actual cargada', { id: 'location' });
      },
      () => toast.error('No se pudo obtener tu ubicación', { id: 'location' })
    );
  };

  const handleCoordenadasChange = (lat, lng) => {
    setFormData(prev => ({ 
      ...prev, 
      latitud: lat.toFixed(6), 
      longitud: lng.toFixed(6) 
    }));
  };

  const handleDireccionChange = (direccion) => {
    if (direccion) {
      setFormData(prev => ({ ...prev, direccion: direccion }));
    }
  };

  const handleImageChange = (e) => {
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
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const validateBolivianPhone = (phone) => {
    if (!phone) return true;
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    const celularPattern = /^[67]\d{7}$/;
    const fijoPattern = /^[24]\d{3}$/;
    return celularPattern.test(cleanPhone) || fijoPattern.test(cleanPhone);
  };

  const formatPhoneNumber = (phone) => {
    if (!phone) return '';
    const clean = phone.replace(/\D/g, '');
    if (clean.length === 8) {
      return `${clean.slice(0, 4)}-${clean.slice(4)}`;
    }
    return phone;
  };

  const validateCoordenadas = (lat, lng) => {
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);
    
    if (isNaN(latNum) || isNaN(lngNum)) {
      toast.error('❌ Las coordenadas no son números válidos');
      return false;
    }
    
    if (latNum < -90 || latNum > 90) {
      toast.error('❌ Latitud inválida. Debe estar entre -90 y 90');
      return false;
    }
    
    if (lngNum < -180 || lngNum > 180) {
      toast.error('❌ Longitud inválida. Debe estar entre -180 y 180');
      return false;
    }
    
    return true;
  };

  const validateRequiredFields = () => {
    const errors = [];
    if (!formData.nombre.trim()) errors.push('❌ El nombre es requerido');
    if (formData.nombre.length < 3) errors.push('❌ El nombre debe tener al menos 3 caracteres');
    if (!formData.direccion.trim()) errors.push('❌ La dirección es requerida');
    
    if (errors.length > 0) {
      errors.forEach(err => toast.error(err));
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateRequiredFields()) return;
    
    if (formData.telefono && !validateBolivianPhone(formData.telefono)) {
      toast.error('📞 Número de teléfono inválido');
      return;
    }
    
    // Validar coordenadas
    if (!validateCoordenadas(formData.latitud, formData.longitud)) {
      return;
    }
    
    const lat = parseFloat(formData.latitud);
    const lng = parseFloat(formData.longitud);
    
    const dataToSend = new FormData();
    dataToSend.append('nombre', formData.nombre.trim());
    dataToSend.append('direccion', formData.direccion.trim());
    dataToSend.append('telefono', formData.telefono ? formatPhoneNumber(formData.telefono) : '');
    dataToSend.append('horario', formData.horario?.trim() || '');
    dataToSend.append('latitud', isNaN(lat) ? COCHABAMBA_CENTER.lat : lat);
    dataToSend.append('longitud', isNaN(lng) ? COCHABAMBA_CENTER.lng : lng);
    if (imageFile) dataToSend.append('foto', imageFile);
    
    setSaving(true);
    
    try {
      if (editingBranch) {
        await axios.put(`${API_URL}/Sucursales/${editingBranch.idSucursal}`, dataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('✅ Sucursal actualizada correctamente');
      } else {
        await axios.post(`${API_URL}/Sucursales`, dataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('✅ Sucursal creada correctamente');
      }
      
      await fetchData();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.message || 'Error al guardar la sucursal');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (branch) => {
    setBranchToDelete(branch);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!branchToDelete) return;
    
    setDeleting(true);
    try {
      await axios.delete(`${API_URL}/Sucursales/${branchToDelete.idSucursal}`);
      toast.success('✅ Sucursal eliminada correctamente');
      await fetchData();
      setShowDeleteModal(false);
      setBranchToDelete(null);
    } catch (error) {
      toast.error('Error al eliminar la sucursal');
    } finally {
      setDeleting(false);
    }
  };

  const resetForm = () => {
    setFormData({ nombre: '', direccion: '', telefono: '', horario: '', latitud: '', longitud: '', fotoUrl: '' });
    setEditingBranch(null);
    setImagePreview(null);
    setImageFile(null);
  };

  const openModal = (branch = null) => {
    if (branch) {
      setEditingBranch(branch);
      setFormData({
        nombre: branch.nombre || '',
        direccion: branch.direccion || '',
        telefono: branch.telefono || '',
        horario: branch.horario || '',
        latitud: branch.latitud ? branch.latitud.toString() : '',
        longitud: branch.longitud ? branch.longitud.toString() : '',
        fotoUrl: branch.fotoUrl || ''
      });
      if (branch.fotoUrl) setImagePreview(branch.fotoUrl);
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const openDetails = (branch) => {
    setSelectedBranch(branch);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">📍 Sucursales - Cochabamba</h3>
        <button onClick={() => openModal()} className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-4 py-2 rounded-xl flex items-center space-x-2 hover:shadow-lg transition-all">
          <Plus size={20} />
          <span>Nueva Sucursal</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
        </div>
      ) : sucursales.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <MapPin size={48} className="mx-auto text-gray-400 mb-3" />
          <p className="text-gray-500">No hay sucursales registradas</p>
          <button onClick={() => openModal()} className="mt-3 text-pink-500 hover:underline">+ Agregar primera sucursal</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sucursales.map((suc) => (
            <div key={suc.idSucursal} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-lg transition-all group">
              <div className="flex justify-between items-start">
                <div className="flex-1 cursor-pointer" onClick={() => openDetails(suc)}>
                  <div className="flex items-center gap-3">
                    {suc.fotoUrl ? <img src={suc.fotoUrl} alt={suc.nombre} className="w-12 h-12 rounded-lg object-cover" />
                      : <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center"><MapPin size={20} className="text-gray-400" /></div>}
                    <div>
                      <h4 className="font-bold text-lg text-gray-800">{suc.nombre}</h4>
                      <p className="text-xs text-gray-500">{suc.direccion?.substring(0, 60)}...</p>
                      {suc.telefono && <p className="text-xs text-gray-400 mt-1">📞 {suc.telefono}</p>}
                    </div>
                  </div>
                </div>
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openDetails(suc)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><Eye size={18} /></button>
                  <button onClick={() => openModal(suc)} className="p-2 text-green-500 hover:bg-green-50 rounded-lg"><Edit size={18} /></button>
                  <button onClick={() => handleDeleteClick(suc)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL DE DETALLES CON MAPA - Solo Lectura */}
      <AnimatePresence>
        {selectedBranch && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-2xl w-full my-8"
            >
              <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-4 text-white sticky top-0 rounded-t-2xl">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    {selectedBranch.fotoUrl ? 
                      <img src={selectedBranch.fotoUrl} alt={selectedBranch.nombre} className="w-12 h-12 rounded-lg object-cover border-2 border-white" />
                      : <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center"><MapPin size={24} className="text-white" /></div>
                    }
                    <h3 className="text-xl font-bold">{selectedBranch.nombre}</h3>
                  </div>
                  <button onClick={() => setSelectedBranch(null)} className="text-white hover:text-gray-200"><X size={24} /></button>
                </div>
              </div>
              
              <div className="p-6 space-y-4 max-h-[calc(90vh-120px)] overflow-y-auto">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin size={20} className="text-pink-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-gray-700">Dirección</p>
                      <p className="text-gray-600">{selectedBranch.direccion || 'No registrada'}</p>
                    </div>
                  </div>
                  
                  {selectedBranch.telefono && (
                    <div className="flex items-start gap-3">
                      <Phone size={20} className="text-pink-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-700">Teléfono</p>
                        <p className="text-gray-600">{selectedBranch.telefono}</p>
                      </div>
                    </div>
                  )}
                  
                  {selectedBranch.horario && (
                    <div className="flex items-start gap-3">
                      <Clock size={20} className="text-pink-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-700">Horario</p>
                        <p className="text-gray-600">{selectedBranch.horario}</p>
                      </div>
                    </div>
                  )}

                  {/* MAPA EN MODO SOLO LECTURA */}
                  <div className="mt-4">
                    <p className="font-medium text-gray-700 mb-2">📍 Ubicación en el mapa</p>
                    <MapaComponent 
                      latitud={selectedBranch.latitud}
                      longitud={selectedBranch.longitud}
                      nombre={selectedBranch.nombre}
                      direccion={selectedBranch.direccion}
                      soloLectura={true}
                      editable={false}
                      altura="350px"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t">
                  <button 
                    onClick={() => { setSelectedBranch(null); openModal(selectedBranch); }}
                    className="flex-1 px-4 py-2 border border-green-500 text-green-600 rounded-xl hover:bg-green-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <Edit size={18} /> Editar
                  </button>
                  <button 
                    onClick={() => { setSelectedBranch(null); handleDeleteClick(selectedBranch); }}
                    className="flex-1 px-4 py-2 border border-red-500 text-red-600 rounded-xl hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <Trash2 size={18} /> Eliminar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL DE CREACIÓN/EDICIÓN CON MAPA EDITABLE */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-4xl w-full my-8"
            >
              <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center rounded-t-2xl">
                <h3 className="text-xl font-bold">{editingBranch ? '✏️ Editar Sucursal' : '✨ Nueva Sucursal'}</h3>
                <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700"><X size={24} /></button>
              </div>
              
              <div className="p-6 space-y-5 max-h-[calc(90vh-80px)] overflow-y-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Columna izquierda - Formulario */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-gray-700 font-medium mb-2">Nombre *</label>
                      <input 
                        type="text" 
                        value={formData.nombre} 
                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent" 
                        required 
                        placeholder="Ej: Sucursal El Prado" 
                      />
                    </div>
                    
                    <div>
                      <label className="block text-gray-700 font-medium mb-2">Teléfono</label>
                      <input 
                        type="tel" 
                        value={formData.telefono} 
                        onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent" 
                        placeholder="Ej: 4xxxx (fijo) o 6xxxxxxx/7xxxxxxx (celular)" 
                      />
                    </div>
                    
                    <div>
                      <label className="block text-gray-700 font-medium mb-2">Dirección *</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={formData.direccion} 
                          onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent flex-1" 
                          required 
                          placeholder="Av. Heroínas N° 123, Cochabamba" 
                        />
                        <button 
                          type="button" 
                          onClick={geocodeAddress} 
                          disabled={geocoding} 
                          className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50" 
                          title="Buscar coordenadas"
                        >
                          {geocoding ? <Loader size={18} className="animate-spin" /> : <Search size={18} />}
                        </button>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">🔍 Buscar coordenadas automáticamente desde la dirección</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-gray-700 text-sm mb-1">Latitud</label>
                        <input 
                          type="text" 
                          value={formData.latitud} 
                          onChange={(e) => setFormData({ ...formData, latitud: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent" 
                          placeholder="-17.3895" 
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 text-sm mb-1">Longitud</label>
                        <input 
                          type="text" 
                          value={formData.longitud} 
                          onChange={(e) => setFormData({ ...formData, longitud: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent" 
                          placeholder="-66.1568" 
                        />
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button 
                        type="button" 
                        onClick={getCurrentLocation} 
                        className="flex-1 bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                      >
                        <Crosshair size={16} /> Mi ubicación
                      </button>
                    </div>
                    
                    <div>
                      <label className="block text-gray-700 font-medium mb-2">Horario</label>
                      <input 
                        type="text" 
                        value={formData.horario} 
                        onChange={(e) => setFormData({ ...formData, horario: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent" 
                        placeholder="Lun-Sab 9am-7pm" 
                      />
                    </div>
                    
                    <div>
                      <label className="block text-gray-700 font-medium mb-2">Foto de la sucursal</label>
                      <div className="flex items-center gap-3">
                        <button 
                          type="button" 
                          onClick={() => fileInputRef.current?.click()} 
                          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                        >
                          <Upload size={18} /> Subir imagen
                        </button>
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                      </div>
                      {imagePreview && (
                        <div className="mt-3 relative inline-block">
                          <img src={imagePreview} alt="Preview" className="w-24 h-24 rounded-lg object-cover border shadow-sm" />
                          <button 
                            type="button" 
                            onClick={() => { setImagePreview(null); setImageFile(null); }}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      )}
                      <p className="text-xs text-gray-400 mt-1">Formatos: JPG, PNG (Max 2MB)</p>
                    </div>
                  </div>

                  {/* Columna derecha - Mapa interactivo */}
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">📍 Haz clic en el mapa para seleccionar ubicación</label>
                    <MapaComponent 
                      latitud={formData.latitud || COCHABAMBA_CENTER.lat.toString()}
                      longitud={formData.longitud || COCHABAMBA_CENTER.lng.toString()}
                      nombre={formData.nombre || 'Nueva Sucursal'}
                      direccion={formData.direccion}
                      soloLectura={false}
                      editable={true}
                      altura="450px"
                      onCoordenadasChange={handleCoordenadasChange}
                      onDireccionChange={handleDireccionChange}
                    />
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                      <p className="text-xs text-blue-800 flex items-start gap-2">
                        <span>💡</span>
                        <span>
                          <strong>Consejos:</strong><br />
                          • Haz clic en el mapa para colocar el pin<br />
                          • Arrastra el pin para ajustar la ubicación<br />
                          • Usa el botón <Crosshair size={12} className="inline" /> para usar tu ubicación actual<br />
                          • La dirección se actualizará automáticamente
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-3 pt-4 border-t">
                  <button 
                    type="button" 
                    onClick={() => setShowModal(false)} 
                    className="flex-1 px-4 py-2 border rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleSubmit} 
                    disabled={saving} 
                    className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white py-2 rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    {saving ? <Loader size={18} className="animate-spin" /> : (editingBranch ? 'Actualizar Sucursal' : 'Crear Sucursal')}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL DE ELIMINACIÓN */}
      <AnimatePresence>
        {showDeleteModal && branchToDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-md w-full shadow-xl"
            >
              <div className="bg-gradient-to-r from-red-500 to-pink-500 p-5 text-center rounded-t-2xl">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3">
                  <AlertTriangle className="text-red-500" size={32} />
                </div>
                <h3 className="text-xl font-bold text-white">Confirmar Eliminación</h3>
              </div>
              
              <div className="p-6 text-center">
                <p className="text-gray-700 mb-3">
                  ¿Deseas eliminar la sucursal <b className="text-red-600">{branchToDelete.nombre}</b>?
                </p>
                <div className="bg-gray-50 rounded-xl p-3 mb-4">
                  <p className="text-sm text-gray-600">{branchToDelete.direccion}</p>
                </div>
                <p className="text-sm text-orange-600 mb-5">⚠️ Esta acción no se puede deshacer.</p>
                
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowDeleteModal(false)} 
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleDeleteConfirm} 
                    disabled={deleting} 
                    className="flex-1 bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-2 rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {deleting ? <Loader size={16} className="animate-spin" /> : <><Trash2 size={16} /> Eliminar</>}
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

export default BranchesManager;