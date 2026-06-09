import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';
import { Printer } from 'lucide-react';

export default function Struk() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/transaksi/${id}`)
      .then((res) => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-gray-500">Memuat struk...</p>
    </div>
  );

  if (!data) return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-red-500">Transaksi tidak ditemukan</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-8">
      {/* Tombol print - tidak ikut tercetak */}
      <div className="mb-4 flex gap-3 print:hidden">
        <button
          onClick={() => window.print()}
          className="bg-teal-600 hover:bg-teal-600 text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
        >
          <Printer size={15} />
          Save PDF
        </button>
        <button
          onClick={() => window.close()}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg text-sm font-medium"
        >
          Tutup
        </button>
      </div>

      {/* Struk */}
      <div className="bg-white w-80 p-6 shadow-lg rounded-lg print:shadow-none print:rounded-none print:w-full">
        {/* Header */}
        <div className="text-center mb-4">
          <h1 className="text-xl font-bold text-gray-800">FarmaCare</h1>
          <p className="text-xs text-gray-500">Apotek Kesehatan Anda</p>
          <p className="text-xs text-gray-500">Jl. Kesehatan No. 1</p>
        </div>

        <div className="border-t border-dashed border-gray-300 my-3"></div>

        {/* Info transaksi */}
        <div className="text-xs text-gray-600 space-y-1 mb-3">
          <div className="flex justify-between">
            <span>Kode</span>
            <span className="font-medium">{data.kode_transaksi}</span>
          </div>
          <div className="flex justify-between">
            <span>Kasir</span>
            <span className="font-medium">{data.User?.nama || '-'}</span>
          </div>
          <div className="flex justify-between">
            <span>Tanggal</span>
            <span className="font-medium">{new Date(data.createdAt).toLocaleString('id-ID')}</span>
          </div>
        </div>

        <div className="border-t border-dashed border-gray-300 my-3"></div>

        {/* Detail item */}
        <div className="space-y-2 mb-3">
          {data.DetailTransaksis?.map((item, i) => (
            <div key={i} className="text-xs">
              <p className="font-medium text-gray-800">{item.Obat?.nama_obat}</p>
              <div className="flex justify-between text-gray-600">
                <span>{item.jumlah} x Rp {item.harga_satuan.toLocaleString('id-ID')}</span>
                <span className="font-medium">Rp {item.subtotal.toLocaleString('id-ID')}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-dashed border-gray-300 my-3"></div>

        {/* Total */}
        <div className="text-sm space-y-1">
          <div className="flex justify-between font-bold text-gray-800">
            <span>Total</span>
            <span>Rp {data.total.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between text-gray-600 text-xs">
            <span>Bayar</span>
            <span>Rp {data.bayar.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between text-teal-600 font-bold text-sm">
            <span>Kembalian</span>
            <span>Rp {data.kembalian.toLocaleString('id-ID')}</span>
          </div>
        </div>

        <div className="border-t border-dashed border-gray-300 my-3"></div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-500 space-y-1">
          <p>Terima kasih telah berbelanja!</p>
          <p>Semoga lekas sembuh </p>
        </div>
      </div>
    </div>
  );
}