import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import CartItem from '../../components/CartItem';
import { formatoQ } from '../../components/ProductCard';

export default function Cart() {
  const { items, total, vaciar } = useCart();

  if (items.length === 0) {
    return (
      <section className="text-center py-12 space-y-4">
        <h1 className="text-2xl font-bold">Tu carrito está vacío</h1>
        <Link to="/" className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg">
          Ver productos
        </Link>
      </section>
    );
  }

  const hayProblemas = items.some((i) => !i.activo || i.cantidad > i.stock);

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Mi carrito</h1>

      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <ul className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </ul>

        <aside className="bg-white rounded-xl shadow p-4 space-y-3 lg:sticky lg:top-20">
          <h2 className="font-semibold text-lg">Resumen</h2>
          <div className="flex justify-between text-lg">
            <span>Total</span>
            <strong>{formatoQ(total)}</strong>
          </div>

          {hayProblemas ? (
            <p className="text-sm text-red-600">Corrige los productos marcados para continuar.</p>
          ) : (
            <Link
              to="/checkout"
              className="block text-center bg-blue-600 text-white py-3 min-h-[44px] rounded-lg font-medium"
            >
              Proceder al pago
            </Link>
          )}

          <button onClick={vaciar} className="w-full min-h-[44px] text-sm text-gray-600">
            Vaciar carrito
          </button>
        </aside>
      </div>
    </section>
  );
}