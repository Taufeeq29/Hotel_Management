import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Users, Check, Calendar, X } from 'lucide-react';

const RoomsPublicPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const today = new Date().toISOString().split('T')[0];

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkInDate, setCheckInDate] = useState(searchParams.get('checkInDate') || '');
  const [checkInTime, setCheckInTime] = useState('14:00');
  const [checkOutDate, setCheckOutDate] = useState(searchParams.get('checkOutDate') || '');
  const [checkOutTime, setCheckOutTime] = useState('11:00');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 1);

  const [selectedRoom, setSelectedRoom] = useState(null);
  const [specialRequests, setSpecialRequests] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Pay at Hotel (Card/Cash/UPI)');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [showNoRoomsModal, setShowNoRoomsModal] = useState(false);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      let res;
      if (checkInDate && checkOutDate) {
        res = await api.get('/rooms/availability', {
          params: { checkInDate, checkOutDate, category: category || undefined, guests }
        });
      } else {
        res = await api.get('/rooms', {
          params: { category: category || undefined }
        });
      }
      const foundRooms = res.data.data || [];
      setRooms(foundRooms);
      if (checkInDate && checkOutDate && foundRooms.length === 0) {
        setShowNoRoomsModal(true);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [category]);

  // Remind customer if they leave while checking availability
  useEffect(() => {
    const hasActiveSearch = Boolean(checkInDate || checkOutDate || selectedRoom);
    const handleBeforeUnload = (e) => {
      if (hasActiveSearch) {
        e.preventDefault();
        e.returnValue = 'You have an unfinished room availability check. Continue to complete your reservation!';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [checkInDate, checkOutDate, selectedRoom]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRooms();
  };

  const calculateNights = () => {
    if (!checkInDate || !checkOutDate) return 1;
    const diff = new Date(checkOutDate) - new Date(checkInDate);
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const handleBookRoom = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to book a room');
      navigate('/login');
      return;
    }
    if (!checkInDate || !checkOutDate) {
      toast.error('Please select check-in and check-out dates');
      return;
    }
    setBookingLoading(true);
    try {
      await api.post('/bookings', {
        roomId: selectedRoom._id,
        checkInDate: `${checkInDate}T${checkInTime}`,
        checkOutDate: `${checkOutDate}T${checkOutTime}`,
        guests,
        specialRequests: `${specialRequests ? specialRequests + ' | ' : ''}Payment Preference: ${paymentMethod}`
      });
      toast.success('Reservation created successfully!');
      setSelectedRoom(null);
      navigate('/my-account');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Rooms &amp; Suites</h1>
        <p className="text-slate-600 mt-1">Find your ideal accommodation for an unforgettable stay.</p>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleSearch}
        className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 items-end mb-8"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Check-In Date</label>
          <input
            type="date"
            min={today}
            value={checkInDate}
            onChange={(e) => setCheckInDate(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Check-In Time</label>
          <input
            type="time"
            value={checkInTime}
            onChange={(e) => setCheckInTime(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Check-Out Date</label>
          <input
            type="date"
            min={checkInDate || today}
            value={checkOutDate}
            onChange={(e) => setCheckOutDate(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Check-Out Time</label>
          <input
            type="time"
            value={checkOutTime}
            onChange={(e) => setCheckOutTime(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
          >
            <option value="">All Categories</option>
            <option value="Standard">Standard</option>
            <option value="Deluxe">Deluxe</option>
            <option value="Suite">Suite</option>
            <option value="Premium">Premium</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Guests</label>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'Guest' : 'Guests'}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors"
        >
          Search Availability
        </button>
      </form>

      {/* Room Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-amber-600" />
        </div>
      ) : rooms.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-500">No rooms match your criteria. Try adjusting your dates or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <div
              key={room._id}
              className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg border border-slate-200 flex flex-col transition-all"
            >
              <div className="h-52 relative overflow-hidden bg-slate-200">
                <img
                  src={
                    room.images?.[0] ||
                    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80'
                  }
                  alt={`Room ${room.roomNumber}`}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 bg-slate-900/85 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                  {room.category} • Room {room.roomNumber}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Users className="h-3.5 w-3.5" />
                    <span>Up to {room.capacity} Guests • Floor {room.floor}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-slate-900">${room.pricePerNight}</span>
                    <span className="text-xs text-slate-500">/night</span>
                  </div>
                </div>

                <p className="text-sm text-slate-600 line-clamp-2 mb-4">{room.description}</p>

                <div className="flex flex-wrap gap-1.5 mb-5">
                  {room.facilities?.slice(0, 4).map((fac) => (
                    <span
                      key={fac}
                      className="inline-flex items-center gap-1 text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                    >
                      <Check className="h-3 w-3 text-amber-600" />
                      {fac}
                    </span>
                  ))}
                </div>

                <div className="mt-auto">
                  <button
                    onClick={() => setSelectedRoom(room)}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
                  >
                    Reserve Room
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {selectedRoom && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                Reserve {selectedRoom.category} (Room {selectedRoom.roomNumber})
              </h3>
              <button onClick={() => setSelectedRoom(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleBookRoom} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Check-In</label>
                  <input
                    type="date"
                    required
                    min={today}
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Check-Out</label>
                  <input
                    type="date"
                    required
                    min={checkInDate || today}
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Guests</label>
                <input
                  type="number"
                  min={1}
                  max={selectedRoom.capacity}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  <option value="Pay at Hotel (Card/Cash/UPI)">Pay at Hotel (Card / Cash / UPI)</option>
                  <option value="Card at Desk">Card at Front Desk</option>
                  <option value="UPI at Desk">UPI at Front Desk</option>
                  <option value="Cash on Arrival">Cash on Arrival</option>
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  Manual payment is recorded at the front desk upon check-in or check-out.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Special Requests</label>
                <textarea
                  rows={2}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Early check-in, extra pillows, etc."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between items-center">
                <div className="text-xs text-slate-600">
                  <Calendar className="h-3.5 w-3.5 inline mr-1" />
                  {calculateNights()} Night(s) × ${selectedRoom.pricePerNight}
                </div>
                <div className="text-lg font-bold text-slate-900">
                  ${calculateNights() * selectedRoom.pricePerNight}
                </div>
              </div>

              <button
                type="submit"
                disabled={bookingLoading}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-50"
              >
                {bookingLoading ? 'Confirming...' : 'Confirm Reservation'}
              </button>
            </form>
          </div>
        </div>
      )}
      {/* No Rooms Available Popup Modal */}
      {showNoRoomsModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
            <h3 className="text-lg font-bold text-slate-900 mb-2">No Rooms Available</h3>
            <p className="text-sm text-slate-600 mb-5">
              No rooms are available for the selected date and time. Please change your check-in/check-out date or time and try again.
            </p>
            <button
              onClick={() => setShowNoRoomsModal(false)}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2.5 rounded-xl text-sm"
            >
              Change Date / Time
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomsPublicPage;
