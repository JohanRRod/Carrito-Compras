import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: '', email: '', password: '' });
  const [errores, setErrores] = useState([]);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrores([]);
    setEnviando(true);
    try {
      await register(form.nombre, form.email, form.password);
      navigate('/');
    } catch (err) {
      const data = err.response?.data;
      setErrores(
        data?.errors?.map((x) => x.mensaje) || [data?.message || 'No se pudo registrar']
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm bg-white p-8 border-t-4 border-t-gold shadow space-y-5">
        <h1 className="text-2xl font-bold text-center">Crear cuenta</h1>

        {errores.length > 0 && (
          <ul className="bg-red-100 text-red-700 p-2 rounded text-sm list-disc list-inside">
            {errores.map((m, i) => <li key={i}>{m}</li>)}
          </ul>
        )}

        <input name="nombre" placeholder="Nombre" value={form.nombre} onChange={cambiar}
          required className="w-full border rounded-lg px-3 py-3" />
        <input name="email" type="email" placeholder="Correo" value={form.email} onChange={cambiar}
          required className="w-full border rounded-lg px-3 py-3" />
        <input name="password" type="password" placeholder="Contraseña (mín. 8, letra y número)"
          value={form.password} onChange={cambiar}
          required className="w-full border rounded-lg px-3 py-3" />

        <button
          disabled={enviando}
         className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-xs uppercase tracking-widest disabled:opacity-50"
        >
          {enviando ? 'Creando...' : 'Registrarme'}
        </button>

        <p className="text-sm text-center">
          ¿Ya tienes cuenta? <Link to="/login" className="text-blue-600">Inicia sesión</Link>
        </p>
      </form>
    </div>
  );
}