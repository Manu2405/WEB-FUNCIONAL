import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Search, Filter, ShoppingBag, Star, X, Plus, Edit, Trash2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import ProductModal from '../components/admin/ProductModal';

const API_URL = 'http://localhost:5000/api';

const Products = () => {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addToCart } = useCart();
  const { isAuthenticated, isAdmin, isVendedor } = useAuth();

  useEffect(() => {
    const categoriaId = searchParams.get('categoria');
    if (categoriaId) {
      setSelectedCategoria(parseInt(categoriaId));
    }
    fetchData();
  }, [searchParams]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [productosRes, categoriasRes] = await Promise.all([
        axios.get(`${API_URL}/Productos`),
        axios.get(`${API_URL}/Categorias`)
      ]);
      setProductos(productosRes.data);
      setCategorias(categoriasRes.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const canManageProducts = isAdmin || isVendedor;

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto?')) return;
    
    try {
      await axios.delete(`${API_URL}/Productos/${id}`);
      toast.success('Producto eliminado');
      fetchData();
    } catch (error) {
      toast.error('Error al eliminar producto');
    }
  };

  const filteredProducts = productos.filter(producto => {
    const matchesSearch = producto.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (producto.marca && producto.marca.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategoria = !selectedCategoria || producto.idCategoria === selectedCategoria;
    const matchesPrice = producto.precio >= priceRange.min && producto.precio <= priceRange.max;
    return matchesSearch && matchesCategoria && matchesPrice;
  });

  const handleAddToCart = async (producto) => {
    if (!isAuthenticated) {
      toast.error('Inicia sesión para agregar productos al carrito');
      navigate('/login');
      return;
    }
    if (!isAdmin && !isVendedor) {
      await addToCart(producto.idProducto);
    } else {
      toast.info('Administradores y vendedores no pueden comprar productos');
    }
  };

  const formatPrice = (price) => {
    return `Bs. ${price.toFixed(2)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-center bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Nuestros Productos
          </h1>
          <p className="text-center text-gray-600 mt-2">
            Descubre nuestra colección de productos de belleza
          </p>
        </motion.div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
            />
          </div>
          {canManageProducts && (
            <button
              onClick={() => {
                setEditingProduct(null);
                setShowProductModal(true);
              }}
              className="bg-gradient-to-r from-primary to-secondary text-white px-6 py-3 rounded-lg flex items-center space-x-2 hover:shadow-lg transition-all"
            >
              <Plus size={20} />
              <span>Nuevo Producto</span>
            </button>
          )}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden btn-secondary flex items-center justify-center space-x-2"
          >
            <Filter size={20} />
            <span>Filtros</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className={`md:w-64 space-y-6 ${showFilters ? 'block' : 'hidden md:block'}`}
          >
            <div className="bg-white rounded-xl p-6 shadow-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-lg">Categorías</h3>
                <button
                  onClick={() => setShowFilters(false)}
                  className="md:hidden text-gray-500 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-2">
                <button
                  onClick={() => setSelectedCategoria(null)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                    !selectedCategoria ? 'bg-primary text-white' : 'hover:bg-gray-100'
                  }`}
                >
                  Todas
                </button>
                {categorias.map(cat => (
                  <button
                    key={cat.idCategoria}
                    onClick={() => setSelectedCategoria(cat.idCategoria)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                      selectedCategoria === cat.idCategoria ? 'bg-primary text-white' : 'hover:bg-gray-100'
                    }`}
                  >
                    {cat.nombre}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md">
              <h3 className="font-semibold text-lg mb-4">Rango de Precio</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600">Mínimo: Bs. {priceRange.min}</label>
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    value={priceRange.min}
                    onChange={(e) => setPriceRange({ ...priceRange, min: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-600">Máximo: Bs. {priceRange.max}</label>
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    value={priceRange.max}
                    onChange={(e) => setPriceRange({ ...priceRange, max: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Products Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : (
              <>
                <p className="text-gray-600 mb-4">
                  Mostrando {filteredProducts.length} productos
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <AnimatePresence>
                    {filteredProducts.map((producto, index) => (
                      <motion.div
                        key={producto.idProducto}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -30 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -5 }}
                        className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 group"
                      >
                        <div
                          className="relative h-64 overflow-hidden cursor-pointer"
                          onClick={() => navigate(`/product/${producto.idProducto}`)}
                        >
                          <img
                            src={producto.imagenUrl || 'https://via.placeholder.com/300x400?text=Producto'}
                            alt={producto.nombre}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          {producto.stock < 10 && producto.stock > 0 && (
                            <span className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded">
                              ¡Últimas unidades!
                            </span>
                          )}
                          {canManageProducts && (
                            <div className="absolute top-4 left-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingProduct(producto);
                                  setShowProductModal(true);
                                }}
                                className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                                title="Editar"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteProduct(producto.idProducto);
                                }}
                                className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                title="Eliminar"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="p-4">
                          <h3
                            className="font-semibold text-lg mb-1 cursor-pointer hover:text-primary transition-colors"
                            onClick={() => navigate(`/product/${producto.idProducto}`)}
                          >
                            {producto.nombre}
                          </h3>
                          <p className="text-gray-500 text-sm mb-2">{producto.marca}</p>
                          <div className="flex items-center mb-3">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} size={16} className="text-yellow-400 fill-current" />
                            ))}
                            <span className="text-sm text-gray-500 ml-1">(120)</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-2xl font-bold text-primary">
                              {formatPrice(producto.precio)}
                            </span>
                            {!isAdmin && !isVendedor ? (
                              <button
                                onClick={() => handleAddToCart(producto)}
                                className="bg-primary text-white p-2 rounded-lg hover:bg-pink-600 transition-colors"
                                disabled={producto.stock === 0}
                              >
                                <ShoppingBag size={20} />
                              </button>
                            ) : (
                              <span className="text-xs text-gray-400">Solo venta</span>
                            )}
                          </div>
                          {producto.stock === 0 && (
                            <span className="text-red-500 text-xs mt-2 block">Agotado</span>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                {filteredProducts.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">No se encontraron productos</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <ProductModal
        show={showProductModal}
        onClose={() => {
          setShowProductModal(false);
          setEditingProduct(null);
        }}
        editingProduct={editingProduct}
        fetchData={fetchData}
        categorias={categorias}
      />
    </div>
  );
};

export default Products;