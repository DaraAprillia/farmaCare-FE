import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/auth/Login';
import Dashboard from './pages/dashboard/Dashboard';
import Kategori from './pages/kategori/Kategori';
import Obat from './pages/obat/Obat';
import Kasir from './pages/transaksi/Kasir';
import Transaksi from './pages/transaksi/Transaksi';
import User from './pages/user/User';
import MainLayout from './layouts/MainLayout';
import { isLoggedIn, getUser } from './utils/auth';
import Struk from './pages/transaksi/Struk';

const ProtectedRoute = ({ children }) => {
  return isLoggedIn() ? (
    <MainLayout>{children}</MainLayout>
  ) : (
    <Navigate to="/login" />
  );
};

const KasirRoute = ({ children }) => {
  const user = getUser();
  if (!isLoggedIn()) return <Navigate to="/login" />;
  if (user?.role !== 'kasir') return <Navigate to="/dashboard" />;
  return <MainLayout>{children}</MainLayout>;
};

const AdminRoute = ({ children }) => {
  const user = getUser();
  if (!isLoggedIn()) return <Navigate to="/login" />;
  if (user?.role !== 'admin') return <Navigate to="/dashboard" />;
  return <MainLayout>{children}</MainLayout>;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/kasir" element={<KasirRoute><Kasir /></KasirRoute>} />
        <Route path="/transaksi" element={<ProtectedRoute><Transaksi /></ProtectedRoute>} />
        <Route path="/obat" element={<AdminRoute><Obat /></AdminRoute>} />
        <Route path="/kategori" element={<AdminRoute><Kategori /></AdminRoute>} />
        <Route path="/user" element={<AdminRoute><User /></AdminRoute>} />
        <Route path="/struk/:id" element={<Struk />} />
      </Routes>
    </BrowserRouter>
  );
}