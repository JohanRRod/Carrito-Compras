import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { formatoQ } from '../../components/ProductCard';

export const colorEstado = {
  pendiente: 'bg-yellow-100 text-yellow-800',
  pagado: 'bg-blue-100 text-blue-800',
  enviado: 'bg-purple-100 text-purple-800',
  entregado: 'bg-green-100 text-green-800',
  cancelado: 'bg-red-100 text-red-800',
};

export const fecha = (f) =>
  new Date(f).toLocaleString('es-GT', { dateStyle: 'medium', timeStyle: 'short' });

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/orders/mine')
      .then(({ data }) => setOrders(data.orders))
      .catch(() => setError('No se pudieron cargar tus pedidos.'))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <p className="text-gray-500">Cargando pedidos...</p>;

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Mis pedidos</h1>
      {error && <p className="bg-red-100 text-red-700 p-3 rounded-lg">{error}</p>}

      {orders.length === 0 && !error ? (
        <p className="text-gray-500">
          Aún no tienes pedidos. <Link to="/" className="text-blue-600">Ir a la tienda</Link>
        </p>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                to={`/mis-pedidos/${o.id}`}
                className="bg-white rounded-xl shadow p-4 flex items-center justify-between gap-3 min-h-[44px]"
              >
                <div>
                  <p className="font-semibold">Pedido #{o.id}</p>
                  <p className="text-sm text-gray-500">{fecha(o.created_at)}</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="font-bold">{formatoQ(o.total)}</p>
                  <span className={`text-xs px-2 py-1 rounded capitalize ${colorEstado[o.estado]}`}>
                    {o.estado}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}