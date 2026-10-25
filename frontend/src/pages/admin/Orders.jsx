import { useCallback, useEffect, useState } from 'react';
import api from '../../api/axios';
import { formatoQ } from '../../components/ProductCard';
import { colorEstado, fecha } from '../cliente/MyOrders';

const ESTADOS = ['pendiente', 'pagado', 'enviado', 'entregado', 'cancelado'];

const TRANSICIONES = {
  pendiente: ['pagado', 'enviado', 'cancelado'],
  pagado: ['enviado', 'cancelado'],
  enviado: ['entregado'],
  entregado: [],
  cancelado: [],
};

const POR_PAGINA = 10;

function Detalle({ id, onCerrar, onCambio }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const { data } = await api.get(`/admin/orders/${id}`);
      setOrder(data.order);
    } catch {
      setError('No se pudo cargar el pedido.');
    }
  }, [id]);

  useEffect(() => { cargar(); }, [cargar]);

  const cambiarEstado = async (estado) => {
    if (estado === 'cancelado' &&
        !window.confirm('¿Cancelar este pedido? El stock de los productos se devolverá al inventario.')) {
      return;
    }
    setError('');
    setOcupado(true);
    try {
      await api.patch(`/admin/orders/${id}/status`, { estado });
      await cargar();
      onCambio();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cambiar el estado');
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-xl rounded-t-2xl sm:rounded-2xl p-5 space-y-3 max-h-[95vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Pedido #{id}</h2>
          <button onClick={onCerrar} aria-label="Cerrar" className="min-h-[44px] min-w-[44px] text-xl">✕</button>
        </div>

        {error && <p className="bg-red-100 text-red-700 p-2 rounded text-sm" role="alert">{error}</p>}
        {!order && !error && <p className="text-gray-500">Cargando...</p>}

        {order && (
          <>
            <div className="text-sm space-y-1">
              <p>
                <strong>Estado:</strong>{' '}
                <span className={`px-2 py-1 rounded capitalize ${colorEstado[order.estado]}`}>{order.estado}</span>
              </p>
              <p><strong>Cliente:</strong> {order.cliente} ({order.email})</p>
              <p><strong>Fecha:</strong> {fecha(order.created_at)}</p>
              <p><strong>Dirección:</strong> {order.direccion}</p>
              <p>
                <strong>Pago:</strong>{' '}
                {order.metodo_pago === 'tarjeta'
                  ? `Tarjeta terminada en ${order.tarjeta_ultimos4}`
                  : 'Contra entrega'}
              </p>
            </div>

            <ul className="border rounded-lg divide-y text-sm">
              {order.items.map((i) => (
                <li key={i.product_id} className="p-2 flex justify-between gap-2">
                  <span>{i.cantidad} × {i.nombre}</span>
                  <span>{formatoQ(i.subtotal)}</span>
                </li>
              ))}
              <li className="p-2 flex justify-between font-bold">
                <span>Total</span>
                <span>{formatoQ(order.total)}</span>
              </li>
            </ul>

            {TRANSICIONES[order.estado].length > 0 ? (
              <div className="space-y-2">
                <p className="text-sm font-medium">Cambiar estado a:</p>
                <div className="flex flex-wrap gap-2">
                  {TRANSICIONES[order.estado].map((e) => (
                    <button
                      key={e}
                      disabled={ocupado}
                      onClick={() => cambiarEstado(e)}
                      className={`min-h-[44px] px-4 rounded-lg capitalize disabled:opacity-50 ${
                        e === 'cancelado' ? 'border border-red-600 text-red-600' : 'bg-blue-600 text-white'
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">Este pedido ya no admite cambios de estado.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ totalPages: 1 });
  const [page, setPage] = useState(1);
  const [estado, setEstado] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [seleccionado, setSeleccionado] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const { data } = await api.get('/admin/orders', {
        params: { page, limit: POR_PAGINA, ...(estado && { estado }) },
      });
      setOrders(data.orders);
      setPagination(data.pagination);
    } catch {
      setError('No se pudieron cargar los pedidos.');
    } finally {
      setCargando(false);
    }
  }, [page, estado]);

  useEffect(() => { cargar(); }, [cargar]);

  const badge = (o) => (
    <span className={`text-xs px-2 py-1 rounded capitalize ${colorEstado[o.estado]}`}>{o.estado}</span>
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Pedidos</h1>
        <select
          value={estado}
          onChange={(e) => { setPage(1); setEstado(e.target.value); }}
          aria-label="Filtrar por estado"
          className="border rounded-lg px-3 min-h-[44px] capitalize"
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>

      {error && <p className="bg-red-100 text-red-700 p-3 rounded-lg">{error}</p>}

      {cargando ? (
        <p className="text-gray-500">Cargando...</p>
      ) : orders.length === 0 ? (
        <p className="text-gray-500">No hay pedidos.</p>
      ) : (
        <>
          {/* Tabla (PC) */}
          <div className="hidden md:block bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">Cliente</th>
                  <th className="p-3">Fecha</th>
                  <th className="p-3">Total</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3 text-right">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="p-3">{o.id}</td>
                    <td className="p-3">
                      <p className="font-medium">{o.cliente}</p>
                      <p className="text-gray-500">{o.email}</p>
                    </td>
                    <td className="p-3">{fecha(o.created_at)}</td>
                    <td className="p-3">{formatoQ(o.total)}</td>
                    <td className="p-3">{badge(o)}</td>
                    <td className="p-3 text-right">
                      <button onClick={() => setSeleccionado(o.id)} className="min-h-[44px] px-3 text-blue-600">
                        Ver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tarjetas (móvil) */}
          <ul className="md:hidden space-y-3">
            {orders.map((o) => (
              <li key={o.id}>
                <button
                  onClick={() => setSeleccionado(o.id)}
                  className="w-full text-left bg-white rounded-xl shadow p-3 space-y-1 min-h-[44px]"
                >
                  <div className="flex justify-between items-center">
                    <p className="font-semibold">Pedido #{o.id}</p>
                    {badge(o)}
                  </div>
                  <p className="text-sm">{o.cliente}</p>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>{fecha(o.created_at)}</span>
                    <strong>{formatoQ(o.total)}</strong>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button onClick={() => setPage(page - 1)} disabled={page <= 1}
            className="min-h-[44px] px-4 rounded-lg bg-white border disabled:opacity-40">
            ← Anterior
          </button>
          <span className="text-sm">Página {page} de {pagination.totalPages}</span>
          <button onClick={() => setPage(page + 1)} disabled={page >= pagination.totalPages}
            className="min-h-[44px] px-4 rounded-lg bg-white border disabled:opacity-40">
            Siguiente →
          </button>
        </div>
      )}

      {seleccionado && (
        <Detalle id={seleccionado} onCerrar={() => setSeleccionado(null)} onCambio={cargar} />
      )}
    </section>
  );
}