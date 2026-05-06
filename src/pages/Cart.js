import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

const Cart = () => {
  const { cart, updateQuantity, removeItem, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error('Inicia sesión para continuar con la compra');
      navigate('/login');
      return;
    }
    navigate('/checkout');
  };

  const formatPrice = (price) => {
    return `Bs. ${price.toFixed(2)}`;
  };

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-8xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Tu carrito está vacío</h2>
          <p className="text-gray-600 mb-6">¡Agrega algunos productos para comenzar!</p>
          <button
            onClick={() => navigate('/products')}
            className="btn-primary inline-flex items-center space-x-2"
          >
            <ShoppingBag size={20} />
            <span>Explorar Productos</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate('/products')}
            className="flex items-center space-x-2 text-gray-600 hover:text-primary transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Seguir comprando</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Mi Carrito</h1>
          <button
            onClick={clearCart}
            className="text-red-500 hover:text-red-600 transition-colors"
          >
            Vaciar carrito
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {cart.items.map((item, index) => (
                <motion.div
                  key={item.idDetalle}
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 50 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl shadow-md p-4 flex flex-col sm:flex-row gap-4"
                >
                  <img
                    src={item.imagenUrl || 'https://via.placeholder.com/100'}
                    alt={item.nombreProducto}
                    className="w-32 h-32 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{item.nombreProducto}</h3>
                    <p className="text-gray-500 text-sm mb-2">Precio: {formatPrice(item.precioUnitario)}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => updateQuantity(item.idDetalle, item.cantidad - 1)}
                          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:border-primary transition-colors"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="font-semibold w-8 text-center">{item.cantidad}</span>
                        <button
                          onClick={() => updateQuantity(item.idDetalle, item.cantidad + 1)}
                          disabled={item.cantidad >= item.stockDisponible}
                          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:border-primary transition-colors disabled:opacity-50"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.idDetalle)}
                        className="text-red-500 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Subtotal</p>
                    <p className="text-xl font-bold text-primary">{formatPrice(item.subtotal)}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
              <h3 className="text-xl font-bold mb-4">Resumen del Pedido</h3>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span>{formatPrice(cart.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Envío</span>
                  <span className="text-green-600">Gratis</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="text-primary">{formatPrice(cart.total)}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full btn-primary flex items-center justify-center space-x-2"
              >
                <CreditCard size={20} />
                <span>Proceder al Pago</span>
              </button>
              <p className="text-xs text-gray-500 text-center mt-4">
                Envío gratis en compras mayores a Bs. 150
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;