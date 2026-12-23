import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Crown, User, LogOut, LayoutDashboard } from 'lucide-react';

const PublicLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isStaff = user && ['ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING'].includes(user.role);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-slate-900 text-white sticky top-0 z-40 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Barveen Logo" className="h-10 w-10 rounded-lg object-cover" />
            <span className="font-bold text-lg tracking-wider">BARVEEN</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <Link to="/" className="hover:text-amber-400 transition-colors">
              Home
            </Link>
            <Link to="/rooms" className="hover:text-amber-400 transition-colors">
              Rooms & Suites
            </Link>
            {user?.role === 'CUSTOMER' && (
              <Link to="/my-account" className="hover:text-amber-400 transition-colors">
                My Bookings
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                {isStaff ? (
                  <Link
                    to={user.role === 'HOUSEKEEPING' ? '/dashboard/housekeeping' : '/dashboard'}
                    className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                ) : (
                  <Link
                    to="/my-account"
                    className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white px-3.5 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    <User className="h-4 w-4 text-amber-400" />
                    <span className="hidden sm:inline">{user.name}</span>
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-300 hover:text-red-400 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-300 hover:text-white px-3 py-2"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-slate-900 text-slate-400 py-10 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Barveen Logo" className="h-9 w-9 rounded-md object-cover" />
            <span className="font-semibold text-white">Barveen Rooms and Hotels</span>
          </div>
          <p className="text-sm">
            100 Royal Boulevard, Downtown District • +91 9499925086
          </p>
          <p className="text-xs">
            © {new Date().getFullYear()} Barveen Rooms and Hotels. Built by <span className="text-amber-400 font-semibold">Taufeeq Rahman</span>.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
