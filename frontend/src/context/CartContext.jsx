import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  const aplicar = (data) => {
    setItems(data.items);
    setTotal(data.total);
  };

  const cargar = useCallback(async () => {
    try {
      const { data } = await api.get('/cart');
      aplicar(data);
    } catch {
      setItems([]);
      setTotal(0);
    }
  }, []);

  // Carga el carrito al iniciar sesión y lo limpia al cerrarla
  useEffect(() => {
    if (user) cargar();
    else {
      setItems([]);
      setTotal(0);
    }
  }, [user, cargar]);

  const agregar = async (productId, cantidad = 1) => {
    const { data } = await api.post('/cart', { product_id: productId, cantidad });
    aplicar(data);
  };

  const cambiarCantidad = async (lineId, cantidad) => {
    const { data } = await api.put(`/cart/${lineId}`, { cantidad });
    aplicar(data);
  };

  const quitar = async (lineId) => {
    const { data } = await api.delete(`/cart/${lineId}`);
    aplicar(data);
  };

  const vaciar = async () => {
    await api.delete('/cart');
    setItems([]);
    setTotal(0);
  };

  const cantidadTotal = items.reduce((sum, i) => sum + i.cantidad, 0);

  return (
    <CartContext.Provider
      value={{ items, total, cantidadTotal, cargar, agregar, cambiarCantidad, quitar, vaciar }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);