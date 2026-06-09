import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import api from '../../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/login', form);
      localStorage.setItem('token', res.data.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Email atau password salah');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">

      {/* Left panel */}
      <div className="hidden md:flex flex-col justify-between bg-teal-600 p-12">
        <div>
          <div className="flex items-center gap-2.5">
            <img src="/image.png" alt="FarmaCare" className="w-10 h-10 rounded-lg" />
            <span className="text-white font-semibold text-lg">FarmaCare</span>
          </div>
        </div>
        <div>
          <h1 className="text-3xl font-semibold text-white leading-snug mb-3">
            Sistem Informasi<br />Apotek Digital
          </h1>
          <p className="text-teal-200 text-sm leading-relaxed">
            Kelola transaksi, stok obat, dan laporan apotek<br />
            dalam satu platform yang terintegrasi.
          </p>
        </div>
        <div className="flex gap-4">
          <div className="bg-teal-500 rounded-xl p-4 flex-1">
            <p className="text-2xl font-bold text-white">99%</p>
            <p className="text-teal-200 text-xs mt-1">Akurasi stok obat</p>
          </div>
          <div className="bg-teal-500 rounded-xl p-4 flex-1">
            <p className="text-2xl font-bold text-white">2x</p>
            <p className="text-teal-200 text-xs mt-1">Lebih cepat transaksi</p>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex items-center justify-center bg-gray-50 p-8">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="md:hidden text-center mb-8">
            <img src="image.png" alt="FarmaCare" className="w-12 h-12 rounded-xl mx-auto mb-3" />
            <h1 className="text-xl font-semibold text-gray-800">FarmaCare</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800">Selamat datang!</h2>
            <p className="text-sm text-gray-400 mt-1">Masuk untuk melanjutkan ke dashboard</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 rounded-lg p-3 mb-5 text-sm border border-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="email@farmacare.com"
                required
                className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent placeholder-gray-300"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Masukkan password"
                  required
                  className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent pr-10 placeholder-gray-300"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium py-2.5 rounded-lg transition-colors disabled:opacity-60 mt-2"
            >
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <p className="text-center text-xs text-gray-300 mt-8">
            FarmaCare &copy; 2026
          </p>
        </div>
      </div>
    </div>
  );
}