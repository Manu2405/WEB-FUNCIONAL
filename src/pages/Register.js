import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { 
  User, Mail, Lock, Phone, MapPin, Camera, 
  X, Upload, Video, RefreshCw, CheckCircle, XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

const Register = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmPassword: '',
    telefono: '',
    direccion: '',
    foto: null
  });
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState(null);
  const [cameraError, setCameraError] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [availableCameras, setAvailableCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState('');
  const [currentCameraIndex, setCurrentCameraIndex] = useState(0);
  const [emailExists, setEmailExists] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const { register } = useAuth();
  const navigate = useNavigate();

  // Validaciones de contraseña
  const [passwordStrength, setPasswordStrength] = useState({
    hasMinLength: false,
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false,
    hasSpecialChar: false
  });

  // Validar teléfono boliviano
  const validateBolivianPhone = (phone) => {
    if (!phone) return true;
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    const celularPattern = /^[67]\d{7}$/;
    const fijoPattern = /^[24]\d{3}$/;
    return celularPattern.test(cleanPhone) || fijoPattern.test(cleanPhone);
  };

  // Verificar si el email ya existe
  const checkEmailExists = async (email) => {
    if (!email || email.length < 3) return;
    
    setCheckingEmail(true);
    try {
      const response = await axios.get(`${API_URL}/Usuarios`);
      const exists = response.data.some(u => u.email.toLowerCase() === email.toLowerCase());
      setEmailExists(exists);
      if (exists) {
        toast.error('Este correo electrónico ya está registrado');
      }
    } catch (error) {
      console.error('Error checking email:', error);
    } finally {
      setCheckingEmail(false);
    }
  };

  useEffect(() => {
    checkAvailableCameras();
    requestCameraPermissions();
    
    return () => {
      if (previewImage && previewImage.startsWith('blob:')) {
        URL.revokeObjectURL(previewImage);
      }
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Verificar fuerza de contraseña
  const checkPasswordStrength = (password) => {
    setPasswordStrength({
      hasMinLength: password.length >= 8,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    });
  };

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setFormData({ ...formData, password: newPassword });
    checkPasswordStrength(newPassword);
  };

  const handleEmailChange = (e) => {
    const newEmail = e.target.value;
    setFormData({ ...formData, email: newEmail });
    setEmailExists(false);
    const timeoutId = setTimeout(() => {
      if (newEmail) checkEmailExists(newEmail);
    }, 500);
    return () => clearTimeout(timeoutId);
  };

  const handlePhoneChange = (e) => {
    const newPhone = e.target.value;
    setFormData({ ...formData, telefono: newPhone });
    if (newPhone && !validateBolivianPhone(newPhone)) {
      setPhoneError('Número inválido. Use 4 dígitos (fijo) o 8 dígitos (celular: 6/7)');
    } else {
      setPhoneError('');
    }
  };

  const checkAvailableCameras = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      setAvailableCameras(videoDevices);
      if (videoDevices.length > 0) {
        setSelectedCamera(videoDevices[0].deviceId);
        setCurrentCameraIndex(0);
      }
    } catch (err) {
      console.error('Error checking cameras:', err);
    }
  };

  const requestCameraPermissions = async () => {
    try {
      const tempStream = await navigator.mediaDevices.getUserMedia({ video: true });
      tempStream.getTracks().forEach(track => track.stop());
      await checkAvailableCameras();
    } catch (err) {
      console.error('Permiso denegado:', err);
    }
  };

  const openCamera = async () => {
    setCameraError(false);
    setCameraLoading(true);
    
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }

      const constraints = {
        video: selectedCamera ? { deviceId: { exact: selectedCamera } } : { facingMode: 'user' }
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play()
            .then(() => {
              setCameraLoading(false);
              toast.success('📷 Cámara lista');
            })
            .catch(err => {
              console.error('Error playing video:', err);
              setCameraLoading(false);
              setCameraError(true);
              toast.error('Error al iniciar la cámara');
            });
        };
      }
      setShowCamera(true);
    } catch (err) {
      console.error("Error:", err);
      setCameraError(true);
      setCameraLoading(false);
      toast.error('No se pudo acceder a la cámara');
    }
  };

  const switchCamera = async () => {
    if (availableCameras.length <= 1) {
      toast.info('Solo hay una cámara disponible');
      return;
    }
    
    const nextIndex = (currentCameraIndex + 1) % availableCameras.length;
    const nextCamera = availableCameras[nextIndex];
    setSelectedCamera(nextCamera.deviceId);
    setCurrentCameraIndex(nextIndex);
    
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    
    setCameraLoading(true);
    
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: { exact: nextCamera.deviceId } }
      });
      
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play().then(() => {
          setCameraLoading(false);
          toast.success(`📷 Cambiado a: ${nextCamera.label || 'Cámara ' + (nextIndex + 1)}`);
        });
      }
    } catch (err) {
      console.error('Error switching camera:', err);
      setCameraLoading(false);
      toast.error('Error al cambiar de cámara');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current && videoRef.current.videoWidth > 0) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `camera-photo-${Date.now()}.jpg`, { type: "image/jpeg" });
          setFormData({ ...formData, foto: file });
          const imageUrl = URL.createObjectURL(blob);
          setPreviewImage(imageUrl);
          closeCamera();
          toast.success('📸 ¡Foto capturada correctamente!');
        }
      }, 'image/jpeg', 0.9);
    } else {
      toast.error('Error al capturar la foto');
    }
  };

  const closeCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setShowCamera(false);
    setCameraError(false);
    setCameraLoading(false);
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
      setFormData({ ...formData, foto: file });
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    if (previewImage && previewImage.startsWith('blob:')) {
      URL.revokeObjectURL(previewImage);
    }
    setFormData({ ...formData, foto: null });
    setPreviewImage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Las contraseñas no coinciden');
      return;
    }
    
    if (emailExists) {
      toast.error('Este correo electrónico ya está registrado');
      return;
    }
    
    if (!validateBolivianPhone(formData.telefono) && formData.telefono) {
      toast.error('Número de teléfono inválido para Bolivia');
      return;
    }
    
    // Validar fuerza de contraseña
    if (!passwordStrength.hasMinLength || !passwordStrength.hasUpperCase || 
        !passwordStrength.hasLowerCase || !passwordStrength.hasNumber) {
      toast.error('La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número');
      return;
    }

    setLoading(true);
    
    const formDataToSend = new FormData();
    formDataToSend.append('nombre', formData.nombre);
    formDataToSend.append('email', formData.email);
    formDataToSend.append('password', formData.password);
    formDataToSend.append('confirmPassword', formData.confirmPassword);
    formDataToSend.append('telefono', formData.telefono);
    formDataToSend.append('direccion', formData.direccion);
    if (formData.foto) {
      formDataToSend.append('foto', formData.foto);
    }

    const success = await register(formDataToSend);
    setLoading(false);
    if (success) {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full"
      >
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4 animate-float">🎀</div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              Crear Cuenta
            </h2>
            <p className="text-gray-600 mt-2">Regístrate para comenzar a comprar</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Foto de Perfil */}
            <div>
              <label className="block text-gray-700 mb-2">Foto de Perfil</label>
              <div className="flex flex-col items-center space-y-4">
                {previewImage ? (
                  <div className="relative">
                    <img src={previewImage} alt="Vista previa" className="w-24 h-24 rounded-full object-cover border-4 border-pink-500 shadow-lg" />
                    <button type="button" onClick={removeImage} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600">
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center border-2 border-dashed border-gray-400">
                    <Camera className="text-gray-500" size={32} />
                  </div>
                )}
                
                <div className="flex gap-3 w-full">
                  <label className="flex-1 cursor-pointer">
                    <div className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-center flex items-center justify-center gap-2">
                      <Upload size={18} /> <span className="text-sm">Subir foto</span>
                    </div>
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                  
                  <button type="button" onClick={openCamera} className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-2 rounded-lg flex items-center justify-center gap-2 hover:shadow-lg">
                    <Video size={18} /> <span className="text-sm">Tomar foto</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Nombre */}
            <div>
              <label className="block text-gray-700 mb-2">Nombre Completo *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="text" 
                  value={formData.nombre} 
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} 
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent" 
                  placeholder="Tu nombre" 
                  required 
                />
              </div>
            </div>

            {/* Email con verificación */}
            <div>
              <label className="block text-gray-700 mb-2">Correo Electrónico *</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="email" 
                  value={formData.email} 
                  onChange={handleEmailChange} 
                  className={`w-full pl-10 pr-10 py-2 border rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent ${emailExists ? 'border-red-500' : 'border-gray-300'}`} 
                  placeholder="tu@email.com" 
                  required 
                />
                {checkingEmail && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <RefreshCw size={16} className="animate-spin text-gray-400" />
                  </div>
                )}
              </div>
              {emailExists && (
                <p className="text-red-500 text-xs mt-1">Este correo ya está registrado</p>
              )}
            </div>

            {/* Teléfono con validación boliviana */}
            <div>
              <label className="block text-gray-700 mb-2">Teléfono (Bolivia)</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="tel" 
                  value={formData.telefono} 
                  onChange={handlePhoneChange} 
                  className={`w-full pl-10 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent ${phoneError ? 'border-red-500' : 'border-gray-300'}`} 
                  placeholder="Ej: 4xxxx (fijo) o 6xxxxxxx/7xxxxxxx (celular)" 
                />
              </div>
              {phoneError && <p className="text-red-500 text-xs mt-1">{phoneError}</p>}
              <p className="text-xs text-gray-400 mt-1">📞 Bolivia: 4 dígitos (fijo) o 8 dígitos empezando con 6/7 (celular)</p>
            </div>

            {/* Dirección */}
            <div>
              <label className="block text-gray-700 mb-2">Dirección</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="text" 
                  value={formData.direccion} 
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })} 
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent" 
                  placeholder="Tu dirección" 
                />
              </div>
            </div>

            {/* Contraseña - SIN BOTÓN DE OJO PERSONALIZADO */}
            <div>
              <label className="block text-gray-700 mb-2">Contraseña *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="password" 
                  value={formData.password} 
                  onChange={handlePasswordChange} 
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent" 
                  placeholder="•••••• (mínimo 8 caracteres)" 
                  required 
                />
              </div>
              {/* Indicador de fuerza de contraseña */}
              {formData.password && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    {passwordStrength.hasMinLength ? <CheckCircle size={12} className="text-green-500" /> : <XCircle size={12} className="text-gray-300" />}
                    <span className={passwordStrength.hasMinLength ? 'text-green-600' : 'text-gray-500'}>Mínimo 8 caracteres</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    {passwordStrength.hasUpperCase ? <CheckCircle size={12} className="text-green-500" /> : <XCircle size={12} className="text-gray-300" />}
                    <span className={passwordStrength.hasUpperCase ? 'text-green-600' : 'text-gray-500'}>Una letra mayúscula</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    {passwordStrength.hasLowerCase ? <CheckCircle size={12} className="text-green-500" /> : <XCircle size={12} className="text-gray-300" />}
                    <span className={passwordStrength.hasLowerCase ? 'text-green-600' : 'text-gray-500'}>Una letra minúscula</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    {passwordStrength.hasNumber ? <CheckCircle size={12} className="text-green-500" /> : <XCircle size={12} className="text-gray-300" />}
                    <span className={passwordStrength.hasNumber ? 'text-green-600' : 'text-gray-500'}>Un número</span>
                  </div>
                </div>
              )}
            </div>

            {/* Confirmar Contraseña - SIN BOTÓN DE OJO PERSONALIZADO */}
            <div>
              <label className="block text-gray-700 mb-2">Confirmar Contraseña *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="password" 
                  value={formData.confirmPassword} 
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} 
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent" 
                  placeholder="••••••" 
                  required 
                />
              </div>
              {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                <p className="text-red-500 text-xs mt-1">Las contraseñas no coinciden</p>
              )}
            </div>

            <button 
              type="submit" 
              disabled={loading || emailExists} 
              className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-3 rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {loading ? 
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> 
                : <><span>✨ Registrarse</span></>
              }
            </button>

            <p className="text-center text-gray-600">
              ¿Ya tienes cuenta? <Link to="/login" className="text-pink-600 hover:underline font-semibold">Inicia sesión aquí</Link>
            </p>
          </form>
        </div>
      </motion.div>

      {/* Modal de Cámara */}
      <AnimatePresence>
        {showCamera && (
          <motion.div className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-50 p-4">
            <motion.div className="bg-white rounded-2xl max-w-2xl w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">📸 Tomar Foto</h3>
                <div className="flex gap-2">
                  {availableCameras.length > 1 && (
                    <button onClick={switchCamera} className="px-3 py-1 bg-gray-200 rounded-lg text-sm hover:bg-gray-300">
                      🔄 Cambiar cámara
                    </button>
                  )}
                  <button onClick={closeCamera} className="text-gray-500 hover:text-gray-700"><X size={24} /></button>
                </div>
              </div>
              
              <div className="relative bg-black rounded-lg overflow-hidden" style={{ minHeight: '400px' }}>
                {cameraLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
                    <div className="text-white text-center"><RefreshCw size={40} className="animate-spin mx-auto mb-2" /><p>Iniciando cámara...</p></div>
                  </div>
                )}
                <video ref={videoRef} autoPlay playsInline muted className="w-full" style={{ minHeight: '400px', maxHeight: '500px', objectFit: 'cover', width: '100%' }} />
                <canvas ref={canvasRef} className="hidden" />
                {cameraError && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75">
                    <button onClick={closeCamera} className="px-4 py-2 bg-pink-500 text-white rounded-lg">Cerrar</button>
                  </div>
                )}
              </div>
              
              <div className="flex gap-3 mt-4">
                <button onClick={capturePhoto} disabled={cameraLoading || cameraError} className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50">
                  <Camera size={20} /> Capturar Foto
                </button>
                <button onClick={closeCamera} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Cancelar</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Register;