import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Heart, Share2, Star, Minus, Plus, Truck, Shield, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [producto, setProducto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/Productos/${id}`);
      setProducto(response.data);
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Producto no encontrado');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Inicia sesión para agregar productos al carrito');
      navigate('/login');
      return;
    }
    const success = await addToCart(producto.idProducto, quantity);
    if (success) {
      toast.success(`${quantity} x ${producto.nombre} agregado al carrito`);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary"></div>
      </div>
    );
  }

  if (!producto) return null;

  const images = [producto.imagenUrl, producto.imagenUrl, producto.imagenUrl];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
            {/* Image Gallery */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="relative h-96 rounded-xl overflow-hidden mb-4">
                <img
                  src={images[selectedImage]}
                  alt={producto.nombre}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex gap-4">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className={`w-20 h-20 rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
                      selectedImage === idx ? 'border-primary' : 'border-transparent'
                    }`}
                    onClick={() => setSelectedImage(idx)}
                  >
                    <img src={img} alt={`Vista ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Product Info */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-4">
                <span className="text-sm text-gray-500">{producto.marca}</span>
                <h1 className="text-3xl font-bold text-gray-800 mt-2">{producto.nombre}</h1>
                <div className="flex items-center mt-2">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={18} className="text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <span className="text-gray-500 ml-2">(150 reseñas)</span>
                </div>
              </div>

              <div className="border-t border-b py-4 my-4">
                <span className="text-4xl font-bold text-primary">
                  S/ {producto.precio.toFixed(2)}
                </span>
                {producto.stock > 0 && (
                  <span className="ml-4 text-green-600 text-sm">✓ En stock</span>
                )}
              </div>

              <p className="text-gray-600 mb-6 leading-relaxed">
                {producto.descripcion || 'Producto de alta calidad para el cuidado y belleza. Formulado con ingredientes premium para obtener los mejores resultados.'}
              </p>

              {/* Quantity Selector */}
              <div className="mb-6">
                <label className="block text-gray-700 mb-2">Cantidad</label>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:border-primary transition-colors"
                  >
                    <Minus size={18} />
                  </button>
                  <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(producto.stock, quantity + 1))}
                    className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:border-primary transition-colors"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 mb-8">
                <button
                  onClick={handleAddToCart}
                  disabled={producto.stock === 0}
                  className="flex-1 btn-primary flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingCart size={20} />
                  <span>Agregar al Carrito</span>
                </button>
                <button className="p-3 border-2 border-gray-300 rounded-lg hover:border-primary hover:text-primary transition-colors">
                  <Heart size={24} />
                </button>
                <button className="p-3 border-2 border-gray-300 rounded-lg hover:border-primary hover:text-primary transition-colors">
                  <Share2 size={24} />
                </button>
              </div>

              {/* Features */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-gray-600">
                  <Truck size={20} className="text-primary" />
                  <span>Envío gratis a partir de Bs. 150</span>
                </div>
                <div className="flex items-center space-x-3 text-gray-600">
                  <Shield size={20} className="text-primary" />
                  <span>Producto 100% original</span>
                </div>
                <div className="flex items-center space-x-3 text-gray-600">
                  <RotateCcw size={20} className="text-primary" />
                  <span>Devoluciones hasta 30 días</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;