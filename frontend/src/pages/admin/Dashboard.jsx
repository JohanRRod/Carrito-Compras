import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { formatoQ } from '../../components/ProductCard';
import { colorEstado } from '../cliente/MyOrders';

function Tarjeta({ titulo, valor, color = 'text-gray-900' }) {
  return (
    <div className="bg-white rounded-xl shadow p-4">
      <p className="text-sm text-gray-500">{titulo}</p>
      <p className={`text-2xl font-bold ${color}`}>{valor}</p>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch(() => setError('No se pudieron cargar las estadísticas.'));
  }, []);

  if (error) return <p className="bg-red-100 text-red-700 p-3 rounded-lg">{error}</p>;
  if (!stats) return <p className="text-gray-500">Cargando...</p>;

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Tarjeta titulo="Ventas totales" valor={formatoQ(stats.totalVentas)} color="text-green-600" />
        <Tarjeta titulo="Clientes" valor={stats.clientes} />
        <Tarjeta titulo="Productos agotados" valor={stats.agotados} color="text-red-600" />
        <Tarjeta titulo="Stock bajo (≤ 5)" valor={stats.stockBajo} color="text-yellow-600" />
      </div>

      <div className="bg-white rounded-xl shadow p-4 space-y-3">
        <h2 className="font-semibold">Pedidos por estado</h2>
        {stats.pedidosPorEstado.length === 0 ? (
          <p className="text-gray-500 text-sm">Aún no hay pedidos.</p>
        ) : (
          <ul className="flex flex-wrap gap-3">
            {stats.pedidosPorEstado.map((p) => (
              <li key={p.estado} className={`px-3 py-2 rounded-lg capitalize ${colorEstado[p.estado]}`}>
                {p.estado}: <strong>{p.cantidad}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}