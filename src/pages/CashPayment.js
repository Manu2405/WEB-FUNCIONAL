import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, CheckCircle, Download, User, Phone, MapPin, FileText, Banknote } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const API_URL = 'http://localhost:5000/api';

const CashPayment = () => {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [pdfError, setPdfError] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);

  const [formData, setFormData] = useState({
    nombre: user?.nombre || '',
    telefono: '',
    direccion: '',
    referencia: '',
    nit: '',
    razonSocial: user?.nombre || '',
    notas: '',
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
      if (savedShipping) {
        const shipping = JSON.parse(savedShipping);
        setFormData(prev => ({
          ...prev,
          telefono: shipping.telefono || '',
          direccion: shipping.direccion || '',
          notas: shipping.notas || ''
        }));
      }
    }
  }, [cart]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (!formData.nombre.trim()) { toast.error('Ingresa tu nombre'); return false; }
    if (!formData.telefono.trim()) { toast.error('Ingresa tu teléfono'); return false; }
    if (!formData.direccion.trim()) { toast.error('Ingresa la dirección de entrega'); return false; }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const ventaData = {
        idMetodoPago: 5,
        tipoEntrega: 'Envio',
        envio: {
          direccion: formData.direccion,
          ciudad: 'Cochabamba',
          referencia: formData.referencia || formData.notas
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
        toast.success('¡Pedido registrado! Te contactaremos para coordinar la entrega.');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.message || 'Error al registrar el pedido');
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

      if (!itemsToUse || itemsToUse.length === 0) {
        toast.error('No hay productos para mostrar en la factura');
        return;
      }

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();

      doc.setFillColor(20, 184, 166);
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
      doc.text(`NIT / CI: ${formData.nit || 'CF'}`, 20, 84);
      doc.text(`Razón Social: ${formData.razonSocial || formData.nombre}`, 20, 91);
      doc.text(`Teléfono: ${formData.telefono}`, 20, 98);
      doc.text(`Dirección: ${formData.direccion}`, 20, 105);
      doc.text(`Referencia: ${formData.referencia || '-'}`, 20, 112);
      doc.text(`Método de Pago: Efectivo (Contraentrega)`, 20, 119);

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
        startY: 128,
        theme: 'striped',
        headStyles: { fillColor: [20, 184, 166], textColor: [255, 255, 255] },
        margin: { left: 20, right: 20 }
      });

      const finalY = doc.lastAutoTable?.finalY + 10 || 200;
      doc.setFontSize(12);
      doc.text(`Subtotal: Bs ${totalToUse.toFixed(2)}`, pageWidth - 60, finalY);
      doc.text(`Envío: Gratis`, pageWidth - 60, finalY + 7);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(`TOTAL A PAGAR: Bs ${totalToUse.toFixed(2)}`, pageWidth - 75, finalY + 17);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(128, 128, 128);
      doc.text('Pago contraentrega — Ten el efectivo listo al recibir.', pageWidth / 2, 278, { align: 'center' });
      doc.text('Gracias por tu compra — ¡Te esperamos pronto!', pageWidth / 2, 285, { align: 'center' });

      doc.save(`factura_efectivo_${orderData?.idVenta || Date.now()}.pdf`);
      toast.success('Factura descargada');
    } catch (error) {
      console.error('Error generando PDF:', error);
      setPdfError(true);
      toast.error('Error al generar la factura. Intenta de nuevo.');
    }
  };

  if (step === 2) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 to-green-50 flex items-center justify-center py-12 px-4">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md w-full">
          <div className="w-24 h-24 bg-teal-500 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle className="text-white" size={48} /></div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">¡Pedido Registrado!</h2>
          <p className="text-gray-500 mb-2">Te contactaremos para coordinar la entrega.</p>
          <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 mb-4 text-sm text-teal-700"><p>💵 Ten listo <strong>Bs {cartTotal.toFixed(2)}</strong> en efectivo al recibir tu pedido.</p></div>
          <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left space-y-1">
            <p className="font-semibold">Pedido: <span className="text-teal-500">#{orderData?.idVenta || 'PENDIENTE'}</span></p>
            <p>Total: <span className="font-bold text-teal-500">Bs {cartTotal.toFixed(2)}</span></p>
            <p className="text-sm text-gray-400">Entrega en: {formData.direccion}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate('/products')} className="flex-1 bg-gradient-to-r from-teal-500 to-green-500 text-white px-4 py-3 rounded-xl font-semibold hover:shadow-lg transition-all">Seguir Comprando</button>
            <button onClick={generateInvoicePDF} disabled={pdfError} className="flex-1 border-2 border-teal-500 text-teal-500 px-4 py-3 rounded-xl font-semibold hover:bg-teal-50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"><Download size={18} /> Factura</button>
          </div>
          {pdfError && <p className="text-xs text-red-500 mt-3">⚠️ Si el problema persiste, contacta a soporte.</p>}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-emerald-50 py-12 px-4">
      <div className="max-w-lg mx-auto">
        <button onClick={() => navigate('/checkout')} className="flex items-center gap-2 text-gray-500 hover:text-teal-500 transition-colors mb-6"><ArrowLeft size={20} /> Volver al checkout</button>

        <motion.div className="bg-gradient-to-r from-teal-500 to-green-500 rounded-2xl p-6 text-white text-center mb-6 shadow-lg">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3"><Banknote size={36} /></div>
          <h2 className="text-2xl font-bold">Pago Contraentrega</h2>
          <p className="text-white/80 mt-1 text-sm">Paga en efectivo al recibir tu pedido</p>
          <div className="mt-3 bg-white/20 rounded-xl px-4 py-2 inline-block"><span className="text-xl font-bold">Bs {cartTotal.toFixed(2)}</span></div>
        </motion.div>

        <motion.div className="bg-white rounded-2xl shadow-xl p-6 space-y-5">
          <h3 className="font-bold text-gray-700 text-lg">Tus Datos</h3>

          <div><label className="block text-sm font-medium text-gray-600 mb-1">Nombre Completo *</label><div className="relative"><input name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Juan Pérez" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 pr-12 focus:border-teal-400 focus:outline-none transition-colors" /><User className="absolute right-3 top-3.5 text-gray-300" size={20} /></div></div>
          <div><label className="block text-sm font-medium text-gray-600 mb-1">Teléfono de Contacto *</label><div className="relative"><input name="telefono" value={formData.telefono} onChange={handleChange} placeholder="76543210" type="tel" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 pr-12 focus:border-teal-400 focus:outline-none transition-colors" /><Phone className="absolute right-3 top-3.5 text-gray-300" size={20} /></div></div>
          <div><label className="block text-sm font-medium text-gray-600 mb-1">Dirección de Entrega *</label><div className="relative"><input name="direccion" value={formData.direccion} onChange={handleChange} placeholder="Calle, número, zona" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 pr-12 focus:border-teal-400 focus:outline-none transition-colors" /><MapPin className="absolute right-3 top-3.5 text-gray-300" size={20} /></div></div>
          <div><label className="block text-sm font-medium text-gray-600 mb-1">Referencia del lugar</label><input name="referencia" value={formData.referencia} onChange={handleChange} placeholder="Ej: Frente al parque, casa azul..." className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-teal-400 focus:outline-none transition-colors" /></div>

          <div className="border-t pt-4"><h3 className="font-bold text-gray-700 text-lg mb-3 flex items-center gap-2"><FileText size={18} className="text-teal-500" /> Datos de Facturación</h3>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-600 mb-1">NIT / CI (para factura)</label><input name="nit" value={formData.nit} onChange={handleChange} placeholder="Ej: 12345678 (dejar vacío para CF)" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-teal-400 focus:outline-none transition-colors" /></div>
              <div><label className="block text-sm font-medium text-gray-600 mb-1">Razón Social</label><input name="razonSocial" value={formData.razonSocial} onChange={handleChange} placeholder="Nombre o empresa para la factura" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-teal-400 focus:outline-none transition-colors" /></div>
            </div>
          </div>

          <div><label className="block text-sm font-medium text-gray-600 mb-1">Notas adicionales</label><textarea name="notas" value={formData.notas} onChange={handleChange} rows={2} placeholder="Instrucciones especiales para la entrega" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-teal-400 focus:outline-none transition-colors resize-none" /></div>

          <div className="bg-teal-50 rounded-xl p-4 border border-teal-100">
            <div className="flex justify-between items-center mb-2"><span className="text-gray-500 text-sm">{cartItems.length} producto(s)</span><span className="text-gray-600">Bs {cartTotal.toFixed(2)}</span></div>
            <div className="flex justify-between items-center mb-2"><span className="text-gray-500 text-sm">Envío</span><span className="text-green-600 text-sm font-medium">Gratis</span></div>
            <div className="border-t border-teal-200 pt-2 flex justify-between"><span className="font-bold">Total a pagar en efectivo</span><span className="font-bold text-teal-600 text-lg">Bs {cartTotal.toFixed(2)}</span></div>
          </div>

          <button onClick={handleSubmit} disabled={loading} className="w-full bg-gradient-to-r from-teal-500 to-green-500 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-3">
            {loading ? <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" /> Registrando pedido...</> : <><Banknote size={22} /> Confirmar Pedido</>}
          </button>

          <p className="text-center text-xs text-gray-400">Ten el dinero en efectivo listo al momento de recibir tu pedido</p>
        </motion.div>
      </div>
    </div>
  );
};

export default CashPayment;