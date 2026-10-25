import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import { formatoQ } from '../../components/ProductCard';

const tarjetaVacia = { nombre: '', numero: '', vencimiento: '', cvv: '' };

export default function Checkout() {
  const { items, total, cargar } = useCart();
  const navigate = useNavigate();

  const [direccion, setDireccion] = useState('');
  const [metodo, setMetodo] = useState('tarjeta');
  const [tarjeta, setTarjeta] = useState(tarjetaVacia);
  const [errores, setErrores] = useState([]);
  const [enviando, setEnviando] = useState(false);

  if (items.length === 0) {
    return (
      <section className="text-center py-12 space-y-4">
        <h1 className="text-2xl font-bold">No hay nada que pagar</h1>
        <Link to="/" className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg">
          Ver productos
        </Link>
      </section>
    );
  }

  const cambiarTarjeta = (campo, valor) => setTarjeta({ ...tarjeta, [campo]: valor });

  const formatearNumero = (v) =>
    v.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');

  const formatearVencimiento = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrores([]);
    setEnviando(true);

    const body = { direccion, metodo_pago: metodo };
    if (metodo === 'tarjeta') body.tarjeta = tarjeta;

    try {
      const { data } = await api.post('/orders', body);
      setTarjeta(tarjetaVacia); // no conservamos datos de tarjeta
      await cargar();           // el backend ya vació el carrito
      navigate(`/mis-pedidos/${data.order.id}`, { state: { nuevo: true } });
    } catch (err) {
      const data = err.response?.data;
      setErrores(data?.errors?.map((x) => x.mensaje) || [data?.message || 'No se pudo completar la compra']);
      setEnviando(false);
    }
  };

  const campo = 'w-full border rounded-lg px-3 py-3';

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Finalizar compra</h1>

      <form onSubmit={onSubmit} className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <div className="lg:col-span-2 space-y-4">
          {errores.length > 0 && (
            <ul className="bg-red-100 text-red-700 p-3 rounded-lg text-sm list-disc list-inside">
              {errores.map((m, i) => <li key={i}>{m}</li>)}
            </ul>
          )}

          <div className="bg-white rounded-xl shadow p-4 space-y-3">
            <h2 className="font-semibold">Dirección de entrega</h2>
            <textarea
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              placeholder="Calle, zona, ciudad y referencias"
              required minLength={10} maxLength={255} rows={3}
              className={campo}
            />
          </div>

          <div className="bg-white rounded-xl shadow p-4 space-y-3">
            <h2 className="font-semibold">Método de pago</h2>

            <label className="flex items-center gap-3 min-h-[44px]">
              <input type="radio" name="metodo" checked={metodo === 'tarjeta'}
                onChange={() => setMetodo('tarjeta')} />
              Tarjeta (pago simulado)
            </label>
            <label className="flex items-center gap-3 min-h-[44px]">
              <input type="radio" name="metodo" checked={metodo === 'contra_entrega'}
                onChange={() => setMetodo('contra_entrega')} />
              Contra entrega
            </label>

            {metodo === 'tarjeta' && (
              <div className="space-y-3 pt-2">
                <input
                  placeholder="Nombre en la tarjeta" autoComplete="cc-name" required
                  value={tarjeta.nombre}
                  onChange={(e) => cambiarTarjeta('nombre', e.target.value)}
                  className={campo}
                />
                <input
                  placeholder="Número de tarjeta" inputMode="numeric" autoComplete="cc-number" required
                  value={tarjeta.numero}
                  onChange={(e) => cambiarTarjeta('numero', formatearNumero(e.target.value))}
                  className={campo}
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="MM/AA" inputMode="numeric" autoComplete="cc-exp" required
                    value={tarjeta.vencimiento}
                    onChange={(e) => cambiarTarjeta('vencimiento', formatearVencimiento(e.target.value))}
                    className={campo}
                  />
                  <input
                    placeholder="CVV" inputMode="numeric" autoComplete="cc-csc" required
                    maxLength={4} type="password"
                    value={tarjeta.cvv}
                    onChange={(e) => cambiarTarjeta('cvv', e.target.value.replace(/\D/g, ''))}
                    className={campo}
                  />
                </div>
                <p className="text-xs text-gray-500">
                  Pago simulado para el proyecto. Prueba con 4242 4242 4242 4242. No se guarda
                  el número completo ni el CVV.
                </p>
              </div>
            )}
          </div>
        </div>

        <aside className="bg-white rounded-xl shadow p-4 space-y-3 lg:sticky lg:top-20">
          <h2 className="font-semibold text-lg">Resumen</h2>
          <ul className="text-sm space-y-1">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between gap-2">
                <span>{i.cantidad} × {i.nombre}</span>
                <span>{formatoQ(i.subtotal)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between text-lg border-t pt-3">
            <span>Total</span>
            <strong>{formatoQ(total)}</strong>
          </div>
          <button
            disabled={enviando}
            className="w-full min-h-[44px] bg-blue-600 text-white rounded-lg font-medium disabled:opacity-50"
          >
            {enviando ? 'Procesando...' : 'Confirmar compra'}
          </button>
          <Link to="/carrito" className="block text-center text-sm text-gray-600 min-h-[44px] leading-[44px]">
            ← Volver al carrito
          </Link>
        </aside>
      </form>
    </section>
  );
}