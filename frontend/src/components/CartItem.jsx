import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { formatoQ } from './ProductCard';

export default function CartItem({ item }) {
  const { cambiarCantidad, quitar } = useCart();
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const ejecutar = async (accion) => {
    setError('');
    setOcupado(true);
    try {
      await accion();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo actualizar');
    } finally {
      setOcupado(false);
    }
  };

  const noDisponible = !item.activo;
  const excedeStock = item.activo && item.cantidad > item.stock;

  return (
    <li className="bg-white rounded-xl shadow p-3 flex gap-3">
      <div className="w-24 h-24 shrink-0 bg-gray-200 rounded-lg overflow-hidden">
        {item.imagen_url && (
          <img src={item.imagen_url} alt={item.nombre} className="w-full h-full object-cover" />
        )}
      </div>

      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex justify-between gap-2">
          <h2 className="font-semibold leading-tight">{item.nombre}</h2>
          <p className="font-bold whitespace-nowrap">{formatoQ(item.subtotal)}</p>
        </div>
        <p className="text-sm text-gray-500">{formatoQ(item.precio)} c/u</p>

        {noDisponible && (
          <p className="text-sm text-red-600">Este producto ya no está disponible. Quítalo para continuar.</p>
        )}
        {excedeStock && (
          <p className="text-sm text-red-600">Solo quedan {item.stock} unidades. Ajusta la cantidad.</p>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center border rounded-lg">
            <button
              onClick={() => ejecutar(() => cambiarCantidad(item.id, item.cantidad - 1))}
              disabled={ocupado || item.cantidad <= 1}
              aria-label="Disminuir cantidad"
              className="w-11 h-11 text-xl disabled:opacity-40"
            >
              −
            </button>
            <span className="w-10 text-center" aria-live="polite">{item.cantidad}</span>
            <button
              onClick={() => ejecutar(() => cambiarCantidad(item.id, item.cantidad + 1))}
              disabled={ocupado || item.cantidad >= item.stock || !item.activo}
              aria-label="Aumentar cantidad"
              className="w-11 h-11 text-xl disabled:opacity-40"
            >
              +
            </button>
          </div>

          <button
            onClick={() => ejecutar(() => quitar(item.id))}
            disabled={ocupado}
            className="min-h-[44px] px-3 text-red-600 text-sm"
          >
            Quitar
          </button>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </li>
  );
}