import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Shield, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function User() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ nama: '', email: '', password: '', role: 'kasir' });
  const [foto, setFoto] = useState(null);

  const fetchData = async () => {
    try { const res = await api.get('/user'); setData(res.data.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { setEditData(null); setForm({ nama: '', email: '', password: '', role: 'kasir' }); setFoto(null); setError(''); setShowModal(true); };
  const openEdit = (item) => { setEditData(item); setForm({ nama: item.nama, email: item.email, password: '', role: item.role }); setFoto(null); setError(''); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => { if (val) formData.append(key, val); });
      if (foto) formData.append('foto', foto);
      if (editData) { await api.put(`/user/${editData.id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }); toast.success('User berhasil diupdate!'); }
      else { await api.post('/user', formData, { headers: { 'Content-Type': 'multipart/form-data' } }); toast.success('User berhasil ditambahkan!'); }
      setShowModal(false); fetchData();
    } catch (err) { setError(err.response?.data?.message || 'Terjadi kesalahan'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus user ini?')) return;
    try { await api.delete(`/user/${id}`); toast.success('User berhasil dihapus!'); fetchData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Gagal menghapus'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Manajemen User</h1>
          <p className="text-sm text-gray-400 mt-0.5">{data.length} user terdaftar</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
          <Plus size={16} /> Tambah User
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {['No', 'Foto', 'Nama', 'Email', 'Role', 'Aksi'].map((h) => (
                <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">Memuat data...</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">Belum ada user</td></tr>
            ) : data.map((item, index) => (
              <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-4 text-gray-400">{index + 1}</td>
                <td className="px-5 py-4">
                  <div className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-gray-100">
                    {item.foto ? (
                      <img src={item.foto} alt={item.nama} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-teal-600 flex items-center justify-center">
                        <span className="text-white text-xs font-bold">{item.nama?.charAt(0).toUpperCase()}</span>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-5 py-4 font-semibold text-gray-800">{item.nama}</td>
                <td className="px-5 py-4 text-gray-500">{item.email}</td>
                <td className="px-5 py-4">
                  <span className={`flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full text-xs font-semibold ${item.role === 'admin' ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'}`}>
                    {item.role === 'admin' }
                    {item.role}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(item)} className="flex items-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors">
                     Edit
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="flex items-center gap-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">
                     Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-base font-bold text-gray-800 mb-4">{editData ? 'Edit User' : 'Tambah User'}</h2>
            {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl mb-4 border border-red-100">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Nama</label>
                <input type="text" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Password {editData && <span className="text-gray-400 font-normal">(kosongkan jika tidak diubah)</span>}</label>
                <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editData} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Role</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent">
                  <option value="kasir">Kasir</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Foto</label>
                <input type="file" accept="image/*" onChange={(e) => setFoto(e.target.files[0])} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-teal-50 file:text-teal-600 hover:file:bg-teal-100" />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors font-medium">Batal</button>
                <button type="submit" className="px-4 py-2.5 text-sm bg-teal-600 hover:bg-teal-700 text-white rounded-xl transition-colors font-medium">{editData ? 'Simpan' : 'Tambah'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}