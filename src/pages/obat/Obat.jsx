import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { Plus, Pencil, Trash2, Eye, Package, Calendar, Tag, Upload, X } from 'lucide-react';

export default function Obat() {
  const [data, setData] = useState([]);
  const [kategori, setKategori] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    nama_obat: '', kategori_id: '', harga_beli: '',
    harga_jual: '', stok: '', satuan: '', expired_date: '',
  });
  const [foto, setFoto] = useState(null);
  const [fotoPreview, setFotoPreview] = useState(null);

  const fetchData = async () => {
    try {
      const [obatRes, kategoriRes] = await Promise.all([
        api.get('/obat'),
        api.get('/kategori'),
      ]);
      setData(obatRes.data.data);
      setKategori(kategoriRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredData = data;

  const openAdd = () => {
    setEditData(null);
    setForm({ nama_obat: '', kategori_id: '', harga_beli: '', harga_jual: '', stok: '', satuan: '', expired_date: '' });
    setFoto(null);
    setFotoPreview(null);
    setError('');
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditData(item);
    setForm({
      nama_obat: item.nama_obat,
      kategori_id: item.kategori_id,
      harga_beli: item.harga_beli,
      harga_jual: item.harga_jual,
      stok: item.stok,
      satuan: item.satuan,
      expired_date: item.expired_date || '',
    });
    setFoto(null);
    setFotoPreview(item.foto);
    setError('');
    setShowModal(true);
  };

  const openDetail = (item) => {
    setDetailData(item);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => formData.append(key, val));
      if (foto) formData.append('foto', foto);

      if (editData) {
        await api.put(`/obat/${editData.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Obat berhasil diupdate!');
      } else {
        await api.post('/obat', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Obat berhasil ditambahkan!');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Terjadi kesalahan');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus obat ini?')) return;
    try {
      await api.delete(`/obat/${id}`);
      fetchData();
      toast.success('Obat berhasil dihapus!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus');
    }
  };

  const handleExportExcel = async () => {
    try {
      const res = await api.get('/export/obat/excel', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'data-obat.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Export berhasil!');
    } catch (err) {
      toast.error('Gagal export, coba lagi');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const isExpired = (expiredDate) => {
    if (!expiredDate) return false;
    return new Date(expiredDate) < new Date().setHours(0, 0, 0, 0);
  };

  const isLowStock = (stok) => stok <= 10;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            Data Obat
          </h1>
          <p className="text-sm text-gray-400 mt-1">Kelola semua data obat apotek</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm"
          >
            <Upload size={16} />
            Export Excel
          </button>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 shadow-md"
          >
            <Plus size={16} />
            Tambah Obat
          </button>
        </div>
      </div>

      {/* Card Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-6 h-6 bg-teal-600 rounded-full animate-ping opacity-20" />
            </div>
          </div>
        </div>
      ) : filteredData.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package size={32} className="text-gray-300" />
          </div>
          <p className="text-gray-400">Belum ada data obat</p>
          <button onClick={openAdd} className="mt-3 text-teal-600 text-sm font-medium hover:text-teal-700">
            + Tambah Obat pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredData.map((item) => {
            const expired = isExpired(item.expired_date);
            const lowStock = isLowStock(item.stok);

            return (
              <div
                key={item.id}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
              >
                {/* Container Foto dengan ukuran tetap dan object-contain */}
                <div className="relative bg-teal from-gray-50 to-gray-100 flex items-center justify-center p-4" style={{ height: '200px' }}>
                  {item.foto ? (
                    <img
                      src={item.foto}
                      alt={item.nama_obat}
                      className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center">
                      <span className="text-6xl mb-2">💊</span>
                      <p className="text-xs text-gray-400">No Image</p>
                    </div>
                  )}

                  {/* Badge Status */}
                  {expired && (
                    <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-md">
                      Expired
                    </div>
                  )}
                  {lowStock && !expired && (
                    <div className="absolute top-3 right-3 bg-orange-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-md">
                      Stok Menipis
                    </div>
                  )}
                </div>

                {/* Info Obat */}
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-bold text-gray-800 text-lg truncate">{item.nama_obat}</h3>

                  {/* Kategori */}
                  <div className="flex items-center gap-1 mt-1">
                    <Tag size={12} className="text-teal-500" />
                    <p className="text-xs text-teal-600 font-medium truncate">
                      {item.KategoriObat?.nama_kategori || 'Tanpa Kategori'}
                    </p>
                  </div>

                  {/* Harga */}
                  <div className="mt-3 flex items-baseline gap-1">
                    <p className="text-xl font-bold text-teal-600">
                      Rp {item.harga_jual.toLocaleString('id-ID')}
                    </p>
                  </div>

                  {/* Stok & Satuan */}
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Package size={12} className="text-gray-400" />
                      <span className={`text-sm font-medium ${lowStock && !expired ? 'text-orange-600' : 'text-gray-600'}`}>
                        Stok: {item.stok}
                      </span>
                      <span className="text-xs text-gray-400">/{item.satuan}</span>
                    </div>

                    {/* Expired Date */}
                    {item.expired_date && (
                      <div className="flex items-center gap-1">
                        <Calendar size={12} className="text-gray-400" />
                        <span className={`text-xs ${expired ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                          {new Date(item.expired_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 flex gap-2 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => openDetail(item)}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-teal-50 hover:bg-teal-100 text-teal-600 py-2 rounded-xl text-xs font-semibold transition-colors"
                    >
                      Detail
                    </button>
                    <button
                      onClick={() => openEdit(item)}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 py-2 rounded-xl text-xs font-semibold transition-colors"
                    >

                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 py-2 rounded-xl text-xs font-semibold transition-colors"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah/Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">
                {editData ? 'Edit Obat' : 'Tambah Obat Baru'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-gray-100">
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl mb-4 border border-red-100">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Foto Upload */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Foto</label>
                <input type="file" accept="image/*" onChange={(e) => setFoto(e.target.files[0])} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-teal-50 file:text-teal-600 hover:file:bg-teal-100" />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Nama Obat</label>
                <input
                  type="text"
                  value={form.nama_obat}
                  onChange={(e) => setForm({ ...form, nama_obat: e.target.value })}
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Kategori</label>
                <select
                  value={form.kategori_id}
                  onChange={(e) => setForm({ ...form, kategori_id: e.target.value })}
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Pilih Kategori</option>
                  {kategori.map((k) => (
                    <option key={k.id} value={k.id}>{k.nama_kategori}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Harga Beli</label>
                  <input
                    type="number"
                    value={form.harga_beli}
                    onChange={(e) => setForm({ ...form, harga_beli: e.target.value })}
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Harga Jual</label>
                  <input
                    type="number"
                    value={form.harga_jual}
                    onChange={(e) => setForm({ ...form, harga_jual: e.target.value })}
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Stok</label>
                  <input
                    type="number"
                    value={form.stok}
                    onChange={(e) => setForm({ ...form, stok: e.target.value })}
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Satuan</label>
                  <input
                    type="text"
                    placeholder="tablet, kapsul, botol..."
                    value={form.satuan}
                    onChange={(e) => setForm({ ...form, satuan: e.target.value })}
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Tanggal Kadaluarsa</label>
                <input
                  type="date"
                  value={form.expired_date}
                  onChange={(e) => setForm({ ...form, expired_date: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="flex gap-3 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm bg-teal-600 from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 text-white rounded-xl transition-all duration-200 font-medium shadow-md"
                >
                  {editData ? 'Simpan Perubahan' : 'Tambah Obat'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Detail */}
      {detailData && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">Detail Obat</h2>
              <button onClick={() => setDetailData(null)} className="p-1 rounded-lg hover:bg-gray-100">
                <X size={20} />
              </button>
            </div>

            {/* Foto Detail - object-contain */}
            <div className="mb-4  from-gray-50 to-gray-100 rounded-xl overflow-hidden flex items-center justify-center p-4" style={{ minHeight: '200px' }}>
              {detailData.foto ? (
                <img src={detailData.foto} alt={detailData.nama_obat} className="max-w-full max-h-48 object-contain" />
              ) : (
                <div className="flex flex-col items-center justify-center py-8">
                  <p className="text-xs text-gray-400">Tidak ada foto</p>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Nama Obat</span>
                <span className="text-sm font-semibold text-gray-800">{detailData.nama_obat}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Kategori</span>
                <span className="text-sm font-semibold text-teal-600">{detailData.KategoriObat?.nama_kategori || '-'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Harga</span>
                <span className="text-base font-bold text-teal-600">Rp {detailData.harga_jual.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Stok</span>
                <span className={`text-sm font-bold ${isLowStock(detailData.stok) && !isExpired(detailData.expired_date) ? 'text-orange-600' : 'text-gray-800'}`}>
                  {detailData.stok} {detailData.satuan}
                </span>
              </div>
              {detailData.expired_date && (
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-sm text-gray-500">Tanggal Kadaluarsa</span>
                  <span className={`text-sm font-medium ${isExpired(detailData.expired_date) ? 'text-red-600' : 'text-gray-700'}`}>
                    {new Date(detailData.expired_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    {isExpired(detailData.expired_date) && ' (Kadaluarsa)'}
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={() => setDetailData(null)}
              className="mt-5 w-full bg-teal-600 from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 text-white py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}