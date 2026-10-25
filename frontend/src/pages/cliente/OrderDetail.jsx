import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import api from '../../api/axios';
import { formatoQ } from '../../components/ProductCard';
import { colorEstado, fecha } from './MyOrders';

export default function OrderDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/orders/mine/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch((err) =>
        setError(err.response?.status === 404 ? 'Pedido no encontrado.' : 'No se pudo cargar el pedido.')
      );
  }, [id]);

  if (error) {
    return (
      <p className="bg-red-100 text-red-700 p-3 rounded-lg">
        {error} <Link to="/mis-pedidos" className="underline">Volver</Link>
      </p>
    );
  }
  if (!order) return <p className="text-gray-500">Cargando...</p>;

  return (
    <section className="space-y-4">
      {state?.nuevo && (
        <p className="bg-green-100 text-green-800 p-3 rounded-lg" role="status">
          ¡Compra realizada con éxito! Gracias por tu pedido.
        </p>
      )}

      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Pedido #{order.id}</h1>
        <span className={`text-sm px-3 py-1 rounded capitalize ${colorEstado[order.estado]}`}>
          {order.estado}
        </span>
      </div>

      <div className="bg-white rounded-xl shadow p-4 space-y-1 text-sm">
        <p><strong>Fecha:</strong> {fecha(order.created_at)}</p>
        <p><strong>Dirección:</strong> {order.direccion}</p>
        <p>
          <strong>Pago:</strong>{' '}
          {order.metodo_pago === 'tarjeta'
            ? `Tarjeta terminada en ${order.tarjeta_ultimos4}`
            : 'Contra entrega'}
        </p>
      </div>

      <ul className="bg-white rounded-xl shadow divide-y">
        {order.items.map((i) => (
          <li key={i.product_id} className="p-3 flex gap-3 items-center">
            <div className="w-16 h-16 shrink-0 bg-gray-200 rounded-lg overflow-hidden">
              {i.imagen_url && <img src={i.imagen_url} alt={i.nombre} className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium">{i.nombre}</p>
              <p className="text-sm text-gray-500">{i.cantidad} × {formatoQ(i.precio_unitario)}</p>
            </div>
            <p className="font-semibold">{formatoQ(i.subtotal)}</p>
          </li>
        ))}
        <li className="p-3 flex justify-between text-lg">
          <span>Total</span>
          <strong>{formatoQ(order.total)}</strong>
        </li>
      </ul>

      <Link to="/mis-pedidos" className="inline-block text-blue-600 min-h-[44px] leading-[44px]">
        ← Mis pedidos
      </Link>
    </section>
  );
}