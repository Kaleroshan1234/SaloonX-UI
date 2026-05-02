import AppointmentDetailsPopup from "./AppointmentDetailsPopup";
import axios from "axios";
import React, { useState, useEffect, useCallback } from 'react';
import useSocketEvents from "@/hooks/useSocketEvents";

// Single Appointment Card Component
const AppointmentCard = ({ id, name, service_name, barber, time_slot, date, service_charge, platform_fee, gst, total }) => {

  const [showPopup, setShowPopup] = useState(false);

  return (
    <div className="w-[83vw] bg-white border border-[#B4B4B4] shadow-sm rounded-[0.7vw] px-[1vw] flex items-center justify-between mb-[1.5vw]">
      {/* ID */}
      <div className="w-[5%] text-center">
        <p className="text-[#353535] font-semibold text-[1vw]">{id}.</p>
      </div>

      {/* Name */}
      <div className="w-[20%] text-center">
        <p className="text-[#A0A0A0] text-[0.9vw] leading-[3vw]">Name</p>
        <p className="text-[#353535] font-semibold text-[1vw] leading-[3vw]">{name}</p>
      </div>

      {/* Service */}
      <div className="w-[15%] text-center">
        <p className="text-[#A0A0A0] text-[0.9vw] leading-[3vw]">Service</p>
        <p className="text-[#353535] font-semibold text-[1vw] leading-[3vw]">{service_name}</p>
      </div>

      {/* Barber */}
      <div className="w-[10%] text-center">
        <p className="text-[#A0A0A0] text-[0.9vw] leading-[3vw]">Barber</p>
        <p className="text-[#353535] font-semibold text-[1vw] leading-[3vw]">{barber || "Not assigned"}</p>
      </div>

      {/* Time */}
      <div className="w-[20%] text-center">
        <p className="text-[#A0A0A0] text-[0.9vw] leading-[3vw]">Time</p>
        <p className="text-[#353535] font-semibold text-[1vw] leading-[3vw]">{time_slot}</p>
      </div>

      {/* Date */}
      <div className="w-[15%] text-center">
        <p className="text-[#A0A0A0] text-[0.9vw] leading-[3vw]">Date</p>
        <p className="text-[#353535] font-semibold text-[1vw] leading-[3vw]">{date}</p>
      </div>

      {/* Action Button */}
      <div className="w-[10vw] flex justify-center">
        <button  
          onClick={() => setShowPopup(true)}
          className="px-[2.2vw] py-[0.9vw] bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white font-semibold text-[0.9vw] rounded-[0.35vw]"
        >
          View Details
        </button>
      </div>
      <AppointmentDetailsPopup
        isOpen={showPopup}
        onClose={() => setShowPopup(false)}
        booking={{ name, service_name, barber, time_slot, date, service_charge, platform_fee, gst, total }}
      />
    </div>
  );
};

// Single Appointment Card Component
const AppointmentCardMobile = ({ id, name, service_name, barber, time_slot, date, service_charge, platform_fee, gst, total }) => {
  
  const [showPopup, setShowPopup] = useState(false);

  return (
    <div className="w-[72vw] bg-white border border-[#B4B4B4] shadow-[0_0_5px_2px_rgba(0,0,0,0.15)] rounded-[2.3vw] px-[3.52vw] py-[2vw] flex flex-col mx-[1.5vw] mb-[3.1vw]">
      <div className="w-[72vw] flex flex-row flex-wrap mx-auto">
        {/* ID
        <div className="w-[5%] text-center">
          <p className="text-[#353535] font-semibold text-[1vw]">{id}.</p>
        </div> */}

        {/* Name */}
        <div className="w-[45%] text-start">
          <p className="text-[#A0A0A0] font-semibold text-[2.6vw] leading-[6vw]">Name : 
            <span className="text-[#353535] font-semibold text-[2.6vw] leading-[8vw]"> {name}</span>
          </p>
        </div>

        {/* Service */}
        <div className="w-[50%] text-start">
          <p className="text-[#A0A0A0] font-semibold text-[2.6vw] leading-[6vw]">Service : 
            <span className="text-[#353535] font-semibold text-[2.6vw] leading-[7.5vw]"> {service_name}</span></p>
        </div>

        {/* Barber */}
        <div className="w-[45%] text-start">
          <p className="text-[#A0A0A0] font-semibold text-[2.6vw] leading-[6vw]">Barber : 
            <span className="text-[#353535] font-semibold text-[2.6vw] leading-[7.5vw]"> {barber || "Not assigned"}</span></p>
        </div>

        {/* Time */}
        <div className="w-[50%] text-start">
          <p className="text-[#A0A0A0] font-semibold  text-[2.6vw] leading-[6vw]">Time : 
            <span className="text-[#353535] font-semibold text-[2.6vw] leading-[7.5vw]"> {time_slot}</span></p>
        </div>

        {/* Date */}
        <div className="w-[45%] text-start">
          <p className="text-[#A0A0A0] font-semibold text-[2.6vw] leading-[6vw]">Date:
            <span className="text-[#353535] font-semibold text-[2.6vw] leading-[7.5vw]"> {date}</span></p>
        </div>
      </div>
      {/* Action Button */}
      <div className="w-[60vw] flex justify-center mx-auto mt-[3.4vw] mb-[1.5vw]">
        <button 
          onClick={() => setShowPopup(true)}
          className="px-[9.2vw] py-[1vw] bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white font-semibold text-[3vw] rounded-[1.35vw]"
        >
          View Details
        </button>
      </div>
      <AppointmentDetailsPopup
        isOpen={showPopup}
        onClose={() => setShowPopup(false)}
        booking={{ name, service_name, barber, time_slot, date, service_charge, platform_fee, gst, total }}
      />
    </div>
  );
};

