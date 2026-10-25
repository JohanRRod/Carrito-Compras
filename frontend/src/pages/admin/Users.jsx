import { useCallback, useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { fecha } from '../cliente/MyOrders';

const POR_PAGINA = 10;

export default function Users() {
  const { user: yo } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ totalPages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [rol, setRol] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const { data } = await api.get('/admin/users', {
        params: { page, limit: POR_PAGINA, ...(search && { search }), ...(rol && { rol }) },
      });
      setUsers(data.users);
      setPagination(data.pagination);
    } catch {
      setError('No se pudieron cargar los usuarios.');
    } finally {
      setCargando(false);
    }
  }, [page, search, rol]);

  useEffect(() => { cargar(); }, [cargar]);

  const buscar = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(busqueda.trim());
  };

  const alternar = async (u) => {
    const accion = u.activo ? 'desactivar' : 'activar';
    if (!window.confirm(`¿Seguro que quieres ${accion} a ${u.nombre}?`)) return;
    try {
      await api.patch(`/admin/users/${u.id}/status`, { activo: !u.activo });
      await cargar();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cambiar el estado');
    }
  };

  const estadoBadge = (u) => (
    <span className={`text-xs px-2 py-1 rounded ${u.activo ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>
      {u.activo ? 'Activo' : 'Inactivo'}
    </span>
  );

  const boton = (u) =>
    u.id === yo.id ? (
      <span className="text-xs text-gray-400">Tu cuenta</span>
    ) : (
      <button onClick={() => alternar(u)} className="min-h-[44px] px-3 text-red-600">
        {u.activo ? 'Desactivar' : 'Activar'}
      </button>
    );

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Usuarios</h1>

      <div className="flex flex-wrap gap-3">
        <form onSubmit={buscar} className="flex flex-1 min-w-[220px] max-w-md">
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o correo..."
            className="w-full border rounded-l-lg px-3 py-3"
          />
          <button className="bg-gray-800 text-white px-4 rounded-r-lg">Buscar</button>
        </form>
        <select
          value={rol}
          onChange={(e) => { setPage(1); setRol(e.target.value); }}
          aria-label="Filtrar por rol"
          className="border rounded-lg px-3 min-h-[44px]"
        >
          <option value="">Todos los roles</option>
          <option value="cliente">Clientes</option>
          <option value="admin">Administradores</option>
        </select>
      </div>

      {error && <p className="bg-red-100 text-red-700 p-3 rounded-lg">{error}</p>}

      {cargando ? (
        <p className="text-gray-500">Cargando...</p>
      ) : users.length === 0 ? (
        <p className="text-gray-500">No se encontraron usuarios.</p>
      ) : (
        <>
          {/* Tabla (PC) */}
          <div className="hidden md:block bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="p-3">Nombre</th>
                  <th className="p-3">Correo</th>
                  <th className="p-3">Rol</th>
                  <th className="p-3">Registro</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="p-3 font-medium">{u.nombre}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3 capitalize">{u.rol}</td>
                    <td className="p-3">{fecha(u.created_at)}</td>
                    <td className="p-3">{estadoBadge(u)}</td>
                    <td className="p-3 text-right">{boton(u)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tarjetas (móvil) */}
          <ul className="md:hidden space-y-3">
            {users.map((u) => (
              <li key={u.id} className="bg-white rounded-xl shadow p-3 space-y-1">
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold">{u.nombre}</p>
                    <p className="text-sm text-gray-600 break-all">{u.email}</p>
                  </div>
                  {estadoBadge(u)}
                </div>
                <p className="text-sm text-gray-500 capitalize">{u.rol} · {fecha(u.created_at)}</p>
                <div>{boton(u)}</div>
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
    </section>
  );
}