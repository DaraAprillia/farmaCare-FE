import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Monitor, ClipboardList, Pill,
  Tag, Users, Menu, LogOut, ChevronRight
} from 'lucide-react';
import { getUser, logout } from '../utils/auth';

const allMenus = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'kasir'] },
  { path: '/kasir', label: 'Kasir', icon: Monitor, roles: ['kasir'] },
  { path: '/transaksi', label: 'Transaksi', icon: ClipboardList, roles: ['admin', 'kasir'] },
  { path: '/obat', label: 'Data Obat', icon: Pill, roles: ['admin'] },
  { path: '/kategori', label: 'Kategori', icon: Tag, roles: ['admin'] },
  { path: '/user', label: 'User', icon: Users, roles: ['admin'] },
];

export default function MainLayout({ children }) {
  const location = useLocation(); //di path nya ada tulisan lagi di halaman apa 
  const navigate = useNavigate(); //pindah halaman lewat code
  const user = getUser(); //mengambil data user yang sedang login
  const [sidebarOpen, setSidebarOpen] = useState(true); //mengatur sidebar terbuka atau tertutup
  const [mobileOpen, setMobileOpen] = useState(false); //sidebar di hp
  const [showUserMenu, setShowUserMenu] = useState(false); //Untuk membuka dropdown user

  const menus = allMenus.filter((m) => m.roles.includes(user?.role)); 

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileOpen(!mobileOpen);
    } else {
      setSidebarOpen(!sidebarOpen);
    }
  };

  return (
    <div className="flex h-screen  from-gray-50 to-gray-100">

      {/* Sidebar Desktop */}
      <aside className={`
        hidden lg:flex flex-col bg-white border-r border-gray-200 
        transition-all duration-300 shadow-xl z-30
        ${sidebarOpen ? 'w-64' : 'w-20'}
      `}>
        <div className="flex-1 flex flex-col overflow-y-auto">
          <div className="h-16 flex items-center px-5 border-b border-gray-100">
            <img src="/image.png" alt="FarmaCare" className="w-8 h-8 rounded-xl shadow-md" />
            {sidebarOpen && (
              <span className="ml-3 font-bold text-lg tracking-tight bg-teal-600 from-teal-600 to-teal-500 bg-clip-text text-transparent">
                FarmaCare
              </span>
            )}
          </div>

          {/* Menu */}
          <nav className="flex-1 py-6 px-3 space-y-1.5">
            {menus.map((menu) => {
              const active = location.pathname === menu.path;
              const Icon = menu.icon;
              return (
                <Link
                  key={menu.path}
                  to={menu.path}
                  className={`
                    group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium 
                    transition-all duration-200 relative overflow-hidden
                    ${active
                      ? 'bg-teal-600 text-white shadow-lg shadow-teal-600/20'
                      : 'text-gray-600 hover:bg-teal-50 hover:text-teal-600'
                    }
                  `}
                >
                  <Icon size={18} />
                  {sidebarOpen && <span>{menu.label}</span>}
                  {sidebarOpen && active && (
                    <ChevronRight size={14} className="ml-auto opacity-70" />
                  )}
                  {!sidebarOpen && (
                    <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                      {menu.label}
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* User info */}
          <div className="p-4 border-t border-gray-100">
            <div className="relative">
              <div className={`
                flex items-center gap-3 p-2 rounded-xl transition-all 
                ${sidebarOpen ? 'hover:bg-gray-50' : 'justify-center'}
              `}>
                <div className="relative">
                  <div className="w-9 h-9 rounded-full overflow-hidden">
                    {user?.foto ? (
                      <img src={user.foto} alt={user.nama} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full to-teal-700 flex items-center justify-center">
                        <span className="text-white text-sm font-bold">
                          {user?.nama?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                {sidebarOpen && (
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{user?.nama}</p>
                    <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                  </div>
                )}
              </div>

              {sidebarOpen && (
                <div className="mt-3 pt-2 border-t border-gray-100">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 py-2 px-2 rounded-lg transition-all duration-200 group"
                  >
                    <LogOut size={16} className="group-hover:rotate-180 transition-transform duration-300" />
                    <span>Keluar</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 lg:px-6 py-3 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-teal-600 transition-all duration-200 lg:flex hidden"
            >
              <Menu size={20} />
            </button>
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 lg:hidden"
            >
            </button>
          </div>
        
          <div className="flex items-center gap-3">
            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                <div className="w-7 h-7 rounded-full overflow-hidden">
                  {user?.foto ? (
                    <img
                      src={`${user.foto}?v=${user.updatedAt}`}
                      alt={user.nama}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-teal-600 from-teal-500 to-teal-700 flex items-center justify-center">
                      <span className="text-white text-xs font-bold">{user?.nama?.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                </div>
                <span className="text-sm font-medium text-gray-700 hidden sm:inline">{user?.nama}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}