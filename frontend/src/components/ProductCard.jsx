import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export const formatoQ = (n) => `Q ${Number(n).toFixed(2)}`;

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { agregar } = useCart();
  const navigate = useNavigate();
  const [estado, setEstado] = useState({ cargando: false, mensaje: '', error: false });

  const agotado = product.stock <= 0;

  const onAgregar = async () => {
    if (!user) return navigate('/login');
    setEstado({ cargando: true, mensaje: '', error: false });
    try {
      await agregar(product.id, 1);
      setEstado({ cargando: false, mensaje: '¡Agregado!', error: false });
    } catch (err) {
      setEstado({
        cargando: false,
        mensaje: err.response?.data?.message || 'No se pudo agregar',
        error: true,
      });
    }
    setTimeout(() => setEstado({ cargando: false, mensaje: '', error: false }), 2500);
  };

  return (
    <article className="group bg-white border flex flex-col transition-shadow duration-300 hover:shadow">
      <div className="relative aspect-[4/5] bg-gray-100 overflow-hidden">
        {product.imagen_url && (
          <img
            src={product.imagen_url}
            alt={product.nombre}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
              agotado ? 'opacity-60 grayscale' : ''
            }`}
          />
        )}
        {agotado && (
          <span className="absolute top-3 left-3 bg-gray-900 text-white text-[10px] uppercase tracking-widest px-2 py-1">
            Agotado
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1 gap-2">
        <h2 className="font-serif text-lg leading-tight">{product.nombre}</h2>
        <p className="text-sm text-gray-500 line-clamp-2">{product.descripcion}</p>
        <p className="text-lg font-medium text-blue-600 tracking-wide mt-auto pt-1">
          {formatoQ(product.precio)}
        </p>

        <button
          onClick={onAgregar}
          disabled={agotado || estado.cargando}
          className="w-full min-h-[44px] bg-blue-600 hover:bg-blue-700 text-white text-xs uppercase tracking-widest transition-colors disabled:bg-gray-200 disabled:text-gray-500"
        >
          {agotado ? 'Agotado' : estado.cargando ? 'Agregando...' : 'Agregar al carrito'}
        </button>

        <p role="status" className={`text-xs h-4 ${estado.error ? 'text-red-600' : 'text-green-700'}`}>
          {estado.mensaje}
        </p>
      </div>
    </article>
  );
}