// Main Component
const RecentFlights = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAllBookings = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      const res = await axios.get("http://localhost:5000/api/booking/owner-bookings", {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log("RecentFlights: Fetched all bookings:", res.data.bookings?.length);
      setBookings(res.data.bookings || []);
    } catch (err) {
      console.error("Error fetching bookings:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllBookings();
  }, [fetchAllBookings]);

  useSocketEvents({
    onNewBooking: fetchAllBookings,
    onBookingUpdated: fetchAllBookings
  });

  const handleUpdateStatus = async (bookingId, status) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/booking/update-status/${bookingId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchAllBookings();
    } catch (err) {
      console.error("Error updating booking status:", err);
    }
  };

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const todayAppointments = bookings
    .filter(b => b.status === 'accepted' && b.date === todayStr)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const upcomingAppointments = bookings
    .filter(b => b.status === 'accepted' && b.date > todayStr)
    .sort((a, b) => new Date(a.date + 'T' + (a.time_slot.split(' ')[0] || '00:00')) - new Date(b.date + 'T' + (b.time_slot.split(' ')[0] || '00:00')));

  const pastAppointments = bookings
    .filter(b => b.status === 'accepted' && b.date < todayStr)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const completedAppointments = bookings
    .filter(b => b.status === 'completed')
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  const rejectedAppointments = bookings
    .filter(b => b.status === 'rejected')
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showPopup, setShowPopup] = useState(false);

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setShowPopup(true);
  };

  const renderSection = (title, data, showComplete = false) => (
    <div className="flex flex-col w-[90vw] mx-auto mb-10 bg-white shadow-[0_0_5px_2px_rgba(0,0,0,0.15)] rounded-[0.8vw] px-[3vw] py-[1.5vw]">
      <h2 className="text-[#353535] font-semibold text-[1.82vw] mb-6 flex justify-between items-center">
        {title} <span>({data.length})</span>
      </h2>
      <div className="space-y-4">
        {data.length > 0 ? (
          data.map((appt, index) => (
            <div key={appt.id || index} className="flex items-center justify-between border-b pb-4 last:border-0">
               <div className="flex-1 grid grid-cols-5 gap-4 items-center">
                  <div>
                    <p className="text-gray-400 text-xs">Customer</p>
                    <p className="font-semibold text-sm">{appt.user_name}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Service</p>
                    <p className="font-semibold text-sm">{appt.service_name}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Barber</p>
                    <p className="font-semibold text-sm">{appt.barber || "Any"}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Time</p>
                    <p className="font-semibold text-sm">{appt.time_slot}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Date</p>
                    <p className="font-semibold text-sm">{appt.date}</p>
                  </div>
               </div>
               <div className="flex flex-col gap-2 ml-4 min-w-[120px]">
                 <button 
                  onClick={() => handleViewDetails(appt)}
                  className="w-full px-4 py-2 bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white text-xs font-bold rounded-lg shadow-sm hover:opacity-90 transition"
                 >
                   View Details
                 </button>
                 <div className="flex gap-2">
                   {showComplete && (
                     <button 
                      onClick={() => handleUpdateStatus(appt.id, 'completed')}
                      className="flex-1 px-2 py-1.5 bg-green-500 text-white text-[10px] font-bold rounded-md hover:bg-green-600 transition"
                     >
                       Complete
                     </button>
                   )}
                   {appt.status === 'accepted' && (
                     <button 
                      onClick={() => handleUpdateStatus(appt.id, 'rejected')}
                      className="flex-1 px-2 py-1.5 border border-red-500 text-red-500 text-[10px] font-bold rounded-md hover:bg-red-50 transition"
                     >
                       Cancel
                     </button>
                   )}
                 </div>
               </div>
            </div>
          ))
        ) : (
          <p className="text-gray-400 italic text-sm">No {title.toLowerCase()} found</p>
        )}
      </div>
    </div>
  );

  if (loading) return <div className="p-10 text-center">Loading dashboard...</div>;

  return (
    <div className="w-full mx-auto py-10 space-y-10">
      {renderSection("Today's Appointments", todayAppointments, true)}
      {renderSection("Upcoming Appointments", upcomingAppointments, true)}
      {renderSection("Past Appointments", pastAppointments, true)}
      {renderSection("Completed Services", completedAppointments)}
      {renderSection("Rejected Requests", rejectedAppointments)}

      <AppointmentDetailsPopup
        isOpen={showPopup}
        onClose={() => setShowPopup(false)}
        booking={selectedBooking}
      />
    </div>
  );
};

export default RecentFlights;
