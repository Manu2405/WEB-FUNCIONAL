import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();
const API_URL = 'http://localhost:5000/api';

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [], total: 0, totalItems: 0 });
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, user } = useAuth();

  const fetchCart = async () => {
    if (!isAuthenticated) return;
    
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/Carrito`);
      const cartData = response.data;
      setCart(cartData);
      
      // Guardar en sessionStorage para recuperar en caso de necesidad (ej: PDF)
      if (cartData.items && cartData.items.length > 0) {
        sessionStorage.setItem('lastCartItems', JSON.stringify(cartData.items));
        sessionStorage.setItem('lastCartTotal', cartData.total);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      setCart({ items: [], total: 0, totalItems: 0 });
    }
  }, [isAuthenticated]);

  const addToCart = async (productId, cantidad = 1) => {
    if (!isAuthenticated) {
      toast.error('Inicia sesión para agregar productos al carrito');
      return false;
    }

    try {
      await axios.post(`${API_URL}/Carrito/add`, { idProducto: productId, cantidad });
      toast.success('Producto agregado al carrito');
      await fetchCart();
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al agregar al carrito');
      return false;
    }
  };

  const updateQuantity = async (detalleId, cantidad) => {
    try {
      await axios.put(`${API_URL}/Carrito/update`, { idDetalle: detalleId, cantidad });
      await fetchCart();
      return true;
    } catch (error) {
      toast.error('Error al actualizar cantidad');
      return false;
    }
  };

  const removeItem = async (detalleId) => {
    try {
      await axios.delete(`${API_URL}/Carrito/remove/${detalleId}`);
      toast.success('Producto eliminado del carrito');
      await fetchCart();
      return true;
    } catch (error) {
      toast.error('Error al eliminar producto');
      return false;
    }
  };

  const clearCart = async () => {
    try {
      await axios.delete(`${API_URL}/Carrito/clear`);
      toast.success('Carrito vaciado');
      await fetchCart();
      // Limpiar sessionStorage
      sessionStorage.removeItem('lastCartItems');
      sessionStorage.removeItem('lastCartTotal');
      return true;
    } catch (error) {
      toast.error('Error al vaciar carrito');
      return false;
    }
  };

  // Función para obtener los items del carrito (útil para PDF)
  const getCartItemsForPdf = () => {
    if (cart.items && cart.items.length > 0) {
      return cart.items;
    }
    // Intentar recuperar de sessionStorage
    const savedItems = sessionStorage.getItem('lastCartItems');
    if (savedItems) {
      return JSON.parse(savedItems);
    }
    return [];
  };

  const getCartTotalForPdf = () => {
    if (cart.total > 0) {
      return cart.total;
    }
    const savedTotal = sessionStorage.getItem('lastCartTotal');
    if (savedTotal) {
      return parseFloat(savedTotal);
    }
    return 0;
  };

  return (
    <CartContext.Provider value={{
      cart,
      loading,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
      refreshCart: fetchCart,
      getCartItemsForPdf,
      getCartTotalForPdf,
    }}>
      {children}
    </CartContext.Provider>
  );
};