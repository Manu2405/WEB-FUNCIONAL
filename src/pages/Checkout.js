import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, CreditCard, Building, CheckCircle, Banknote, ChevronRight, QrCode } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

const Checkout = () => {
  const { cart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [metodosPago, setMetodosPago] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [shippingData, setShippingData] = useState({
    direccion: user?.direccion || '',
    telefono: user?.telefono || '',
    notas: ''
  });

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  useEffect(() => {
    if (cart.items && cart.items.length === 0) {
      toast.error('Tu carrito está vacío');
      navigate('/cart');
    }
  }, [cart.items]);

  const fetchPaymentMethods = async () => {
    try {
      const response = await axios.get(`${API_URL}/MetodosPago`);
      const activeMethods = response.data.filter(m => m.isActive === true);
      setMetodosPago(activeMethods);
    } catch (error) {
      setMetodosPago([
        { idMetodoPago: 1, tipo: 'Tarjeta de Crédito', descripcion: 'Pago con tarjeta de crédito/débito', isActive: true },
        { idMetodoPago: 4, tipo: 'Transferencia Bancaria', descripcion: 'Transferencia bancaria - Pago con QR', isActive: true },
        { idMetodoPago: 5, tipo: 'Efectivo', descripcion: 'Pago en efectivo (solo recojo en tienda)', isActive: true }
      ]);
    }
  };

  const getPaymentIcon = (tipo) => {
    const icons = {
      'Tarjeta de Crédito': <CreditCard size={22} />,
      'Transferencia Bancaria': <QrCode size={22} />,
      'Efectivo': <Banknote size={22} />
    };
    return icons[tipo] || <CreditCard size={22} />;
  };

  const getPaymentGradient = (tipo) => {
    const colors = {
      'Tarjeta de Crédito': 'from-purple-500 to-pink-500',
      'Transferencia Bancaria': 'from-indigo-600 to-purple-500',
      'Efectivo': 'from-teal-500 to-green-500'
    };
    return colors[tipo] || 'from-pink-500 to-rose-500';
  };

  const handleContinue = () => {
    if (!selectedPayment) {
      toast.error('Selecciona un método de pago');
      return;
    }
    if (!shippingData.direccion.trim()) {
      toast.error('Ingresa una dirección de envío');
      return;
    }
    if (!shippingData.telefono.trim()) {
      toast.error('Ingresa un teléfono de contacto');
      return;
    }

    sessionStorage.setItem('checkoutShipping', JSON.stringify(shippingData));

    const tipo = selectedPayment.tipo;
    
    if (tipo === 'Tarjeta de Crédito') {
      navigate('/checkout/card');
    } else if (tipo === 'Transferencia Bancaria') {
      // Transferencia Bancaria usa la página QR
      navigate('/checkout/qr', { state: { paymentMethod: selectedPayment } });
    } else if (tipo === 'Efectivo') {
      navigate('/checkout/cash');
    }
  };

  if (!cart.items) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🛒</div>
          <p className="text-gray-500 mb-4">Tu carrito está vacío</p>
          <button onClick={() => navigate('/products')} className="btn-primary">
            Ir a productos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => navigate('/cart')}
          className="flex items-center gap-2 text-gray-500 hover:text-pink-500 transition-colors mb-6"
        >
          <ArrowLeft size={20} /> Volver al carrito
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Shipping + Payment */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping */}
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h3 className="text-xl font-bold mb-4 text-gray-800">Datos de Envío</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Dirección de Entrega *</label>
                  <input
                    type="text"
                    value={shippingData.direccion}
                    onChange={(e) => setShippingData({ ...shippingData, direccion: e.target.value })}
                    placeholder="Calle, número, zona"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-pink-400 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Teléfono de Contacto *</label>
                  <input
                    type="tel"
                    value={shippingData.telefono}
                    onChange={(e) => setShippingData({ ...shippingData, telefono: e.target.value })}
                    placeholder="76543210"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-pink-400 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Notas (opcional)</label>
                  <textarea
                    value={shippingData.notas}
                    onChange={(e) => setShippingData({ ...shippingData, notas: e.target.value })}
                    rows={2}
                    placeholder="Instrucciones adicionales para la entrega"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-pink-400 focus:outline-none transition-colors resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h3 className="text-xl font-bold mb-4 text-gray-800">Método de Pago</h3>
              <div className="grid grid-cols-1 gap-3">
                {metodosPago.map((metodo) => {
                  const isSelected = selectedPayment?.idMetodoPago === metodo.idMetodoPago;
                  return (
                    <motion.button
                      key={metodo.idMetodoPago}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setSelectedPayment(metodo)}
                      className={`p-4 rounded-xl border-2 transition-all text-left ${
                        isSelected
                          ? 'border-pink-400 bg-pink-50'
                          : 'border-gray-200 hover:border-pink-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl bg-gradient-to-r ${getPaymentGradient(metodo.tipo)} text-white`}>
                            {getPaymentIcon(metodo.tipo)}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{metodo.tipo}</p>
                            <p className="text-xs text-gray-400">{metodo.descripcion}</p>
                          </div>
                        </div>
                        {isSelected
                          ? <CheckCircle className="text-pink-500 flex-shrink-0" size={22} />
                          : <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0" />
                        }
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-md p-6 sticky top-24">
              <h3 className="text-xl font-bold mb-4 text-gray-800">Resumen del Pedido</h3>

              <div className="max-h-60 overflow-y-auto mb-4 space-y-2 pr-1">
                {cart.items.map((item) => (
                  <div key={item.idDetalle} className="flex justify-between text-sm py-1.5 border-b border-gray-50">
                    <span className="text-gray-600">{item.cantidad}x {item.nombreProducto}</span>
                    <span className="font-medium text-gray-800">Bs {item.subtotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span>
                  <span>Bs {cart.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-green-600">
                  <span>Envío</span>
                  <span>Gratis</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-pink-500">Bs {cart.total.toFixed(2)}</span>
                </div>
              </div>

              {selectedPayment && (
                <div className={`mb-4 p-3 rounded-xl bg-gradient-to-r ${getPaymentGradient(selectedPayment.tipo)} text-white text-sm flex items-center gap-2`}>
                  {getPaymentIcon(selectedPayment.tipo)}
                  <span>{selectedPayment.tipo}</span>
                </div>
              )}

              <button
                onClick={handleContinue}
                className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                Continuar al Pago
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;