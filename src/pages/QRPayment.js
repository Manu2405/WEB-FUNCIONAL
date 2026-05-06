import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, CheckCircle, Download, Copy, Building, QrCode } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { QRCodeCanvas } from 'qrcode.react';

const API_URL = 'http://localhost:5000/api';

const QRPayment = () => {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const paymentMethod = location.state?.paymentMethod || { 
    idMetodoPago: 4,
    tipo: 'Transferencia Bancaria', 
    descripcion: 'Pago con Transferencia Bancaria - Escanea el QR' 
  };
  
  const [step, setStep] = useState(1);
  const [countdown, setCountdown] = useState(180);
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [pdfError, setPdfError] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [shippingData, setShippingData] = useState({});

  // Cargar datos del carrito al iniciar
  useEffect(() => {
    // Obtener datos del carrito desde el contexto
    if (cart.items && cart.items.length > 0) {
      setCartItems(cart.items);
      setCartTotal(cart.total);
      console.log('Items del carrito desde contexto:', cart.items);
      console.log('Total desde contexto:', cart.total);
    } else {
      // Intentar recuperar de sessionStorage
      const savedItems = sessionStorage.getItem('checkoutItems');
      const savedTotal = sessionStorage.getItem('checkoutTotal');
      const savedShipping = sessionStorage.getItem('checkoutShipping');
      
      if (savedItems) {
        const items = JSON.parse(savedItems);
        setCartItems(items);
        console.log('Items recuperados de sessionStorage:', items);
      }
      if (savedTotal) {
        setCartTotal(parseFloat(savedTotal));
        console.log('Total recuperado de sessionStorage:', savedTotal);
      }
      if (savedShipping) {
        setShippingData(JSON.parse(savedShipping));
      }
    }
    
    // También guardar en sessionStorage para asegurar
    if (cart.items && cart.items.length > 0) {
      sessionStorage.setItem('checkoutItems', JSON.stringify(cart.items));
      sessionStorage.setItem('checkoutTotal', cart.total.toString());
      sessionStorage.setItem('checkoutShipping', JSON.stringify(shippingData));
    }
  }, [cart]);

  useEffect(() => {
    if (step !== 1) return;
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          toast.error('El código QR expiró. Regresa e intenta de nuevo.');
          navigate('/checkout');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  const getQRValue = () => {
    return JSON.stringify({
      beneficiario: 'Ecoment Belleza',
      banco: 'BCP - Banco de Crédito',
      cuenta: '191-1234567-89',
      monto: cartTotal.toFixed(2),
      moneda: 'BOB',
      referencia: `PED-${Date.now()}`,
      concepto: 'Pago de pedido Ecommerce'
    });
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copiado al portapapeles');
  };

  const generarVenta = async () => {
    setLoading(true);
    try {
      // Obtener datos de envío
      const savedShipping = sessionStorage.getItem('checkoutShipping');
      const shipping = savedShipping ? JSON.parse(savedShipping) : shippingData;
      
      const ventaData = {
        idMetodoPago: 4,
        tipoEntrega: 'Envio',
        envio: {
          direccion: shipping.direccion || user?.direccion || 'Dirección no registrada',
          ciudad: 'Cochabamba',
          referencia: shipping.notas || ''
        }
      };

      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Debes iniciar sesión para continuar');
        navigate('/login');
        return;
      }

      const response = await axios.post(`${API_URL}/Ventas`, ventaData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data) {
        setOrderData(response.data);
        await clearCart();
        // Limpiar sessionStorage
        sessionStorage.removeItem('checkoutShipping');
        sessionStorage.removeItem('checkoutItems');
        sessionStorage.removeItem('checkoutTotal');
        setStep(2);
        toast.success('¡Pago registrado! Tu pedido ha sido confirmado');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.message || 'Error al procesar el pago');
    } finally {
      setLoading(false);
    }
  };

  const generateInvoicePDF = () => {
    try {
      setPdfError(false);
      
      // Usar los items guardados en el estado
      let itemsToUse = cartItems;
      
      // Si está vacío, intentar recuperar del sessionStorage
      if (!itemsToUse || itemsToUse.length === 0) {
        const savedItems = sessionStorage.getItem('checkoutItems');
        if (savedItems) {
          itemsToUse = JSON.parse(savedItems);
        }
      }
      
      const totalToUse = cartTotal > 0 ? cartTotal : parseFloat(sessionStorage.getItem('checkoutTotal') || '0');
      
      console.log('Items para factura (final):', itemsToUse);
      console.log('Total para factura (final):', totalToUse);
      
      if (!itemsToUse || itemsToUse.length === 0) {
        toast.error('No hay productos para mostrar en la factura');
        return;
      }

      // Obtener datos de envío
      const savedShipping = sessionStorage.getItem('checkoutShipping');
      const shipping = savedShipping ? JSON.parse(savedShipping) : shippingData;

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();

      // Header
      doc.setFillColor(99, 102, 241);
      doc.rect(0, 0, pageWidth, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.text('Ecoment Belleza', pageWidth / 2, 25, { align: 'center' });

      // Título
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(18);
      doc.text('COMPROBANTE DE PAGO', pageWidth / 2, 55, { align: 'center' });

      // Información del pedido
      doc.setFontSize(10);
      doc.text(`N° Orden: ${orderData?.idVenta || Date.now()}`, 20, 70);
      doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 20, 77);
      doc.text(`Cliente: ${user?.nombre || ''}`, 20, 84);
      doc.text(`Email: ${user?.email || ''}`, 20, 91);
      doc.text(`Teléfono: ${shipping.telefono || user?.telefono || ''}`, 20, 98);
      doc.text(`Dirección: ${shipping.direccion || user?.direccion || ''}`, 20, 105);
      doc.text(`Método de Pago: Transferencia Bancaria (QR)`, 20, 112);

      // Tabla de productos
      const tableColumn = ["Producto", "Cantidad", "Precio Unit.", "Subtotal"];
      const tableRows = itemsToUse.map(item => [
        item.nombreProducto || item.nombre || 'Producto',
        (item.cantidad || 1).toString(),
        `Bs ${(item.precioUnitario || item.precio || 0).toFixed(2)}`,
        `Bs ${(item.subtotal || (item.cantidad * (item.precioUnitario || item.precio)) || 0).toFixed(2)}`
      ]);

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 120,
        theme: 'striped',
        headStyles: { fillColor: [99, 102, 241], textColor: [255, 255, 255] },
        margin: { left: 20, right: 20 }
      });

      const finalY = doc.lastAutoTable?.finalY + 10 || 200;
      
      // Totales
      doc.setFontSize(12);
      doc.text(`Subtotal: Bs ${totalToUse.toFixed(2)}`, pageWidth - 60, finalY);
      doc.text(`Envío: Gratis`, pageWidth - 60, finalY + 7);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(`TOTAL: Bs ${totalToUse.toFixed(2)}`, pageWidth - 60, finalY + 17);

      // Footer
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(128, 128, 128);
      doc.text('Gracias por tu compra — ¡Te esperamos pronto!', pageWidth / 2, 280, { align: 'center' });

      doc.save(`factura_${orderData?.idVenta || Date.now()}.pdf`);
      toast.success('Factura descargada');
    } catch (error) {
      console.error('Error generando PDF:', error);
      setPdfError(true);
      toast.error('Error al generar la factura. Intenta de nuevo.');
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isUrgent = countdown <= 30;
  const pct = (countdown / 180) * 100;

  if (step === 2) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-50 flex items-center justify-center py-12 px-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md w-full"
        >
          <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="text-white" size={48} />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">¡Pago Exitoso!</h2>
          <p className="text-gray-500 mb-6">Tu transferencia bancaria ha sido registrada.</p>

          <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left space-y-1">
            <p className="font-semibold">N° Pedido: <span className="text-indigo-500">#{orderData?.idVenta || 'PENDIENTE'}</span></p>
            <p>Total: <span className="font-bold text-indigo-500">Bs {cartTotal.toFixed(2)}</span></p>
            <p className="text-sm text-gray-400">Método: Transferencia Bancaria</p>
            <p className="text-sm text-gray-400">Estado: <span className="text-green-600">Confirmado</span></p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/products')}
              className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-500 text-white px-4 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Seguir Comprando
            </button>
            <button
              onClick={generateInvoicePDF}
              disabled={pdfError}
              className="flex-1 border-2 border-indigo-500 text-indigo-500 px-4 py-3 rounded-xl font-semibold hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Download size={18} /> Factura
            </button>
          </div>
          {pdfError && (
            <p className="text-xs text-red-500 mt-3">
              ⚠️ Si el problema persiste, contacta a soporte.
            </p>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-md mx-auto">
        <button
          onClick={() => navigate('/checkout')}
          className="flex items-center gap-2 text-gray-500 hover:text-indigo-500 transition-colors mb-6"
        >
          <ArrowLeft size={20} /> Volver
        </button>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden"
        >
          <div className="bg-gradient-to-r from-indigo-600 to-purple-500 p-6 text-white text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <Building size={36} />
            </div>
            <h2 className="text-2xl font-bold">Transferencia Bancaria</h2>
            <p className="text-white/80 text-sm mt-1">Escanea el código QR para pagar</p>
          </div>

          <div className="p-6">
            {/* Countdown */}
            <div className="flex justify-center mb-4">
              <div className="relative w-16 h-16">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="28" fill="none" stroke="#e5e7eb" strokeWidth="6" />
                  <circle
                    cx="32" cy="32" r="28" fill="none"
                    stroke={isUrgent ? '#ef4444' : '#6366f1'}
                    strokeWidth="6"
                    strokeDasharray={`${2 * Math.PI * 28}`}
                    strokeDashoffset={`${2 * Math.PI * 28 * (1 - pct / 100)}`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className={`absolute inset-0 flex items-center justify-center text-sm font-bold ${isUrgent ? 'text-red-500' : 'text-indigo-600'}`}>
                  {formatTime(countdown)}
                </span>
              </div>
            </div>

            {/* QR Code */}
            <div className="flex justify-center mb-5">
              <div className="p-4 bg-white rounded-2xl shadow-md border border-gray-100">
                <QRCodeCanvas
                  value={getQRValue()}
                  size={200}
                  bgColor="#ffffff"
                  fgColor="#000000"
                  level="H"
                  includeMargin
                />
              </div>
            </div>

            {/* Datos Bancarios */}
            <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-sm">Banco:</span>
                <span className="font-semibold text-sm">BCP - Banco de Crédito</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-sm">N° Cuenta:</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">191-1234567-89</span>
                  <button onClick={() => copyToClipboard('191-1234567-89')} className="text-indigo-400 hover:text-indigo-600">
                    <Copy size={16} />
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-sm">CCI:</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-xs">002-191-123456789-12</span>
                  <button onClick={() => copyToClipboard('002-191-123456789-12')} className="text-indigo-400 hover:text-indigo-600">
                    <Copy size={16} />
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center border-t pt-3">
                <span className="text-gray-500 text-sm">Monto a pagar:</span>
                <span className="font-bold text-xl text-indigo-600">Bs {cartTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Mostrar resumen de productos */}
            {cartItems.length > 0 && (
              <div className="mb-4 p-3 bg-gray-100 rounded-lg">
                <p className="text-sm font-semibold mb-2">Resumen del pedido:</p>
                {cartItems.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs text-gray-600">
                    <span>{item.cantidad}x {item.nombreProducto}</span>
                    <span>Bs {(item.cantidad * item.precioUnitario).toFixed(2)}</span>
                  </div>
                ))}
                {cartItems.length > 3 && (
                  <p className="text-xs text-gray-400 mt-1">+ {cartItems.length - 3} productos más</p>
                )}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => navigate('/checkout')}
                className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl text-gray-600 hover:border-gray-300 transition-all"
              >
                Cancelar
              </button>
              <button
                onClick={generarVenta}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-500 text-white px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 disabled:opacity-50 hover:shadow-lg transition-all"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                ) : (
                  <><CheckCircle size={18} /> Ya Realicé el Pago</>
                )}
              </button>
            </div>

            <p className="text-center text-xs text-gray-400 mt-4">
              💡 Después de realizar la transferencia, presiona "Ya Realicé el Pago" para confirmar tu pedido
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default QRPayment;