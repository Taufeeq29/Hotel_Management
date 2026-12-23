import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { LogIn, LogOut } from 'lucide-react';

const AllocationsPage = () => {
  const [allocations, setAllocations] = useState([]);
  const [pendingBookings, setPendingBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [aRes, bRes] = await Promise.all([
        api.get('/allocations'),
        api.get('/bookings', { params: { status: 'Confirmed' } })
      ]);
      setAllocations(aRes.data.data || []);
      setPendingBookings(bRes.data.data || []);
    } catch {
      toast.error('Failed to load allocations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCheckIn = async (booking) => {
    try {
      await api.post('/allocations', {
        bookingId: booking._id,
        roomId: booking.room?._id,
        action: 'CheckIn',
        notes: 'Checked in at front desk'
      });
      toast.success(`Guest checked into Room ${booking.room?.roomNumber}`);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async (allocationId) => {
    try {
      await api.put(`/allocations/${allocationId}`, { status: 'Checked Out' });
      toast.success('Guest checked out. Housekeeping notified!');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Check-out failed');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Room Allocation &amp; Check-In / Out</h2>
        <p className="text-sm text-slate-500">
          Assign rooms, perform guest check-ins, and trigger housekeeping upon check-out
        </p>
      </div>

      {/* Ready for Check-In */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 mb-4">Confirmed Reservations Ready for Check-In</h3>
        {loading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : pendingBookings.length === 0 ? (
          <p className="text-sm text-slate-500">No confirmed reservations waiting for check-in.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingBookings.map((b) => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const checkIn = new Date(b.checkInDate);
              checkIn.setHours(0, 0, 0, 0);
              const canCheckIn = today >= checkIn;

              return (
                <div key={b._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-900">{b.bookingId} • {b.customer?.name}</p>
                    <p className="text-xs text-slate-600 mt-1">
                      Room {b.room?.roomNumber} ({b.roomCategory})
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {new Date(b.checkInDate).toLocaleDateString()} → {new Date(b.checkOutDate).toLocaleDateString()}
                    </p>
                    {!canCheckIn && (
                      <p className="text-[11px] text-amber-700 font-medium mt-1.5">
                        Check-in allowed only on {new Date(b.checkInDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleCheckIn(b)}
                    disabled={!canCheckIn}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-semibold py-2 rounded-lg flex items-center justify-center gap-1.5"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    {canCheckIn ? 'Check-In Guest' : 'Scheduled for Later'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Active & Past Allocations */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-bold text-slate-900">Allocation &amp; Stay History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-xs">
              <tr>
                <th className="px-6 py-3">Booking</th>
                <th className="px-6 py-3">Guest</th>
                <th className="px-6 py-3">Room</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allocations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    No allocations recorded yet.
                  </td>
                </tr>
              ) : (
                allocations.map((a) => (
                  <tr key={a._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-semibold">{a.booking?.bookingId}</td>
                    <td className="px-6 py-4">{a.booking?.customer?.name}</td>
                    <td className="px-6 py-4">Room {a.room?.roomNumber}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                        {a.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {a.status === 'Checked In' && (
                        <button
                          onClick={() => handleCheckOut(a._id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          Check-Out
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AllocationsPage;
