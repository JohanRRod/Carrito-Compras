import { Routes, Route } from 'react-router-dom';
import ClienteLayout from './layouts/ClienteLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/cliente/Home';
import Login from './pages/cliente/Login';
import Register from './pages/cliente/Register';
import Cart from './pages/cliente/Cart';
import Checkout from './pages/cliente/Checkout';
import MyOrders from './pages/cliente/MyOrders';
import OrderDetail from './pages/cliente/OrderDetail';
import Dashboard from './pages/admin/Dashboard';
import Products from './pages/admin/Products';
import Inventory from './pages/admin/Inventory';
import Orders from './pages/admin/Orders';
import Users from './pages/admin/Users';

export default function App() {
  return (
    <Routes>
      <Route element={<ClienteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/carrito" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
        <Route path="/mis-pedidos" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
        <Route path="/mis-pedidos/:id" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
      </Route>

      <Route
        path="/admin"
        element={<ProtectedRoute rol="admin"><AdminLayout /></ProtectedRoute>}
      >
        <Route index element={<Dashboard />} />
        <Route path="productos" element={<Products />} />
        <Route path="inventario" element={<Inventory />} />
        <Route path="pedidos" element={<Orders />} />
        <Route path="usuarios" element={<Users />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}