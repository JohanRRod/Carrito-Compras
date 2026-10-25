import { useCallback, useEffect, useState } from 'react';
import api from '../../api/axios';

const nivelClase = {
  agotado: 'bg-red-100 text-red-800',
  bajo: 'bg-yellow-100 text-yellow-800',
  ok: 'bg-green-100 text-green-800',
};
const nivelTexto = { agotado: 'Agotado', bajo: 'Stock bajo', ok: 'OK' };

function Ajuste({ item, onGuardado, onError }) {
  const [modo, setModo] = useState('ajuste'); // 'ajuste' (suma/resta) o 'stock' (exacto)
  const [valor, setValor] = useState('');
  const [guardando, setGuardando] = useState(false);

  const aplicar = async (e) => {
    e.preventDefault();
    if (valor === '' || !Number.isInteger(Number(valor))) {
      return onError('Ingresa un número entero');
    }
    setGuardando(true);
    try {
      await api.patch(`/admin/products/${item.id}/stock`, { [modo]: Number(valor) });
      setValor('');
      await onGuardado();
    } catch (err) {
      onError(err.response?.data?.errors?.[0]?.mensaje || err.response?.data?.message || 'No se pudo ajustar');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={aplicar} className="flex flex-wrap items-center gap-2">
      <select
        value={modo}
        onChange={(e) => setModo(e.target.value)}
        aria-label="Tipo de ajuste"
        className="border rounded-lg px-2 min-h-[44px]"
      >
        <option value="ajuste">Sumar / restar</option>
        <option value="stock">Fijar valor</option>
      </select>
      <input
        type="number" step="1" value={valor}
        min={modo === 'stock' ? 0 : undefined}
        onChange={(e) => setValor(e.target.value)}
        placeholder={modo === 'stock' ? 'Ej: 30' : 'Ej: +10 o -3'}
        className="border rounded-lg px-3 min-h-[44px] w-28"
      />
      <button disabled={guardando} className="min-h-[44px] px-4 bg-blue-600 text-white rounded-lg disabled:opacity-50">
        {guardando ? '...' : 'Aplicar'}
      </button>
    </form>
  );
}

export default function Inventory() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      const res = await api.get('/admin/inventory');
      setData(res.data);
      setError('');
    } catch {
      setError('No se pudo cargar el inventario.');
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  if (!data) {
    return error
      ? <p className="bg-red-100 text-red-700 p-3 rounded-lg">{error}</p>
      : <p className="text-gray-500">Cargando...</p>;
  }

  const badge = (i) => (
    <span className={`text-xs px-2 py-1 rounded ${nivelClase[i.nivel]}`}>{nivelTexto[i.nivel]}</span>
  );

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Inventario</h1>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow p-4">
          <p className="text-sm text-gray-500">Agotados</p>
          <p className="text-2xl font-bold text-red-600">{data.resumen.agotados}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4">
          <p className="text-sm text-gray-500">Stock bajo (≤ 5)</p>
          <p className="text-2xl font-bold text-yellow-600">{data.resumen.stockBajo}</p>
        </div>
      </div>

      {error && <p className="bg-red-100 text-red-700 p-3 rounded-lg" role="alert">{error}</p>}

      {/* Tabla (PC) */}
      <div className="hidden md:block bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Producto</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Nivel</th>
              <th className="p-3">Ajustar</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {data.items.map((i) => (
              <tr key={i.id} className={i.activo ? '' : 'opacity-60'}>
                <td className="p-3 font-medium">
                  {i.nombre} {!i.activo && <span className="text-xs text-gray-500">(inactivo)</span>}
                </td>
                <td className="p-3">{i.stock}</td>
                <td className="p-3">{badge(i)}</td>
                <td className="p-3"><Ajuste item={i} onGuardado={cargar} onError={setError} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tarjetas (móvil) */}
      <ul className="md:hidden space-y-3">
        {data.items.map((i) => (
          <li key={i.id} className={`bg-white rounded-xl shadow p-3 space-y-2 ${i.activo ? '' : 'opacity-60'}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{i.nombre}</p>
                <p className="text-sm text-gray-600">
                  Stock: {i.stock} {!i.activo && '· inactivo'}
                </p>
              </div>
              {badge(i)}
            </div>
            <Ajuste item={i} onGuardado={cargar} onError={setError} />
          </li>
        ))}
      </ul>
    </section>
  );
}