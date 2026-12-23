import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Crown, CheckCircle2, Eye, EyeOff } from 'lucide-react';

const COUNTRY_CODES = [
  { code: '+1', label: '🇺🇸 +1' },
  { code: '+91', label: '🇮🇳 +91' },
  { code: '+44', label: '🇬🇧 +44' },
  { code: '+61', label: '🇦🇺 +61' },
  { code: '+971', label: '🇦🇪 +971' },
  { code: '+49', label: '🇩🇪 +49' },
  { code: '+33', label: '🇫🇷 +33' },
  { code: '+81', label: '🇯🇵 +81' }
];

const RegisterPage = () => {
  const { register: formRegister, handleSubmit, watch } = useForm();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [countryCode, setCountryCode] = useState('+1');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const phoneValue = watch('phone');

  const handleSendOtp = () => {
    if (!phoneValue || phoneValue.trim().length < 6) {
      toast.error('Please enter a valid phone number first');
      return;
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setOtpSent(true);
    setPhoneVerified(false);
    toast.success(`Demo OTP sent to ${countryCode} ${phoneValue}: ${code}`, { duration: 6000 });
  };

  const handleVerifyOtp = () => {
    if (otpInput.trim() === generatedOtp) {
      setPhoneVerified(true);
      toast.success('Phone number verified!');
    } else {
      toast.error('Invalid OTP. Please try again.');
    }
  };

  const onSubmit = async (data) => {
    if (!phoneVerified) {
      toast.error('Please verify your phone number with OTP first');
      return;
    }
    setLoading(true);
    try {
      await register({
        ...data,
        phone: `${countryCode} ${data.phone}`
      });
      toast.success('Registration successful! Welcome to Barveen Rooms and Hotels.');
      navigate('/my-account');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-slate-900 text-amber-500 mb-3">
            <Crown className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Create Guest Account</h2>
          <p className="text-sm text-slate-500 mt-1">Book rooms and manage your stays effortlessly</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              {...formRegister('name', { required: true })}
              placeholder="Sophia Laurent"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              {...formRegister('email', { required: true })}
              placeholder="sophia@example.com"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
            <div className="flex gap-2">
              <select
                value={countryCode}
                onChange={(e) => {
                  setCountryCode(e.target.value);
                  setPhoneVerified(false);
                }}
                className="px-2.5 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                {...formRegister('phone', {
                  required: true,
                  onChange: () => setPhoneVerified(false)
                })}
                placeholder="5550199"
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={phoneVerified}
                className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg disabled:opacity-50 whitespace-nowrap"
              >
                {phoneVerified ? 'Verified' : otpSent ? 'Resend' : 'Send OTP'}
              </button>
            </div>

            {otpSent && !phoneVerified && (
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  className="flex-1 px-3 py-1.5 border border-amber-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg"
                >
                  Verify OTP
                </button>
              </div>
            )}

            {phoneVerified && (
              <p className="mt-1.5 text-xs text-emerald-600 font-medium flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Phone number verified
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                {...formRegister('password', { required: true, minLength: 6 })}
                placeholder="Minimum 6 characters"
                className="w-full px-3 pr-10 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !phoneVerified}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="text-amber-600 font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
