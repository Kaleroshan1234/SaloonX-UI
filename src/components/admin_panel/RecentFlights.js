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
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAcceptedBookings = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.log("RecentFlights - No token found");
        setLoading(false);
        return;
      }

      const res = await axios.get("http://localhost:5000/api/booking/accepted-bookings", {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log("RecentFlights - Accepted bookings received:", res.data.bookings?.length);
      setAppointments(res.data.bookings || []);
    } catch (err) {
      console.error("Error fetching accepted bookings:", err);
      console.error("Error response:", err.response?.data);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAcceptedBookings();
  }, [fetchAcceptedBookings]);

  // Real-time updates for accepted bookings
  useSocketEvents({
    onNewBooking: () => {
      fetchAcceptedBookings();
    },
    onBookingUpdated: () => {
      fetchAcceptedBookings();
    }
  });

  // Transform API data to match component props
  const appointmentsData = appointments.map((booking, index) => ({
    id: index + 1,
    name: booking.user_name || "Unknown",
    service_name: booking.service_name || "Service",
    barber: booking.barber || "Not assigned",
    time_slot: booking.time_slot || "Not specified",
    date: booking.date || "Not specified",
    service_charge: booking.service_charge || 0,
    platform_fee: booking.platform_fee || 0,
    gst: booking.gst || 0,
    total: booking.total || booking.service_charge || 0
  }));

  console.log("RecentFlights - appointmentsData:", appointmentsData);

  if (loading) {
    return (
      <div className="w-[100vw] mx-auto">
        <div className="hidden md:flex flex-col w-[90vw] mx-auto mb-[15vw] bg-white shadow-[0_0_5px_2px_rgba(0,0,0,0.15)] rounded-[0.8vw] px-[3vw] py-[1.5vw]">
          <h2 className="text-[#353535] font-semibold text-[1.82vw] leading-[4.5vw] mb-[1vw]">
            Today's Appointments
          </h2>
          <p className="text-[#A0A0A0] text-[1.2vw]">Loading...</p>
        </div>
        <div className="md:hidden w-[100vw] mx-auto mt-[2vw] mb-[20vw] px-[3vw] py-[1.5vw]">
          <h2 className="text-[#353535] font-semibold text-[3.82vw] ml-[1vw] mb-[8vw]">
            Todays Appointments
          </h2>
          <p className="text-[#A0A0A0] text-[3vw] ml-[1vw]">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-[100vw] mx-auto">
        <div className="hidden md:flex flex-col w-[90vw] mx-auto mb-[15vw] bg-white shadow-[0_0_5px_2px_rgba(0,0,0,0.15)] rounded-[0.8vw] px-[3vw] py-[1.5vw]">
          <h2 className="text-[#353535] font-semibold text-[1.82vw] leading-[4.5vw] mb-[1vw]">
            Today's Appointments
          </h2>
          <p className="text-red-500 text-[1.2vw]">Error: {error}</p>
        </div>
        <div className="md:hidden w-[100vw] mx-auto mt-[2vw] mb-[20vw] px-[3vw] py-[1.5vw]">
          <h2 className="text-[#353535] font-semibold text-[3.82vw] ml-[1vw] mb-[8vw]">
            Todays Appointments
          </h2>
          <p className="text-red-500 text-[3vw] ml-[1vw]">Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[100vw] mx-auto">
      <div className="hidden md:flex  flex-col w-[90vw] mx-auto mb-[15vw] bg-white shadow-[0_0_5px_2px_rgba(0,0,0,0.15)] rounded-[0.8vw] px-[3vw] py-[1.5vw]">
        {/* Title */}
        <h2 className="text-[#353535] font-semibold text-[1.82vw] leading-[4.5vw] mb-[1vw]">
          Today's Appointments ({appointmentsData.length})
        </h2>

        {/* Appointments List */}
        <div className="overflow-x-hidden scrollbar-hide p-[0.5vw]">
          <div className=" flex flex-col">
            {appointmentsData.length > 0 ? (
              appointmentsData.map((appt, index) => (
                <AppointmentCard key={index} {...appt} />
              ))
            ) : (
              <p className="text-[#A0A0A0] text-[1.2vw] py-[2vw]">No accepted bookings yet</p>
            )}
          </div>
        </div>
      </div>

      <div className="md:hidden w-[100vw] mx-auto mt-[2vw] mb-[20vw] px-[3vw] py-[1.5vw]">
        {/* Title */}
        <h2 className="text-[#353535] font-semibold text-[3.82vw] ml-[1vw] mb-[8vw]">
          Todays Appointments ({appointmentsData.length})
        </h2>

        {/* Appointments List */}
        <div className="overflow-x-auto scrollbar-hide p-[0.5vw]">
          <div className="w-[250vw] flex flex-row flex-wrap gravity-start gap-[5vw]">
            {appointmentsData.length > 0 ? (
              appointmentsData.map((appt, index) => (
                <AppointmentCardMobile key={index} {...appt} />
              ))
            ) : (
              <p className="text-[#A0A0A0] text-[3vw] ml-[1vw]">No accepted bookings yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecentFlights;
