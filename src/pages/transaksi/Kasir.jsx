import { useEffect, useState, useRef } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { CheckCircle, Printer, Search, Plus, Minus, Trash2, CreditCard, ShoppingBag, Sparkles } from 'lucide-react';

export default function Kasir() {
  const [obatList, setObatList] = useState([]);
  const [keranjang, setKeranjang] = useState([]);
  const [search, setSearch] = useState('');
  const [bayar, setBayar] = useState('');
  const [loading, setLoading] = useState(false);
  const [sukses, setSukses] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [kategoriList, setKategoriList] = useState([]);
  const searchRef = useRef(null);

  useEffect(() => {
    Promise.all([
      api.get('/obat'),
      api.get('/kategori')
    ]).then(([obatRes, kategoriRes]) => {
      setObatList(obatRes.data.data);
      setKategoriList(kategoriRes.data.data);
    });
  }, []);

  useEffect(() => {
    if (searchRef.current) {
      searchRef.current.focus();
    }
  }, []);

  const obatFiltered = obatList.filter((o) => {
    const matchesSearch = o.nama_obat.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || o.kategori_id === parseInt(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  const tambahKeranjang = (obat) => {
    if (obat.expired_date && new Date(obat.expired_date) < new Date().setHours(0, 0, 0, 0)) {
      toast.error(`${obat.nama_obat} sudah expired!`);
      return;
    }
    if (obat.stok === 0) {
      toast.error(`Stok ${obat.nama_obat} habis!`);
      return;
    }

    const existing = keranjang.find((k) => k.obat_id === obat.id);
    if (existing) {
      if (existing.jumlah >= obat.stok) {
        toast.error('Stok tidak mencukupi!');
        return;
      }
      setKeranjang(keranjang.map((k) =>
        k.obat_id === obat.id ? { ...k, jumlah: k.jumlah + 1 } : k
      ));
    } else {
      setKeranjang([...keranjang, {
        obat_id: obat.id,
        nama_obat: obat.nama_obat,
        harga_jual: obat.harga_jual,
        satuan: obat.satuan,
        stok: obat.stok,
        jumlah: 1,
        foto: obat.foto,
      }]);
    }
    toast.success(`${obat.nama_obat} ditambahkan ke keranjang`);
  };

  const kurangKeranjang = (obat_id) => {
    setKeranjang(keranjang
      .map((k) => k.obat_id === obat_id ? { ...k, jumlah: k.jumlah - 1 } : k)
      .filter((k) => k.jumlah > 0)
    );
  };

  const total = keranjang.reduce((sum, k) => sum + k.harga_jual * k.jumlah, 0);
  const kembalian = parseInt(bayar || 0) - total;

  const handleBayar = async () => {
    if (keranjang.length === 0) return toast.error('Keranjang masih kosong!');
    if (parseInt(bayar) < total) return toast.error('Uang yang dibayarkan kurang!');
    
    setLoading(true);
    try {
      const res = await api.post('/transaksi', {
        bayar: parseInt(bayar),
        items: keranjang.map((k) => ({ obat_id: k.obat_id, jumlah: k.jumlah })),
      });
      setSukses(res.data.data);
      setKeranjang([]);
      setBayar('');
      toast.success('Transaksi berhasil!');
      api.get('/obat').then((r) => setObatList(r.data.data));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transaksi gagal');
    } finally {
      setLoading(false);
    }
  };

  const quickAmounts = [50000, 100000, 200000, 500000];

  return (
    <div className="space-y-6">
      {/* Header dengan animasi */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <ShoppingBag size={24} className="text-teal-600" />
            Kasir
          </h1>
          <p className="text-sm text-gray-400 mt-1">Proses transaksi dengan cepat dan mudah</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daftar Obat - Lebar 2 kolom di lg */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search dan Filter */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Cari obat berdasarkan nama..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Grid Obat */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[calc(100vh-320px)] overflow-y-auto pb-2">
            {obatFiltered.map((obat) => {
              const isExpired = obat.expired_date && new Date(obat.expired_date) < new Date().setHours(0, 0, 0, 0);
              const isHabis = obat.stok === 0;
              const disabled = isExpired || isHabis;

              return (
                <button
                  key={obat.id}
                  onClick={() => tambahKeranjang(obat)}
                  disabled={disabled}
                  className={`
                    group relative bg-white rounded-xl overflow-hidden shadow-sm border transition-all duration-200
                    ${disabled 
                      ? 'opacity-60 cursor-not-allowed border-gray-200' 
                      : 'hover:shadow-lg hover:-translate-y-0.5 border-gray-100 cursor-pointer'
                    }
                  `}
                >
                  {isExpired && (
                    <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full z-10 font-medium">
                      Expired
                    </div>
                  )}
                  {isHabis && !isExpired && (
                    <div className="absolute top-2 right-2 bg-gray-500 text-white text-xs px-2 py-0.5 rounded-full z-10 font-medium">
                      Habis
                    </div>
                  )}
                  <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
                    {obat.foto ? (
                      <img src={obat.foto} alt={obat.nama_obat} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <span className="text-5xl"></span>
                    )}
                  </div>
                  <div className="p-2 text-left">
                    <p className="text-sm font-semibold text-gray-800 truncate">{obat.nama_obat}</p>
                    <p className="text-xs text-teal-600 font-bold mt-0.5">Rp {obat.harga_jual.toLocaleString('id-ID')}</p>
                    <p className="text-xs text-gray-400">Stok: {obat.stok} {obat.satuan}</p>
                  </div>
                </button>
              );
            })}
            {obatFiltered.length === 0 && (
              <div className="col-span-full text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Search size={24} className="text-gray-400" />
                </div>
                <p className="text-gray-400">Obat tidak ditemukan</p>
              </div>
            )}
          </div>
        </div>

        {/* Keranjang Belanja */}
        <div className="bg-white rounded-xl shadow-sm flex flex-col h-[calc(100vh-160px)] sticky top-4">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <ShoppingBag size={18} className="text-teal-600" />
              Keranjang Belanja
              {keranjang.length > 0 && (
                <span className="ml-auto text-xs bg-teal-50 text-teal-600 px-2 py-0.5 rounded-full">{keranjang.length} item</span>
              )}
            </h2>
          </div>

          {keranjang.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                <ShoppingBag size={32} className="text-gray-300" />
              </div>
              <p className="text-gray-400 text-sm">Keranjang masih kosong</p>
              <p className="text-xs text-gray-300 mt-1">Klik obat untuk menambah</p>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {keranjang.map((item) => (
                  <div key={item.obat_id} className="flex gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                      {item.foto ? (
                        <img src={item.foto} alt={item.nama_obat} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xl"></span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{item.nama_obat}</p>
                      <p className="text-xs text-teal-600 font-semibold">Rp {item.harga_jual.toLocaleString('id-ID')}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <button 
                          onClick={() => kurangKeranjang(item.obat_id)}
                          className="w-6 h-6 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-sm font-medium w-6 text-center">{item.jumlah}</span>
                        <button 
                          onClick={() => tambahKeranjang({ id: item.obat_id, ...item, stok: item.stok })}
                          className="w-6 h-6 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                        >
                          <Plus size={12} />
                        </button>
                        <button 
                          onClick={() => setKeranjang(keranjang.filter(k => k.obat_id !== item.obat_id))}
                          className="ml-auto text-red-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-800">Rp {(item.harga_jual * item.jumlah).toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total dan Pembayaran */}
              <div className="border-t border-gray-100 p-4 space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <span className="text-sm text-gray-600">Subtotal</span>
                  <span className="text-lg font-bold text-gray-800">Rp {total.toLocaleString('id-ID')}</span>
                </div>
                
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">Jumlah Bayar</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rp</span>
                    <input
                      type="number"
                      placeholder="0"
                      value={bayar}
                      onChange={(e) => setBayar(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                {bayar && (
                  <div className={`p-3 rounded-xl ${kembalian >= 0 ? 'bg-teal-50' : 'bg-red-50'}`}>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Kembalian</span>
                      <span className={`text-xl font-bold ${kembalian >= 0 ? 'text-teal-600' : 'text-red-600'}`}>
                        Rp {kembalian.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleBayar}
                  disabled={loading || keranjang.length === 0 || !bayar || parseInt(bayar) < total}
                  className="w-full bg-teal-600 from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 text-white font-semibold py-3 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <CreditCard size={18} />
                      Proses Pembayaran
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal Sukses dengan animasi */}
      {sukses && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl text-center transform animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-teal-600 from-teal-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <CheckCircle size={32} className="text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Transaksi Berhasil!</h2>
            <p className="text-sm text-gray-500 mb-4">Terima kasih telah berbelanja</p>
            <div className="bg-gray-50 rounded-xl p-3 mb-4 text-left">
              <div className="flex justify-between text-sm py-1">
                <span className="text-gray-500">Kode Transaksi</span>
                <span className="font-semibold text-gray-800">{sukses.kode_transaksi}</span>
              </div>
              <div className="flex justify-between text-sm py-1">
                <span className="text-gray-500">Total</span>
                <span className="font-bold text-teal-600">Rp {sukses.total.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-sm py-1">
                <span className="text-gray-500">Kembalian</span>
                <span className="font-bold text-teal-600">Rp {sukses.kembalian.toLocaleString('id-ID')}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => window.open(`/struk/${sukses.id}`, '_blank')}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <Printer size={16} />
                Cetak
              </button>
              <button
                onClick={() => setSukses(null)}
                className="flex-1 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-md"
              >
                Transaksi Baru
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}