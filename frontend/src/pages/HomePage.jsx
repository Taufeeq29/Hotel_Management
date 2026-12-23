import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Users, Search, Star, ShieldCheck, Wifi, Coffee } from 'lucide-react';

const HomePage = () => {
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (checkIn) params.append('checkInDate', checkIn);
    if (checkOut) params.append('checkOutDate', checkOut);
    if (guests) params.append('guests', guests);
    navigate(`/rooms?${params.toString()}`);
  };

  const categories = [
    {
      name: 'Standard',
      price: '$150',
      image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80',
      desc: 'Refined comfort with plush bedding and modern workspace.'
    },
    {
      name: 'Deluxe',
      price: '$240',
      image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
      desc: 'Spacious king rooms with private balconies and city views.'
    },
    {
      name: 'Suite',
      price: '$420',
      image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80',
      desc: 'Executive suites with separate living areas and soaking tubs.'
    },
    {
      name: 'Premium',
      price: '$650',
      image: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80',
      desc: 'Presidential-grade penthouses with private terraces & concierge.'
    }
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-slate-900 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1600&q=80')"
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold tracking-wider uppercase mb-4">
              Welcome to Barveen Rooms &amp; Hotels
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
              Timeless Luxury &amp; Unmatched Hospitality
            </h1>
            <p className="mt-4 text-lg text-slate-200">
              Experience world-class accommodations, bespoke concierge service, and serene elegance in the heart of the city.
            </p>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-10 bg-white rounded-2xl p-4 sm:p-6 shadow-2xl text-slate-900 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end max-w-5xl"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">
                Check-In Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="date"
                  min={today}
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">
                Check-Out Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="date"
                  min={checkIn || today}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">
                Guests
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                >
                  {[1, 2, 3, 4].map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2.5 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Search className="h-4 w-4" />
              <span>Check Availability</span>
            </button>
          </form>
        </div>
      </section>

      {/* Room Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-slate-900">Accommodations &amp; Suites</h2>
          <p className="mt-2 text-slate-600">
            Thoughtfully designed spaces tailored for relaxation, business, and unforgettable stays.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.name}
              onClick={() => navigate(`/rooms?category=${cat.name}`)}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-200 transition-all cursor-pointer"
            >
              <div className="h-48 overflow-hidden relative">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 right-3 bg-slate-900/80 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                  From {cat.price}/night
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-bold text-slate-900">{cat.name}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{cat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Amenities */}
      <section className="bg-white border-t border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <Star className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-900">5-Star Concierge</h4>
              <p className="text-sm text-slate-600 mt-1">24/7 personalized guest assistance.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <Wifi className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-900">High-Speed Wi-Fi</h4>
              <p className="text-sm text-slate-600 mt-1">Complimentary fiber internet in all suites.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <Coffee className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-900">Fine Dining</h4>
              <p className="text-sm text-slate-600 mt-1">In-room dining &amp; rooftop restaurant.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-900">Instant Confirmation</h4>
              <p className="text-sm text-slate-600 mt-1">Real-time availability &amp; secure booking.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
