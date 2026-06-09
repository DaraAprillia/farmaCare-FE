import { useEffect, useState } from 'react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { 
  ShoppingCart, Package, Calendar, AlertTriangle, XCircle, 
  ArrowUpRight, ArrowDownRight, DollarSign, Activity 
} from 'lucide-react';
import api from '../../services/api';

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color, subtitle }) => {
  const colors = {
    teal: 'bg-teal-50 text-teal-600',
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
    green: 'bg-green-50 text-green-600'
  };
  
  return (
    <div className="group bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-11 h-11 ${colors[color]} rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 duration-300`}>
          <Icon size={20} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${trend > 0 ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
            {trend > 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </div>
  );
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Selamat Pagi');
    else if (hour < 18) setGreeting('Selamat Siang');
    else setGreeting('Selamat Malam');
    
    api.get('/transaksi/dashboard')
      .then((res) => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="relative">
        <div className="w-12 h-12 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-6 h-6 bg-teal-600 rounded-full animate-ping opacity-20" />
        </div>
      </div>
    </div>
  );

  const formatRupiah = (val) => `Rp ${(val || 0).toLocaleString('id-ID')}`;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-teal-600 from-teal-600 to-teal-500 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-teal-100 text-sm">{greeting}!</p>
            <h1 className="text-2xl font-bold mt-1">Selamat datang kembali!</h1>
            <p className="text-teal-100 text-sm mt-2">Berikut ringkasan aktivitas apotek Anda hari ini</p>
          </div>
          <div className="rounded-xl px-4 py-2 text-center">
            <span className="text-sm">{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Pendapatan Hari Ini" 
          value={formatRupiah(data?.total_pendapatan_hari_ini)} 
          icon={DollarSign} 
          color="teal"
        />
        <StatCard 
          title="Transaksi Hari Ini" 
          value={data?.jumlah_transaksi_hari_ini || 0} 
          icon={ShoppingCart} 
          color="blue"
          subtitle={`${data?.jumlah_transaksi_kemarin || 0} transaksi kemarin`}
        />
        <StatCard 
          title="Total Obat" 
          value={data?.total_obat || 0} 
          icon={Package} 
          color="purple"
          subtitle={`${data?.stok_menipis?.length || 0} obat perlu restock`}
        />
        <StatCard 
          title="Pendapatan Bulan Ini" 
          value={formatRupiah(data?.total_pendapatan_bulan_ini)} 
          icon={Calendar} 
          color="orange"
        />
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-sm font-semibold text-gray-800">Pendapatan 7 Hari Terakhir</p>
              <p className="text-xs text-gray-400 mt-0.5">Grafik pendapatan harian</p>
            </div>
            <div className="flex gap-2">
              <button className="text-xs px-3 py-1 rounded-lg bg-teal-50 text-teal-600 font-medium">Minggu</button>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data?.chart_data || []} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0D9488" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#0D9488" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="tanggal" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip 
                formatter={(value) => formatRupiah(value)} 
                labelFormatter={(label) => `${label}`}
                contentStyle={{ 
                  border: 'none', 
                  borderRadius: '12px', 
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)', 
                  fontSize: '12px',
                  padding: '8px 12px'
                }} 
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#0D9488" 
                strokeWidth={2.5}
                fill="url(#colorValue)"
                dot={{ fill: '#0D9488', r: 3, strokeWidth: 0 }} 
                activeDot={{ r: 5, fill: '#0D9488' }} 
                name="Pendapatan" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <Activity size={16} className="text-teal-600" />
            <p className="text-sm font-semibold text-gray-800">Ringkasan Transaksi</p>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm text-gray-600">Hari Ini</span>
              <span className="text-lg font-bold text-gray-800">{data?.jumlah_transaksi_hari_ini || 0}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm text-gray-600">Minggu Ini</span>
              <span className="text-lg font-bold text-teal-600">{data?.jumlah_transaksi_minggu_ini || 0}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-gray-600">Bulan Ini</span>
              <span className="text-lg font-bold text-teal-600">{data?.jumlah_transaksi_bulan_ini || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {data?.stok_menipis?.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-yellow-100 overflow-hidden hover:shadow-md transition-shadow">
            <div className="bg-teal-600 from-yellow-50 to-white p-4 border-b border-yellow-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle size={16} className="text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">Peringatan Stok Menipis</p>
                  <p className="text-xs text-yellow-600">{data.stok_menipis.length} obat perlu segera di-restock</p>
                </div>
              </div>
            </div>
            <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
              {data.stok_menipis.map((obat, i) => (
                <div key={i} className="flex justify-between items-center p-3 hover:bg-yellow-50/30 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{obat.nama_obat}</p>
                    <p className="text-xs text-gray-400">Sisa stok</p>
                  </div>
                  <span className="text-sm font-bold text-yellow-600 bg-yellow-50 px-3 py-1 rounded-full">{obat.stok} {obat.satuan}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {data?.obat_expired?.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-red-100 overflow-hidden hover:shadow-md transition-shadow">
            <div className="bg-teal-600 from-red-50 to-white p-4 border-b border-red-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                  <XCircle size={16} className="text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">Obat Kadaluarsa</p>
                  <p className="text-xs text-red-600">{data.obat_expired.length} obat sudah melewati masa berlaku</p>
                </div>
              </div>
            </div>
            <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
              {data.obat_expired.map((obat, i) => (
                <div key={i} className="flex justify-between items-center p-3 hover:bg-red-50/30 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{obat.nama_obat}</p>
                    <p className="text-xs text-red-400">
                      Exp: {new Date(obat.expired_date).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-red-600 bg-red-50 px-3 py-1 rounded-full">{obat.stok} tersisa</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}