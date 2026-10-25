import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/axios';
import ProductCard from '../../components/ProductCard';

const POR_PAGINA = 8;

export default function Home() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const page = parseInt(params.get('page'), 10) || 1;

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setCargando(true);
    setError('');
    api
      .get('/products', { params: { search, page, limit: POR_PAGINA } })
      .then(({ data }) => {
        setProducts(data.products);
        setPagination(data.pagination);
      })
      .catch(() => setError('No se pudieron cargar los productos. Intenta de nuevo.'))
      .finally(() => setCargando(false));
  }, [search, page]);

  const irAPagina = (p) => {
    const nuevo = new URLSearchParams(params);
    nuevo.set('page', p);
    setParams(nuevo);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">
        {search ? `Resultados para "${search}"` : 'Productos'}
      </h1>

      {error && <p className="bg-red-100 text-red-700 p-3 rounded-lg">{error}</p>}

      {cargando ? (
        <p className="text-gray-500">Cargando productos...</p>
      ) : products.length === 0 && !error ? (
        <p className="text-gray-500">No se encontraron productos.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <button
            onClick={() => irAPagina(page - 1)}
            disabled={page <= 1}
            className="min-h-[44px] px-4 rounded-lg bg-white border disabled:opacity-40"
          >
            ← Anterior
          </button>
          <span className="text-sm">
            Página {page} de {pagination.totalPages}
          </span>
          <button
            onClick={() => irAPagina(page + 1)}
            disabled={page >= pagination.totalPages}
            className="min-h-[44px] px-4 rounded-lg bg-white border disabled:opacity-40"
          >
            Siguiente →
          </button>
        </div>
      )}
    </section>
  );
}