import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const user = await login(email, password);
      navigate(user.rol === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo iniciar sesión');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm bg-white p-6 rounded-xl shadow space-y-4">
        <h1 className="text-2xl font-bold text-center">Iniciar sesión</h1>

        {error && <p className="bg-red-100 text-red-700 p-2 rounded text-sm">{error}</p>}

        <input
          type="email" placeholder="Correo" value={email} required
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border rounded-lg px-3 py-3"
        />
        <input
          type="password" placeholder="Contraseña" value={password} required
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border rounded-lg px-3 py-3"
        />
        <button
          disabled={enviando}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-xs uppercase tracking-widest disabled:opacity-50"
        >
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>

        <p className="text-sm text-center">
          ¿No tienes cuenta? <Link to="/register" className="text-blue-600">Regístrate</Link>
        </p>
      </form>
    </div>
  );
}