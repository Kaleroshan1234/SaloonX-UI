import Image from 'next/image';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/router';

export default function ProfilePage() { 
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('profile');
  const router = useRouter();

  useEffect(() => {
    if (router.query.tab === 'bookings') {
      setActiveTab('bookings');
    }
  }, [router.query.tab]);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5001/api/booking/my-bookings", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setBookings(res.data.bookings || []);
      } catch (err) {
        console.error("Error fetching bookings:", err);
      }
    };
    fetchBookings();
  }, []);

  const handleRate = async (bookingId, rating, review) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(`http://localhost:5001/api/booking/rate/${bookingId}`, {
        rating,
        review
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Rating submitted! Thank you.");
      // Refresh bookings
      const res = await axios.get("http://localhost:5001/api/booking/my-bookings", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(res.data.bookings || []);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit rating");
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      {/* Banner */}
      <div className="relative">
        <Image
          src="/images/img.png"
          alt="Salon Banner"
          width={1920}
          height={400}
          className="w-full h-64 object-cover opacity-60"
        />
        {/* Avatar */}
        <div className="absolute inset-x-0 -bottom-12 flex flex-col items-center">
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white bg-white">
            <Image
              src="/user.jpg"
              alt="User Avatar"
              width={96}
              height={96}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png" }}
            />
          </div>
        </div>
      </div>

      <section className="bg-white text-black pt-20 pb-20 px-4 min-h-[600px]">
        <div className="flex flex-col items-center mb-10">
          <p className="text-2xl font-bold font-poppins">{user?.name}</p>
          <div className="flex gap-6 mt-4">
            <button 
              onClick={() => setActiveTab('profile')}
              className={`pb-2 px-4 font-semibold ${activeTab === 'profile' ? 'border-b-2 border-[#BB23DA] text-[#BB23DA]' : 'text-gray-500'}`}
            >
              Profile Settings
            </button>
            <button 
              onClick={() => setActiveTab('bookings')}
              className={`pb-2 px-4 font-semibold ${activeTab === 'bookings' ? 'border-b-2 border-[#BB23DA] text-[#BB23DA]' : 'text-gray-500'}`}
            >
              My Bookings
            </button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          {activeTab === 'profile' ? (
            <div className="bg-gray-50 p-8 rounded-xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold mb-6">Account Information</h2>
              <form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Full Name</label>
                    <input type="text" defaultValue={user?.name} className="w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-[#BB23DA] outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Email Address</label>
                    <input type="email" defaultValue={user?.email} className="w-full border px-4 py-3 rounded-lg bg-gray-100" readOnly />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Phone Number</label>
                    <input type="text" defaultValue={user?.phone_number} className="w-full border px-4 py-3 rounded-lg" />
                  </div>
                </div>
                <button className="bg-[#BB23DA] text-white px-8 py-3 rounded-lg font-bold hover:bg-[#a01fc0] transition-colors mt-4">
                  Save Changes
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                  <p className="text-gray-500 font-medium">No bookings found yet.</p>
                </div>
              ) : (
                bookings.map((booking) => (
                  <div key={booking.id} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-[#353535]">{booking.service_name}</h3>
                        <p className="text-[#6D6D6D] font-medium mt-1">Salon: {booking.salon?.salonName || "SalonX Partner"}</p>
                        <div className="flex gap-4 mt-2 text-sm text-gray-500">
                          <span>📅 {booking.date}</span>
                          <span>⏰ {booking.time_slot}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-3">
                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                          booking.status === 'completed' ? 'bg-green-100 text-green-700' :
                          booking.status === 'accepted' ? 'bg-blue-100 text-blue-700' :
                          booking.status === 'rejected' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {booking.status === 'pending' ? 'Waiting for Approval' : 
                           booking.status === 'accepted' ? 'Approved' : 
                           booking.status}
                        </span>
                        
                        {booking.status === 'completed' && !booking.rating && (
                          <div className="flex flex-col items-end gap-2 mt-2">
                             <div className="flex gap-1">
                               {[1,2,3,4,5].map(num => (
                                 <button 
                                   key={num} 
                                   onClick={() => {
                                     const review = prompt("Write a short review (optional):");
                                     handleRate(booking.id, num, review);
                                   }}
                                   className="text-2xl hover:scale-125 transition-transform"
                                 >
                                   ⭐
                                 </button>
                               ))}
                             </div>
                             <span className="text-xs text-gray-400 font-medium">Rate this service</span>
                          </div>
                        )}
                        {booking.rating && (
                          <div className="flex items-center gap-1 mt-2 text-[#FFC64A]">
                            <span className="text-sm font-bold text-gray-600 mr-1">You rated:</span>
                            {[...Array(booking.rating)].map((_, i) => <span key={i}>⭐</span>)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
