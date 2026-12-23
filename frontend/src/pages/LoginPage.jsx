import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Crown, Lock, Mail } from 'lucide-react';

const LoginPage = () => {
  const { register, handleSubmit, setValue } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const user = await login(data.email, data.password);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'CUSTOMER') {
        navigate('/my-account');
      } else if (user.role === 'HOUSEKEEPING') {
        navigate('/dashboard/housekeeping');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email) => {
    setValue('email', email);
    setValue('password', 'password123');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-slate-900 text-amber-500 mb-3">
            <Crown className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Sign In to Barveen Hotels</h2>
          <p className="text-sm text-slate-500 mt-1">Access your reservations or staff portal</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                {...register('email', { required: true })}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                {...register('password', { required: true })}
                placeholder="••••••••"
                className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-amber-600 font-semibold hover:underline">
            Register as Guest
          </Link>
        </p>

        {/* Quick Demo Role Selector */}
        <div className="mt-6 pt-5 border-t border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 text-center">
            Demo Accounts (Password: password123)
          </p>
          <div className="flex flex-wrap gap-1.5 justify-center">
            {[
              { label: 'Admin', email: 'admin@hotel.com' },
              { label: 'Manager', email: 'manager@hotel.com' },
              { label: 'Reception', email: 'reception@hotel.com' },
              { label: 'Housekeeping', email: 'housekeeping@hotel.com' },
              { label: 'Customer', email: 'customer@hotel.com' }
            ].map((demo) => (
              <button
                key={demo.label}
                type="button"
                onClick={() => fillDemo(demo.email)}
                className="px-2.5 py-1 text-xs font-medium bg-slate-100 hover:bg-amber-50 hover:text-amber-700 text-slate-700 rounded-md border border-slate-200 transition-colors"
              >
                {demo.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
