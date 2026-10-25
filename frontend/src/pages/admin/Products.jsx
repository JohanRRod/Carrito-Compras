import { useCallback, useEffect, useState } from 'react';
import api from '../../api/axios';
import { formatoQ } from '../../components/ProductCard';

const vacio = { nombre: '', descripcion: '', precio: '', stock: '', imagen_url: '', activo: true };
const POR_PAGINA = 10;

export default function Products() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [editando, setEditando] = useState(null); // null = cerrado, objeto = formulario
  const [form, setForm] = useState(vacio);
  const [errores, setErrores] = useState([]);
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const { data } = await api.get('/admin/products', {
        params: { search, page, limit: POR_PAGINA },
      });
      setProducts(data.products);
      setPagination(data.pagination);
    } catch {
      setError('No se pudieron cargar los productos.');
    } finally {
      setCargando(false);
    }
  }, [search, page]);

  useEffect(() => { cargar(); }, [cargar]);

  const buscar = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(busqueda.trim());
  };

  const abrirNuevo = () => {
    setForm(vacio);
    setErrores([]);
    setEditando({});
  };

  const abrirEditar = (p) => {
    setForm({
      nombre: p.nombre,
      descripcion: p.descripcion || '',
      precio: p.precio,
      stock: p.stock,
      imagen_url: p.imagen_url || '',
      activo: !!p.activo,
    });
    setErrores([]);
    setEditando(p);
  };

  const cerrar = () => setEditando(null);

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const guardar = async (e) => {
    e.preventDefault();
    setErrores([]);
    setGuardando(true);

    const body = {
      nombre: form.nombre,
      descripcion: form.descripcion,
      precio: Number(form.precio),
      imagen_url: form.imagen_url,
    };

    try {
      if (editando.id) {
        await api.put(`/admin/products/${editando.id}`, { ...body, activo: form.activo });
      } else {
        await api.post('/admin/products', { ...body, stock: Number(form.stock) });
      }
      cerrar();
      await cargar();
    } catch (err) {
      const data = err.response?.data;
      setErrores(data?.errors?.map((x) => x.mensaje) || [data?.message || 'No se pudo guardar']);
    } finally {
      setGuardando(false);
    }
  };

  const alternarActivo = async (p) => {
    try {
      if (p.activo) {
        if (!window.confirm(`¿Desactivar "${p.nombre}"? Dejará de mostrarse en la tienda.`)) return;
        await api.delete(`/admin/products/${p.id}`);
      } else {
        await api.put(`/admin/products/${p.id}`, {
          nombre: p.nombre,
          descripcion: p.descripcion || '',
          precio: Number(p.precio),
          imagen_url: p.imagen_url || '',
          activo: true,
        });
      }
      await cargar();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cambiar el estado');
    }
  };

  const campo = 'w-full border rounded-lg px-3 py-3';
  const badge = (p) => (
    <span className={`text-xs px-2 py-1 rounded ${p.activo ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>
      {p.activo ? 'Activo' : 'Inactivo'}
    </span>
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Productos</h1>
        <button onClick={abrirNuevo} className="min-h-[44px] px-4 bg-blue-600 text-white rounded-lg">
          + Nuevo producto
        </button>
      </div>

      <form onSubmit={buscar} className="flex max-w-md">
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por nombre..."
          className="w-full border rounded-l-lg px-3 py-3"
        />
        <button className="bg-gray-800 text-white px-4 rounded-r-lg">Buscar</button>
      </form>

      {error && <p className="bg-red-100 text-red-700 p-3 rounded-lg">{error}</p>}

      {cargando ? (
        <p className="text-gray-500">Cargando...</p>
      ) : products.length === 0 ? (
        <p className="text-gray-500">No hay productos.</p>
      ) : (
        <>
          {/* Tabla (PC) */}
          <div className="hidden md:block bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="p-3">Producto</th>
                  <th className="p-3">Precio</th>
                  <th className="p-3">Stock</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 shrink-0 bg-gray-200 rounded overflow-hidden">
                          {p.imagen_url && <img src={p.imagen_url} alt="" className="w-full h-full object-cover" />}
                        </div>
                        <span className="font-medium">{p.nombre}</span>
                      </div>
                    </td>
                    <td className="p-3">{formatoQ(p.precio)}</td>
                    <td className="p-3">{p.stock}</td>
                    <td className="p-3">{badge(p)}</td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <button onClick={() => abrirEditar(p)} className="min-h-[44px] px-3 text-blue-600">Editar</button>
                      <button onClick={() => alternarActivo(p)} className="min-h-[44px] px-3 text-red-600">
                        {p.activo ? 'Desactivar' : 'Activar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tarjetas (móvil) */}
          <ul className="md:hidden space-y-3">
            {products.map((p) => (
              <li key={p.id} className="bg-white rounded-xl shadow p-3 space-y-2">
                <div className="flex gap-3">
                  <div className="w-16 h-16 shrink-0 bg-gray-200 rounded-lg overflow-hidden">
                    {p.imagen_url && <img src={p.imagen_url} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{p.nombre}</p>
                    <p className="text-sm text-gray-600">{formatoQ(p.precio)} · Stock: {p.stock}</p>
                    {badge(p)}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => abrirEditar(p)} className="flex-1 min-h-[44px] border rounded-lg text-blue-600">
                    Editar
                  </button>
                  <button onClick={() => alternarActivo(p)} className="flex-1 min-h-[44px] border rounded-lg text-red-600">
                    {p.activo ? 'Desactivar' : 'Activar'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className="min-h-[44px] px-4 rounded-lg bg-white border disabled:opacity-40"
          >
            ← Anterior
          </button>
          <span className="text-sm">Página {page} de {pagination.totalPages}</span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= pagination.totalPages}
            className="min-h-[44px] px-4 rounded-lg bg-white border disabled:opacity-40"
          >
            Siguiente →
          </button>
        </div>
      )}

      {/* Modal crear / editar */}
      {editando && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={guardar}
            className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl p-5 space-y-3 max-h-[95vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold">{editando.id ? 'Editar producto' : 'Nuevo producto'}</h2>

            {errores.length > 0 && (
              <ul className="bg-red-100 text-red-700 p-2 rounded text-sm list-disc list-inside">
                {errores.map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            )}

            <input name="nombre" placeholder="Nombre" value={form.nombre} onChange={cambiar}
              required minLength={2} maxLength={150} className={campo} />
            <textarea name="descripcion" placeholder="Descripción" value={form.descripcion}
              onChange={cambiar} rows={3} maxLength={2000} className={campo} />
            <div className="grid grid-cols-2 gap-3">
              <input name="precio" type="number" step="0.01" min="0" placeholder="Precio (Q)"
                value={form.precio} onChange={cambiar} required className={campo} />
              {!editando.id ? (
                <input name="stock" type="number" step="1" min="0" placeholder="Stock inicial"
                  value={form.stock} onChange={cambiar} required className={campo} />
              ) : (
                <p className="text-xs text-gray-500 self-center">
                  El stock se ajusta en la sección Inventario.
                </p>
              )}
            </div>
            <input name="imagen_url" type="url" placeholder="URL de la imagen (https://...)"
              value={form.imagen_url} onChange={cambiar} className={campo} />

            {editando.id && (
              <label className="flex items-center gap-3 min-h-[44px]">
                <input name="activo" type="checkbox" checked={form.activo} onChange={cambiar} />
                Producto activo (visible en la tienda)
              </label>
            )}

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={cerrar} className="flex-1 min-h-[44px] border rounded-lg">
                Cancelar
              </button>
              <button disabled={guardando}
                className="flex-1 min-h-[44px] bg-blue-600 text-white rounded-lg disabled:opacity-50">
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}