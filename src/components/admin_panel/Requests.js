import React, { useState, useEffect, useCallback } from "react";
import useSocketEvents from "@/hooks/useSocketEvents";
import axios from "axios";
import AppointmentDetailsPopup from "./AppointmentDetailsPopup";

const RequestCard = ({ booking, onAccept, onReject, status, createdAt }) => {
  const { title, name, time, date } = booking;
  const isPending = status === "pending";
  const [showPopup, setShowPopup] = useState(false);

  // Calculate time ago
  let timeAgo = 'Just now';
  if (createdAt) {
    const created = new Date(createdAt);
    const now = new Date();
    const diffMs = now - created;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHrs / 24);

    if (diffDays > 0) {
      timeAgo = `${diffDays}d ago`;
    } else if (diffHrs > 0) {
      timeAgo = `${diffHrs}h ago`;
    } else if (diffMin > 0) {
      timeAgo = `${diffMin}m ago`;
    }
  }

  // Format creation date with time for "Requested On"
  const formattedRequestedAt = createdAt 
    ? new Date(createdAt).toLocaleString('en-US', { 
        month: 'numeric', 
        day: 'numeric', 
        year: 'numeric', 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      }) 
    : 'Unknown';

  return (
    <div className="w-[85vw] md:w-[30vw] flex-shrink-0 bg-white shadow-[0_0_15px_rgba(0,0,0,0.08)] rounded-[20px] p-6 relative border border-gray-100 transition-all hover:shadow-md">
      {/* Title */}
      <h3 className="font-poppins font-bold text-[18px] md:text-[20px] text-[#383838] mb-4 pr-16">
        {title}
      </h3>

      {/* Details */}
      <div className="space-y-3 mb-6">
        <p className="font-poppins text-[#929292] text-[13px] md:text-[15px]">
          <span className="font-semibold text-[#444] ">Customer:</span> {name}
        </p>
        <p className="font-poppins text-[#929292] text-[13px] md:text-[15px]">
          <span className="font-semibold text-[#444] ">Phone:</span> {booking.user_phone || "N/A"}
        </p>
        <p className="font-poppins text-[#929292] text-[13px] md:text-[15px]">
          <span className="font-semibold text-[#444] ">Requested At:</span> {formattedRequestedAt}
        </p>
        <div className="pt-2 border-t border-gray-50 flex flex-col gap-1">
          <p className="font-poppins text-[#BB23DA] text-[14px] md:text-[16px] font-bold">
            <span className="text-[#707070] font-semibold">Service Date:</span> {date}
          </p>
          <p className="font-poppins text-[#AD5389] text-[14px] md:text-[16px] font-bold">
            <span className="text-[#707070] font-semibold">Service Time:</span> {time}
          </p>
        </div>
      </div>

      {/* Badge */}
      <div className="absolute top-4 right-0 bg-gradient-to-r from-[#AD5389] to-[#BB23DA] rounded-l-full text-white px-4 py-1 font-bold text-[12px] md:text-[14px] shadow-sm">
        {timeAgo}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-2">
        <button
          onClick={() => setShowPopup(true)}
          className="w-full py-2 bg-gray-100 border border-gray-200 text-gray-600 font-bold text-[13px] rounded-xl hover:bg-gray-200 transition active:scale-95"
        >
          View Details
        </button>
        <div className="flex gap-4">
          {isPending && (
            <>
              <button
                onClick={onAccept}
                className="flex-1 py-2 bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white font-bold text-[14px] rounded-xl shadow-sm hover:opacity-90 transition active:scale-95"
              >
                Accept
              </button>
              <button
                onClick={onReject}
                className="flex-1 py-2 bg-white border-2 border-[#BB23DA] text-[#BB23DA] font-bold text-[14px] rounded-xl hover:bg-pink-50 transition active:scale-95"
              >
                Reject
              </button>
            </>
          )}
        </div>
      </div>

      <AppointmentDetailsPopup
        isOpen={showPopup}
        onClose={() => setShowPopup(false)}
        booking={booking}
      />
    </div>
  );
};

const Requests = () => {
  const [bookings, setBookings] = useState([]);

  const fetchBookings = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      
      const res = await axios.get("http://localhost:5000/api/booking/owner-bookings", {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Sort: Newest created on the left
      const sortedBookings = (res.data.bookings || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setBookings(sortedBookings.filter(b => b.status === "pending"));
    } catch (err) {
      console.error("Error fetching bookings:", err);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useSocketEvents({
    onNewBooking: fetchBookings,
    onBookingUpdated: fetchBookings
  });

  const handleUpdateStatus = async (bookingId, status) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/booking/update-status/${bookingId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchBookings();
    } catch (err) {
      console.error(`Error updating status to ${status}:`, err);
    }
  };

  return (
    <div className="relative w-full mx-auto py-10 px-6 bg-gray-50 border-b">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-2 h-8 bg-gradient-to-b from-[#AD5389] to-[#BB23DA] rounded-full"></div>
        <h2 className="font-poppins font-bold text-[24px] md:text-[30px] text-[#383838]">
          Incoming Requests <span className="text-[#BB23DA]">({bookings.length})</span>
        </h2>
      </div>
      <div className="overflow-x-auto scrollbar-hide pb-6">
        <div className="flex flex-row gap-8 min-w-max px-2">
            {bookings.length > 0 ? (
              bookings.map((booking) => (
                <RequestCard 
                  key={booking.id} 
                  booking={{
                    ...booking,
                    title: `Request For ${booking.service_name || "Service"}`,
                    name: booking.user_name || "Unknown",
                    time: booking.time_slot || "Not specified",
                    date: booking.date || "Not specified"
                  }}
                  status={booking.status}
                  createdAt={booking.createdAt}
                  onAccept={() => handleUpdateStatus(booking.id, "accepted")}
                  onReject={() => handleUpdateStatus(booking.id, "rejected")}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center w-full py-10 opacity-50">
                <p className="text-gray-400 font-poppins text-lg italic">All clear! No pending requests.</p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Requests;
