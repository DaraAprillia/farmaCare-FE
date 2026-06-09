import { useEffect, useState } from 'react';
import { FileSpreadsheet, FileText, Eye, Upload } from 'lucide-react';
import api from '../../services/api';

export default function Transaksi() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    api.get('/transaksi')
      .then((res) => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleExport = async (type) => {
    try {
      const res = await api.get(`/export/transaksi/${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `laporan-transaksi.${type === 'excel' ? 'xlsx' : 'pdf'}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) { alert('Gagal export'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Riwayat Transaksi</h1>
          <p className="text-sm text-gray-400 mt-0.5">{data.length} transaksi tercatat</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => handleExport('excel')} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
            <Upload size={16} /> Export Excel
          </button>
          <button onClick={() => handleExport('pdf')} className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
            <FileText size={16} /> Export PDF
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {['No', 'Kode', 'Kasir', 'Total', 'Bayar', 'Kembalian', 'Status', 'Tanggal', 'Aksi'].map((h) => (
                <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={9} className="text-center py-12 text-gray-400 text-sm">Memuat data...</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={9} className="text-center py-12 text-gray-400 text-sm">Belum ada transaksi</td></tr>
            ) : data.map((item, index) => (
              <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-4 text-gray-400">{index + 1}</td>
                <td className="px-5 py-4 font-semibold text-gray-800">{item.kode_transaksi}</td>
                <td className="px-5 py-4 text-gray-600">{item.User?.nama || '-'}</td>
                <td className="px-5 py-4 font-medium text-gray-800">Rp {item.total.toLocaleString('id-ID')}</td>
                <td className="px-5 py-4 text-gray-600">Rp {item.bayar.toLocaleString('id-ID')}</td>
                <td className="px-5 py-4 text-gray-600">Rp {item.kembalian.toLocaleString('id-ID')}</td>
                <td className="px-5 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${item.status === 'selesai' ? 'bg-teal-50 text-teal-700' : 'bg-red-50 text-red-600'}`}>
                    {item.status}
                  </span>
                </td>
                <td className="px-5 py-4 text-gray-500 text-xs">{new Date(item.createdAt).toLocaleString('id-ID')}</td>
                <td className="px-5 py-4">
                  <button onClick={() => setDetail(item)} className="flex items-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors">
                     Detail
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-base font-bold text-gray-800 mb-1">Detail Transaksi</h2>
            <p className="text-xs text-gray-400 mb-4">{detail.kode_transaksi}</p>
            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
              {detail.DetailTransaksis?.map((d, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{d.Obat?.nama_obat}</p>
                    <p className="text-xs text-gray-400">{d.jumlah} x Rp {d.harga_satuan.toLocaleString('id-ID')}</p>
                  </div>
                  <p className="text-sm font-bold text-gray-700">Rp {d.subtotal.toLocaleString('id-ID')}</p>
                </div>
              ))}
            </div>
            <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
              <div className="flex justify-between text-sm font-bold text-gray-800">
                <span>Total</span><span>Rp {detail.total.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Bayar</span><span>Rp {detail.bayar.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-teal-600">
                <span>Kembalian</span><span>Rp {detail.kembalian.toLocaleString('id-ID')}</span>
              </div>
            </div>
            <button onClick={() => setDetail(null)} className="mt-4 w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl text-sm font-medium transition-colors">
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}