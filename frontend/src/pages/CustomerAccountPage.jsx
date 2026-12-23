import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Calendar, Download, XCircle, User } from 'lucide-react';

const CustomerAccountPage = () => {
  const { user, setUser } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [bRes, iRes] = await Promise.all([api.get('/bookings'), api.get('/invoices')]);
      setBookings(bRes.data.data || []);
      setInvoices(iRes.data.data || []);
    } catch {
      toast.error('Failed to load account data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      await api.patch(`/bookings/${id}/cancel`);
      toast.success('Reservation cancelled');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cannot cancel booking');
    }
  };

  const handleDownloadPDF = async (invoiceId, invoiceNumber) => {
    try {
      const response = await api.get(`/invoices/${invoiceId}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Invoice-${invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      toast.error('Failed to download PDF');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/profile', { name, phone });
      setUser(data.data);
      localStorage.setItem('hms_user', JSON.stringify(data.data));
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">My Account</h1>
        <p className="text-slate-600 mt-1">Manage your reservations, invoices, and profile details.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Bookings & Invoices */}
        <div className="lg:col-span-2 space-y-8">
          {/* Bookings */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-amber-600" />
              My Reservations
            </h2>

            {loading ? (
              <p className="text-sm text-slate-500">Loading reservations...</p>
            ) : bookings.length === 0 ? (
              <p className="text-sm text-slate-500">You have no reservations yet.</p>
            ) : (
              <div className="space-y-4">
                {bookings.map((b) => (
                  <div
                    key={b._id}
                    className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{b.bookingId}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                          {b.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">
                        {b.roomCategory} • Room {b.room?.roomNumber} • {b.guests} Guest(s)
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {new Date(b.checkInDate).toLocaleDateString()} →{' '}
                        {new Date(b.checkOutDate).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-bold text-slate-900">${b.totalAmount}</span>
                      {['Pending', 'Confirmed'].includes(b.status) && (
                        <button
                          onClick={() => handleCancelBooking(b._id)}
                          className="text-xs text-red-600 hover:text-red-700 font-medium flex items-center gap-1 border border-red-200 px-2.5 py-1.5 rounded-lg"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Invoices */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">My Invoices</h2>
            {invoices.length === 0 ? (
              <p className="text-sm text-slate-500">No invoices available.</p>
            ) : (
              <div className="space-y-3">
                {invoices.map((inv) => (
                  <div
                    key={inv._id}
                    className="p-4 rounded-xl border border-slate-200 flex justify-between items-center"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{inv.invoiceNumber}</p>
                      <p className="text-xs text-slate-500">
                        Total: ${inv.totalAmount} • Paid: ${inv.paidAmount} • Status: {inv.status}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDownloadPDF(inv._id, inv.invoiceNumber)}
                      className="flex items-center gap-1.5 text-xs font-semibold bg-slate-900 text-white px-3 py-2 rounded-lg hover:bg-slate-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PDF
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Profile */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-fit">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <User className="h-5 w-5 text-amber-600" />
            Profile Settings
          </h2>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-sm text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 rounded-lg text-sm transition-colors"
            >
              Save Changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CustomerAccountPage;
