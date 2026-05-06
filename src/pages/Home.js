import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShoppingBag, Truck, Shield, CreditCard, Star, ArrowRight, Sparkles } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const Home = () => {
  const [destacados, setDestacados] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productosRes, categoriasRes] = await Promise.all([
        axios.get(`${API_URL}/Productos/destacados`),
        axios.get(`${API_URL}/Categorias`)
      ]);
      setDestacados(productosRes.data);
      setCategorias(categoriasRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const formatPrice = (price) => {
    return `Bs. ${parseFloat(price).toFixed(2)}`;
  };

  const features = [
    { icon: Truck, title: 'Envío Rápido', description: 'Entrega en 24-48 horas', color: 'from-blue-500 to-cyan-500' },
    { icon: Shield, title: 'Productos Originales', description: 'Garantía de autenticidad', color: 'from-green-500 to-emerald-500' },
    { icon: CreditCard, title: 'Pago Seguro', description: 'Múltiples métodos de pago', color: 'from-purple-500 to-pink-500' },
    { icon: ShoppingBag, title: 'Mejor Precio', description: 'Precios competitivos en Bolivia', color: 'from-orange-500 to-red-500' },
  ];

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100">
          <div className="absolute top-20 left-10 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float" style={{ animationDelay: '4s' }}></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, type: 'spring' }}
              className="text-8xl mb-6"
            >
              🎀
            </motion.div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary via-purple-500 to-secondary bg-clip-text text-transparent">
              Belleza que Transforma
            </h1>
            <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto">
              Descubre nuestra colección exclusiva de productos de belleza de alta calidad. 
              Cuida tu piel, resalta tu belleza natural. Envíos a todo Bolivia.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/products')}
              className="btn-primary inline-flex items-center space-x-2 text-lg"
            >
              <span>Explorar Productos</span>
              <ArrowRight size={20} />
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold mb-4">¿Por qué Elegirnos?</h2>
            <p className="text-gray-600 text-lg">Ofrecemos la mejor experiencia de compra en Bolivia</p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                className="card p-6 text-center group"
              >
                <div className={`w-20 h-20 rounded-full bg-gradient-to-r ${feature.color} flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="text-white" size={32} />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categorías Section */}
      <section className="py-20 bg-gradient-to-br from-pink-50 to-purple-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold mb-4">Categorías Destacadas</h2>
            <p className="text-gray-600 text-lg">Encuentra lo que necesitas por categoría</p>
          </motion.div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categorias.map((categoria, index) => (
              <motion.div
                key={categoria.idCategoria}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
                onClick={() => navigate(`/products?categoria=${categoria.idCategoria}`)}
                className="cursor-pointer"
              >
                <div className="bg-white rounded-xl p-4 text-center shadow-md hover:shadow-xl transition-all duration-300">
                  <div className="text-4xl mb-2">
                    {categoria.idCategoria === 1 && '💄'}
                    {categoria.idCategoria === 2 && '🧴'}
                    {categoria.idCategoria === 3 && '💇'}
                    {categoria.idCategoria === 4 && '🌸'}
                    {categoria.idCategoria === 5 && '🧼'}
                    {categoria.idCategoria === 6 && '💅'}
                    {!categoryIcons[categoria.idCategoria] && '✨'}
                  </div>
                  <h3 className="font-semibold text-gray-800">{categoria.nombre}</h3>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Productos Destacados */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold mb-4">✨ Productos Destacados</h2>
            <p className="text-gray-600 text-lg">Los más vendidos de esta temporada</p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {destacados.map((producto, index) => (
              <motion.div
                key={producto.idProducto}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                onClick={() => navigate(`/product/${producto.idProducto}`)}
                className="card cursor-pointer overflow-hidden group"
              >
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={producto.imagenUrl || 'https://via.placeholder.com/300'}
                    alt={producto.nombre}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                  {producto.stock < 10 && producto.stock > 0 && (
                    <span className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded">
                      ¡Últimas unidades!
                    </span>
                  )}
                  {producto.stock === 0 && (
                    <span className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                      Agotado
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2 truncate">{producto.nombre}</h3>
                  <p className="text-gray-500 text-sm mb-2">{producto.marca || 'Sin marca'}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-primary">
                      {formatPrice(producto.precio)}
                    </span>
                    <div className="flex items-center">
                      <Star size={16} className="text-yellow-400 fill-current" />
                      <Star size={16} className="text-yellow-400 fill-current" />
                      <Star size={16} className="text-yellow-400 fill-current" />
                      <Star size={16} className="text-yellow-400 fill-current" />
                      <Star size={16} className="text-gray-300 fill-current" />
                      <span className="text-sm text-gray-600 ml-1">(4.5)</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
          {destacados.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">Cargando productos destacados...</p>
            </div>
          )}
        </div>
      </section>

      {/* Banner Promocional */}
      <section className="py-16 bg-gradient-to-r from-primary to-secondary">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Sparkles size={48} className="text-white mx-auto mb-4" />
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              ¡Ofertas Especiales!
            </h2>
            <p className="text-white/90 text-lg mb-6 max-w-2xl mx-auto">
              Suscríbete y recibe un 10% de descuento en tu primera compra
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
              <input
                type="email"
                placeholder="Tu correo electrónico"
                className="px-4 py-3 rounded-xl border-0 focus:ring-2 focus:ring-white outline-none"
              />
              <button className="bg-white text-primary px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all">
                Suscribirme
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

const categoryIcons = {
  1: '💄',
  2: '🧴',
  3: '💇',
  4: '🌸',
  5: '🧼',
  6: '💅'
};

export default Home;