export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 text-center py-10 mt-12">
      <p className="font-serif text-xl text-white">
        Tienda<span className="text-gold">.</span>
      </p>
      <p className="text-xs uppercase tracking-widest mt-2">
        © {new Date().getFullYear()} · Ingeniería del Cambio · UMES
      </p>
    </footer>
  );
}