import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const enlaces = [
  { to: '/admin', texto: 'Dashboard', end: true },
  { to: '/admin/productos', texto: 'Productos' },
  { to: '/admin/inventario', texto: 'Inventario' },
  { to: '/admin/pedidos', texto: 'Pedidos' },
  { to: '/admin/usuarios', texto: 'Usuarios' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);

  const salir = () => {
    logout();
    navigate('/login');
  };

  const claseEnlace = ({ isActive }) =>
    `block px-4 py-3 rounded-lg min-h-[44px] ${
      isActive ? 'bg-white/10 text-white border-l-2 border-gold' : 'text-gray-300 hover:bg-white/5'
    }`;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Barra superior (móvil) */}
      <div className="md:hidden sticky top-0 z-30 bg-gray-900 text-white flex items-center justify-between px-4">
        <button
          onClick={() => setAbierto(true)}
          aria-label="Abrir menú"
          className="min-h-[44px] min-w-[44px] text-2xl"
        >
          ☰
        </button>
        <span className="font-semibold">Panel admin</span>
        <span className="w-[44px]" />
      </div>

      {/* Fondo oscuro al abrir el menú en móvil */}
      {abierto && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setAbierto(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-gray-900 text-white z-50 flex flex-col p-4 transition-transform
          ${abierto ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
      >
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-serif text-xl">Panel admin<span className="text-gold">.</span></h1>
          <button
            onClick={() => setAbierto(false)}
            aria-label="Cerrar menú"
            className="md:hidden min-h-[44px] min-w-[44px] text-xl"
          >
            ✕
          </button>
        </div>

        <nav className="space-y-1 flex-1">
          {enlaces.map((e) => (
            <NavLink
              key={e.to}
              to={e.to}
              end={e.end}
              onClick={() => setAbierto(false)}
              className={claseEnlace}
            >
              {e.texto}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-700 pt-4 space-y-1 text-sm">
          <p className="px-4 text-gray-400 truncate">{user?.nombre}</p>
          <NavLink to="/" className={claseEnlace}>Ver tienda</NavLink>
          <button onClick={salir} className="w-full text-left px-4 py-3 min-h-[44px] rounded-lg text-gray-300 hover:bg-gray-800">
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="md:ml-64 p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  );
}