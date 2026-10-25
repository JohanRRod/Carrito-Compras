import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cantidadTotal } = useCart();
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  const cerrar = () => setAbierto(false);

  const buscar = (e) => {
    e.preventDefault();
    navigate(busqueda.trim() ? `/?search=${encodeURIComponent(busqueda.trim())}` : '/');
    cerrar();
  };

  const salir = () => {
    logout();
    cerrar();
    navigate('/');
  };

  const enlace =
    'block px-3 py-3 text-xs uppercase tracking-widest text-gray-600 hover:text-blue-600 md:py-2';

  const contador = (
    <span className="ml-1 bg-gold text-white text-[10px] rounded-full px-1.5 py-0.5">
      {cantidadTotal}
    </span>
  );

  return (
    <header className="bg-white/95 backdrop-blur border-b sticky top-0 z-50">
      <nav className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <Link to="/" onClick={cerrar} className="font-serif text-2xl tracking-wide text-gray-900">
          Tienda<span className="text-gold">.</span>
        </Link>

        {/* Buscador (PC) */}
        <form onSubmit={buscar} className="hidden md:flex flex-1 max-w-md mx-6">
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar productos..."
            className="w-full border border-r-0 px-4 py-2 text-sm"
          />
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 text-xs uppercase tracking-widest">
            Buscar
          </button>
        </form>

        {/* Enlaces (PC) */}
        <div className="hidden md:flex items-center gap-1 ml-auto">
          {user?.rol === 'admin' && <Link to="/admin" className={enlace}>Panel admin</Link>}
          {user && <Link to="/mis-pedidos" className={enlace}>Mis pedidos</Link>}
          <Link to="/carrito" className={enlace}>
            Carrito {cantidadTotal > 0 && contador}
          </Link>
          {user ? (
            <button onClick={salir} className={enlace}>Salir</button>
          ) : (
            <Link to="/login" className={enlace}>Iniciar sesión</Link>
          )}
        </div>

        {/* Carrito + hamburguesa (móvil) */}
        <div className="md:hidden ml-auto flex items-center gap-1">
          <Link to="/carrito" onClick={cerrar} className="relative px-3 py-3 min-h-[44px]">
            🛒
            {cantidadTotal > 0 && (
              <span className="absolute top-1 right-0 bg-gold text-white text-[10px] rounded-full px-1.5">
                {cantidadTotal}
              </span>
            )}
          </Link>
          <button
            onClick={() => setAbierto(!abierto)}
            aria-label="Abrir menú"
            aria-expanded={abierto}
            className="px-3 py-3 min-h-[44px] text-2xl"
          >
            {abierto ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {/* Menú desplegable (móvil) */}
      {abierto && (
        <div className="md:hidden border-t bg-white px-4 pb-4 space-y-1">
          <form onSubmit={buscar} className="flex my-3">
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar productos..."
              className="w-full border border-r-0 px-3 py-3"
            />
            <button className="bg-blue-600 text-white px-4 text-xs uppercase tracking-widest">
              Buscar
            </button>
          </form>
          {user?.rol === 'admin' && (
            <Link to="/admin" onClick={cerrar} className={enlace}>Panel admin</Link>
          )}
          {user && <Link to="/mis-pedidos" onClick={cerrar} className={enlace}>Mis pedidos</Link>}
          {user ? (
            <button onClick={salir} className={`${enlace} w-full text-left`}>
              Salir ({user.nombre})
            </button>
          ) : (
            <Link to="/login" onClick={cerrar} className={enlace}>Iniciar sesión</Link>
          )}
        </div>
      )}
    </header>
  );
}