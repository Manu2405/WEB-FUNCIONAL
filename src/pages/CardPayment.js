import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, CreditCard, Lock, CheckCircle, Download, User, Shield } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const API_URL = 'http://localhost:5000/api';

const CardPayment = () => {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [pdfError, setPdfError] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [shippingData, setShippingData] = useState({});

  const [cardData, setCardData] = useState({
    cardNumber: '',
    cardName: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
  });

  // Cargar datos del carrito
  useEffect(() => {
    if (cart.items && cart.items.length > 0) {
      setCartItems(cart.items);
      setCartTotal(cart.total);
      sessionStorage.setItem('checkoutItems', JSON.stringify(cart.items));
      sessionStorage.setItem('checkoutTotal', cart.total.toString());
    } else {
      const savedItems = sessionStorage.getItem('checkoutItems');
      const savedTotal = sessionStorage.getItem('checkoutTotal');
      const savedShipping = sessionStorage.getItem('checkoutShipping');
      if (savedItems) setCartItems(JSON.parse(savedItems));
      if (savedTotal) setCartTotal(parseFloat(savedTotal));
      if (savedShipping) setShippingData(JSON.parse(savedShipping));
    }
  }, [cart]);

  const formatCardNumber = (value) => {
    const cleaned = value.replace(/\D/g, '').slice(0, 16);
    return cleaned.replace(/(.{4})/g, '$1 ').trim();
  };

  const handleCardChange = (e) => {
    const { name, value } = e.target;
    if (name === 'cardNumber') {
      setCardData({ ...cardData, cardNumber: formatCardNumber(value) });
    } else if (name === 'cvv') {
      setCardData({ ...cardData, cvv: value.replace(/\D/g, '').slice(0, 4) });
    } else if (name === 'expiryMonth') {
      setCardData({ ...cardData, expiryMonth: value.replace(/\D/g, '').slice(0, 2) });
    } else if (name === 'expiryYear') {
      setCardData({ ...cardData, expiryYear: value.replace(/\D/g, '').slice(0, 2) });
    } else {
      setCardData({ ...cardData, [name]: value });
    }
  };

  const getCardBrand = () => {
    const num = cardData.cardNumber.replace(/\s/g, '');
    if (num.startsWith('4')) return 'VISA';
    if (num.startsWith('5')) return 'MASTERCARD';
    if (num.startsWith('3')) return 'AMEX';
    return null;
  };

  const validateCard = () => {
    if (cardData.cardNumber.replace(/\s/g, '').length < 16) {
      toast.error('Número de tarjeta inválido'); 
      return false;
    }
    if (!cardData.cardName.trim()) {
      toast.error('Ingresa el nombre del titular'); 
      return false;
    }
    if (!cardData.expiryMonth || !cardData.expiryYear) {
      toast.error('Ingresa la fecha de vencimiento'); 
      return false;
    }
    if (cardData.cvv.length < 3) {
      toast.error('CVV inválido'); 
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateCard()) return;
    setLoading(true);
    
    try {
      await new Promise(r => setTimeout(r, 1500));

      const savedShipping = sessionStorage.getItem('checkoutShipping');
      const shipping = savedShipping ? JSON.parse(savedShipping) : shippingData;

      const ventaData = {
        idMetodoPago: 1,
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
        sessionStorage.removeItem('checkoutShipping');
        sessionStorage.removeItem('checkoutItems');
        sessionStorage.removeItem('checkoutTotal');
        setStep(2);
        toast.success('¡Pago exitoso! Tu pedido ha sido confirmado');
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
      
      let itemsToUse = cartItems;
      if (!itemsToUse || itemsToUse.length === 0) {
        const savedItems = sessionStorage.getItem('checkoutItems');
        if (savedItems) itemsToUse = JSON.parse(savedItems);
      }
      
      const totalToUse = cartTotal > 0 ? cartTotal : parseFloat(sessionStorage.getItem('checkoutTotal') || '0');
      const savedShipping = sessionStorage.getItem('checkoutShipping');
      const shipping = savedShipping ? JSON.parse(savedShipping) : shippingData;

      if (!itemsToUse || itemsToUse.length === 0) {
        toast.error('No hay productos para mostrar en la factura');
        return;
      }

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();

      doc.setFillColor(236, 72, 153);
      doc.rect(0, 0, pageWidth, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.text('Ecoment Belleza', pageWidth / 2, 25, { align: 'center' });

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(18);
      doc.text('COMPROBANTE DE PAGO', pageWidth / 2, 55, { align: 'center' });

      doc.setFontSize(10);
      doc.text(`N° Orden: ${orderData?.idVenta || Date.now()}`, 20, 70);
      doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 20, 77);
      doc.text(`Cliente: ${user?.nombre || cardData.cardName}`, 20, 84);
      doc.text(`Email: ${user?.email || ''}`, 20, 91);
      doc.text(`Teléfono: ${shipping.telefono || user?.telefono || ''}`, 20, 98);
      doc.text(`Dirección: ${shipping.direccion || user?.direccion || ''}`, 20, 105);
      doc.text(`Método de Pago: Tarjeta de Crédito (****${cardData.cardNumber.replace(/\s/g, '').slice(-4)})`, 20, 112);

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
        headStyles: { fillColor: [236, 72, 153], textColor: [255, 255, 255] },
        margin: { left: 20, right: 20 }
      });

      const finalY = doc.lastAutoTable?.finalY + 10 || 200;
      
      doc.setFontSize(12);
      doc.text(`Subtotal: Bs ${totalToUse.toFixed(2)}`, pageWidth - 60, finalY);
      doc.text(`Envío: Gratis`, pageWidth - 60, finalY + 7);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(`TOTAL: Bs ${totalToUse.toFixed(2)}`, pageWidth - 60, finalY + 17);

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
          <p className="text-gray-500 mb-6">Tu pago con tarjeta fue procesado correctamente.</p>

          <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left space-y-1">
            <p className="font-semibold">N° Pedido: <span className="text-pink-500">#{orderData?.idVenta || 'PENDIENTE'}</span></p>
            <p>Total: <span className="font-bold text-pink-500">Bs {cartTotal.toFixed(2)}</span></p>
            <p className="text-sm text-gray-400">Tarjeta: ****{cardData.cardNumber.replace(/\s/g,'').slice(-4)}</p>
            <p className="text-sm text-gray-400">Estado: <span className="text-green-600">Confirmado</span></p>
          </div>

          <div className="flex gap-3">
            <button onClick={() => navigate('/products')} className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 py-3 rounded-xl font-semibold hover:shadow-lg transition-all">
              Seguir Comprando
            </button>
            <button onClick={generateInvoicePDF} disabled={pdfError} className="flex-1 border-2 border-pink-500 text-pink-500 px-4 py-3 rounded-xl font-semibold hover:bg-pink-50 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
              <Download size={18} /> Factura
            </button>
          </div>
          {pdfError && <p className="text-xs text-red-500 mt-3">⚠️ Si el problema persiste, contacta a soporte.</p>}
        </motion.div>
      </div>
    );
  }

  const brand = getCardBrand();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 py-12 px-4">
      <div className="max-w-lg mx-auto">
        <button onClick={() => navigate('/checkout')} className="flex items-center gap-2 text-gray-500 hover:text-pink-500 transition-colors mb-6">
          <ArrowLeft size={20} /> Volver al checkout
        </button>

        <motion.div className="relative h-48 rounded-2xl mb-8 p-6 text-white overflow-hidden shadow-2xl" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)' }}>
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 bg-white" style={{ top: '-32px', right: '-32px' }} />
          <div className="absolute bottom-0 left-0 w-40 h-40 rounded-full opacity-10 bg-white" style={{ bottom: '-20px', left: '-20px' }} />
          <div className="flex justify-between items-start mb-6">
            <Shield size={28} opacity={0.8} />
            <span className="text-lg font-bold tracking-widest opacity-90">{brand || 'BANCO'}</span>
          </div>
          <p className="text-xl tracking-[0.2em] font-mono mb-4">{cardData.cardNumber || '●●●● ●●●● ●●●● ●●●●'}</p>
          <div className="flex justify-between items-end">
            <div><p className="text-xs opacity-60 uppercase">Titular</p><p className="font-semibold uppercase">{cardData.cardName || 'NOMBRE APELLIDO'}</p></div>
            <div className="text-right"><p className="text-xs opacity-60 uppercase">Vence</p><p className="font-semibold">{cardData.expiryMonth || 'MM'}/{cardData.expiryYear || 'AA'}</p></div>
          </div>
        </motion.div>

        <div className="bg-white rounded-2xl shadow-xl p-6 space-y-5">
          <div className="flex items-center gap-2 mb-2"><Lock size={18} className="text-pink-500" /><h2 className="text-xl font-bold text-gray-800">Datos de la Tarjeta</h2></div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Número de Tarjeta</label>
            <div className="relative">
              <input type="text" name="cardNumber" value={cardData.cardNumber} onChange={handleCardChange} placeholder="1234 5678 9012 3456" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 pr-12 focus:border-pink-400 focus:outline-none transition-colors font-mono text-lg" maxLength={19} />
              <CreditCard className="absolute right-3 top-3.5 text-gray-300" size={22} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Nombre del Titular</label>
            <div className="relative">
              <input type="text" name="cardName" value={cardData.cardName} onChange={handleCardChange} placeholder="Como aparece en la tarjeta" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 pr-12 focus:border-pink-400 focus:outline-none transition-colors uppercase" />
              <User className="absolute right-3 top-3.5 text-gray-300" size={20} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium text-gray-600 mb-1">Mes</label><input type="text" name="expiryMonth" value={cardData.expiryMonth} onChange={handleCardChange} placeholder="MM" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-pink-400 focus:outline-none transition-colors text-center font-mono" maxLength={2} /></div>
            <div><label className="block text-sm font-medium text-gray-600 mb-1">Año</label><input type="text" name="expiryYear" value={cardData.expiryYear} onChange={handleCardChange} placeholder="AA" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-pink-400 focus:outline-none transition-colors text-center font-mono" maxLength={2} /></div>
            <div><label className="block text-sm font-medium text-gray-600 mb-1">CVV</label><input type="password" name="cvv" value={cardData.cvv} onChange={handleCardChange} placeholder="•••" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-pink-400 focus:outline-none transition-colors text-center font-mono" maxLength={4} /></div>
          </div>

          <div className="bg-pink-50 rounded-xl p-4 border border-pink-100">
            <div className="flex justify-between items-center">
              <div><p className="text-sm text-gray-500 mb-1">Total a pagar</p><p className="text-2xl font-bold text-pink-500">Bs {cartTotal.toFixed(2)}</p><p className="text-xs text-gray-400 mt-1">{cartItems.length} producto(s) · Envío gratis</p></div>
              <div className="text-right"><p className="text-xs text-gray-400">Envío: Cochabamba</p><p className="text-xs text-gray-400">Entrega: 24-48h</p></div>
            </div>
          </div>

          <button onClick={handleSubmit} disabled={loading} className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-3">
            {loading ? <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" /> Procesando pago...</> : <><Lock size={20} /> Pagar Bs {cartTotal.toFixed(2)}</>}
          </button>

          <p className="text-center text-xs text-gray-400 flex items-center justify-center gap-1"><Shield size={12} /> Pago 100% seguro y encriptado SSL</p>
        </div>
      </div>
    </div>
  );
};

export default CardPayment;