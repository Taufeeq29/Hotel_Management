import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  LayoutDashboard,
  BedDouble,
  CalendarCheck,
  KeyRound,
  Users,
  Receipt,
  Sparkles,
  UserCog,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  Crown
} from 'lucide-react';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const { data } = await api.get('/settings/notifications');
        setNotifications(data.data || []);
      } catch {
        // ignore
      }
    };
    fetchNotifications();
  }, [location.pathname]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markRead = async (id) => {
    try {
      await api.patch(`/settings/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      // ignore
    }
  };

  const navItems = [
    {
      label: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      roles: ['ADMIN', 'MANAGER', 'RECEPTIONIST']
    },
    {
      label: 'Rooms',
      path: '/dashboard/rooms',
      icon: BedDouble,
      roles: ['ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING']
    },
    {
      label: 'Bookings',
      path: '/dashboard/bookings',
      icon: CalendarCheck,
      roles: ['ADMIN', 'MANAGER', 'RECEPTIONIST']
    },
    {
      label: 'Room Allocation',
      path: '/dashboard/allocations',
      icon: KeyRound,
      roles: ['ADMIN', 'MANAGER', 'RECEPTIONIST']
    },
    {
      label: 'Customers',
      path: '/dashboard/customers',
      icon: Users,
      roles: ['ADMIN', 'MANAGER', 'RECEPTIONIST']
    },
    {
      label: 'Billing & Payments',
      path: '/dashboard/billing',
      icon: Receipt,
      roles: ['ADMIN', 'MANAGER', 'RECEPTIONIST']
    },
    {
      label: 'Housekeeping',
      path: '/dashboard/housekeeping',
      icon: Sparkles,
      roles: ['ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING']
    },
    {
      label: 'Staff & Users',
      path: '/dashboard/users',
      icon: UserCog,
      roles: ['ADMIN']
    },
    {
      label: 'Hotel Settings',
      path: '/dashboard/settings',
      icon: Settings,
      roles: ['ADMIN']
    }
  ].filter((item) => item.roles.includes(user?.role));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-200 ease-in-out flex flex-col ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Barveen Logo" className="h-10 w-10 rounded-lg object-cover" />
            <span className="font-bold text-base tracking-wide">BARVEEN HOTELS</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-slate-800/80">
          <p className="text-xs uppercase tracking-wider text-slate-400">Logged in as</p>
          <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
          <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
            {user?.role}
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-red-500/10 hover:text-red-400 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-semibold text-slate-800 hidden sm:block">
              Hotel Management Portal
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotif(!showNotif)}
                className="relative p-2 rounded-full text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 h-4 w-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotif && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                    <span className="font-semibold text-sm text-slate-800">Notifications</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">{unreadCount} unread</span>
                      <button
                        onClick={() => setShowNotif(false)}
                        className="text-slate-400 hover:text-slate-700"
                        aria-label="Close notifications"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-sm text-slate-500 text-center">No notifications</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          onClick={() => markRead(n._id)}
                          className={`p-3 cursor-pointer hover:bg-slate-50 transition-colors ${
                            !n.isRead ? 'bg-amber-50/50' : ''
                          }`}
                        >
                          <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                          <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/"
              className="text-xs font-medium text-slate-600 hover:text-amber-600 border border-slate-200 px-3 py-1.5 rounded-lg"
            >
              Public Site
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
