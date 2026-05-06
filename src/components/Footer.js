import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaFacebook, 
  FaTwitter, 
  FaInstagram, 
  FaYoutube,
  FaTruck,
  FaCreditCard,
  FaShoppingBag,
  FaHeart
} from 'react-icons/fa';
import { 
  MdEmail, 
  MdPhone, 
  MdLocationOn 
} from 'react-icons/md';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-b from-gray-900 to-gray-800 text-white mt-auto">
      {/* Newsletter Section */}
      <div className="border-b border-gray-700">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-3xl mx-auto text-center">
            <h3 className="text-2xl font-bold mb-2">¡Suscríbete a nuestro newsletter!</h3>
            <p className="text-gray-300 mb-6">Recibe ofertas exclusivas y novedades directamente en tu correo</p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Tu correo electrónico"
                className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button className="bg-gradient-to-r from-primary to-secondary px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all">
                Suscribirme
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-3xl">🎀</span>
              <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Ecommerce Belleza
              </span>
            </div>
            <p className="text-gray-300 mb-4">
              Tu tienda de belleza online favorita. Productos de alta calidad para realzar tu belleza natural.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-primary transition-colors">
                <FaFacebook size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary transition-colors">
                <FaTwitter size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary transition-colors">
                <FaInstagram size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary transition-colors">
                <FaYoutube size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-4">Enlaces Rápidos</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-300 hover:text-primary transition-colors">Inicio</Link>
              </li>
              <li>
                <Link to="/products" className="text-gray-300 hover:text-primary transition-colors">Productos</Link>
              </li>
              <li>
                <Link to="/cart" className="text-gray-300 hover:text-primary transition-colors">Carrito</Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-gray-300 hover:text-primary transition-colors">Mi Cuenta</Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-lg font-bold mb-4">Servicio al Cliente</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-gray-300 hover:text-primary transition-colors">Preguntas Frecuentes</a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-primary transition-colors">Términos y Condiciones</a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-primary transition-colors">Política de Privacidad</a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-primary transition-colors">Política de Envíos</a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-primary transition-colors">Devoluciones y Garantías</a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-bold mb-4">Contacto</h4>
            <ul className="space-y-3">
              <li className="flex items-start space-x-3">
                <MdLocationOn size={20} className="text-primary mt-1 flex-shrink-0" />
                <span className="text-gray-300">Av. Primavera 1234,<br />Lima - Perú</span>
              </li>
              <li className="flex items-center space-x-3">
                <MdPhone size={20} className="text-primary flex-shrink-0" />
                <span className="text-gray-300">+51 987 654 321</span>
              </li>
              <li className="flex items-center space-x-3">
                <MdEmail size={20} className="text-primary flex-shrink-0" />
                <span className="text-gray-300">info@ecommercebelleza.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="border-t border-gray-700 mt-8 pt-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                <FaTruck className="text-primary" size={24} />
              </div>
              <div>
                <p className="font-semibold">Envío Gratis</p>
                <p className="text-xs text-gray-400">En compras mayores a S/ 150</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                <FaCreditCard className="text-primary" size={24} />
              </div>
              <div>
                <p className="font-semibold">Pago Seguro</p>
                <p className="text-xs text-gray-400">Múltiples métodos de pago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                <FaShoppingBag className="text-primary" size={24} />
              </div>
              <div>
                <p className="font-semibold">Productos Originales</p>
                <p className="text-xs text-gray-400">100% garantizados</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                <FaHeart className="text-primary" size={24} />
              </div>
              <div>
                <p className="font-semibold">Atención Personalizada</p>
                <p className="text-xs text-gray-400">Soporte 24/7</p>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 mt-8 pt-8 text-center">
          <p className="text-gray-400 text-sm">
            © {currentYear} Ecommerce Belleza. Todos los derechos reservados.
          </p>
          <p className="text-gray-500 text-xs mt-2">
            Hecho con ❤️ para realzar tu belleza
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;