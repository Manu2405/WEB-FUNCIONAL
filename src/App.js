import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import CardPayment from './pages/CardPayment';
import QRPayment from './pages/QRPayment';
import CashPayment from './pages/CashPayment';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import VendedorPanel from './pages/VendedorPanel';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ResetPassword from './pages/ResetPassword';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<Products />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />

                {/* Checkout flow */}
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/checkout/card" element={<CardPayment />} />
                <Route path="/checkout/qr" element={<QRPayment />} />
                <Route path="/checkout/cash" element={<CashPayment />} />

                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/admin/*" element={<AdminPanel />} />
                <Route path="/vendedor" element={<VendedorPanel />} />
                <Route path="/reset-password" element={<ResetPassword />} />
              </Routes>
            </main>
            <Footer />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: { primary: '#4ecdc4', secondary: '#fff' },
                },
                error: {
                  duration: 4000,
                  iconTheme: { primary: '#ff6b6b', secondary: '#fff' },
                },
              }}
            />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;