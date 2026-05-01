import React, { useState, useEffect, useCallback } from "react";
import useSocketEvents from "@/hooks/useSocketEvents";
import axios from "axios";

const RequestCard = ({ title, name, time, date, badgeText, onAccept, onReject, status, createdAt }) => {
  const isAccepted = status === "accepted";
  const isRejected = status === "rejected";
  const showButtons = !isAccepted && !isRejected;

  // Calculate minutes ago
  let minutesAgo = null;
  if (createdAt) {
    const created = new Date(createdAt);
    const now = new Date();
    const diffMs = now - created;
    const diffMin = Math.floor(diffMs / 60000);
    minutesAgo = diffMin <= 0 ? 'Just now' : `${diffMin} min ago`;
  }

  return (
    <div className="w-[65vw] md:w-[27.5vw] flex-shrink-0 bg-white shadow-[0_0_5px_2px_rgba(0,0,0,0.15)] rounded-[1vw] md:rounded-[0.5vw] p-[2vw] md:p-[1vw] relative">
      {/* Title */}
      <h3 className="font-poppins font-bold text-[3.2vw] md:text-[1.2vw] text-[#383838]">
        {title}
      </h3>

      {/* Details */}
      <p className="font-poppins font-semibold text-[#929292] text-[2.6vw] md:text-[1.1vw] mt-[2.2vw] md:mt-[1vw]">Name : {name}</p>
      <p className="font-poppins font-semibold text-[#929292] text-[2.6vw] md:text-[1.1vw] mt-[2.4vw] md:mt-[1vw]">Time : {time}
        <span className="font-poppins font-semibold text-[#929292] text-[2.6vw] md:text-[1.1vw] absolute right-[2.4vw] md:right-[1vw] ">Date : {date}</span> 
      </p>

      {/* Badge */}
      <div className="absolute top-0 right-0 bg-gradient-to-r from-[#AD5389] to-[#BB23DA] rounded-tr-[1vw] rounded-bl-[1vw] md:rounded-tr-[0.5vw] md:rounded-bl-[0.5vw] text-white px-[3vw] py-[0.6vw] md:px-[1vw] md:py-[0.4vw] font-semibold text-[2.88vw] md:text-[1.18vw]">
        {minutesAgo || 'Just now'}
      </div>

      {/* Action Buttons or Status */}
      {showButtons ? (
        <div className="flex gap-[3vw] ml-[0.6vw] md:gap-[1vw] mt-[1.5vw] md:ml-[0.4vw]">
          <button
            onClick={onAccept}
            className="px-[9.6vw] md:px-[4.4vw] py-[0.54vw] left-1 bg-gradient-to-l from-[#BB23DA] to-[#AD5389] text-white font-bold text-[2.97vw] md:text-[0.97vw] rounded"
          >
            Accept
          </button>
          <button
            onClick={onReject}
            className="px-[9.6vw] md:px-[4.4vw] py-[0.54vw] right-1 bg-white border border-[#BB23DA] text-[#BB23DA] font-bold text-[2.97vw] md:text-[0.97vw] rounded"
          >
            Reject
          </button>
        </div>
      ) : (
        <div className="flex gap-[3vw] ml-[0.6vw] md:gap-[1vw] mt-[1.5vw] md:ml-[0.4vw]">
          <div className={`w-full text-center px-[9.6vw] md:px-[4.4vw] py-[0.54vw] rounded font-bold text-[2.97vw] md:text-[0.97vw] text-white ${isAccepted ? "bg-green-600" : "bg-red-600"}`}>
            {isAccepted ? "Accepted" : "Rejected"}
          </div>
        </div>
      )}
    </div>
  );
};

const Requests = () => {
  const [bookings, setBookings] = useState([]);

  const fetchBookings = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const role = localStorage.getItem("role");
      console.log("Requests - Token exists:", !!token);
      console.log("Requests - Role:", role);
      
      if (!token) {
        console.log("Requests - No token found");
        return;
      }
      
      console.log("Requests - Fetching bookings...");
      const res = await axios.get("http://localhost:5000/api/booking/owner-bookings", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log("Requests - Bookings received:", res.data.bookings?.length);
      setBookings(res.data.bookings || []);
    } catch (err) {
      console.error("Error fetching bookings:", err);
      console.error("Error response:", err.response?.data);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Real-time updates for owners
  useSocketEvents({
    onNewBooking: () => {
      fetchBookings();
    },
    onBookingUpdated: () => {
      fetchBookings();
    }
  });

  const handleAccept = async (bookingId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/booking/update-status/${bookingId}`,
        { status: "accepted" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Refetch all bookings to get updated status from server
      const res = await axios.get("http://localhost:5000/api/booking/owner-bookings", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(res.data.bookings || []);
    } catch (err) {
      console.error("Error accepting booking:", err);
    }
  };

  const handleReject = async (bookingId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/booking/update-status/${bookingId}`,
        { status: "rejected" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Refetch all bookings to get updated status from server
      const res = await axios.get("http://localhost:5000/api/booking/owner-bookings", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(res.data.bookings || []);
    } catch (err) {
      console.error("Error rejecting booking:", err);
    }
  };

  const requestData = bookings.map(booking => ({
    title: `Request For ${booking.service_name || "Service"}`,
    name: booking.user_name || "Unknown",
    time: booking.time_slot || "Not specified",
    date: booking.date || "Not specified",
    badgeText: booking.status === "accepted" ? "Accepted" : 
                booking.status === "rejected" ? "Rejected" : 
                "Pending",
    id: booking.id,
    status: booking.status,
    createdAt: booking.createdAt
  }));

  console.log("Requests - requestData:", requestData);
  console.log("Requests - Number of cards:", requestData.length);

  return (
    <div className="relative w-[100vw]  mx-auto py-[4vw] px-[4.5vw] bg-gray-50">
      <h2 className="font-poppins font-bold text-[3.82vw] leading-[10.5vw] md:text-[1.82vw] md:leading-[3.5vw] text-[#383838] mb-[4vw] md:mb-[2vw]">
        Requests ({requestData.length})
      </h2>
      <div className="overflow-x-auto scrollbar-hide p-[1vw] md:p-[0.5vw]">
        <div className="flex flex-row gap-[5vw] md:gap-[3.56vw] min-w-max ">
            {requestData.map((req, index) => (
            <div key={index} className="flex-shrink-0 h-[180px]">
              <RequestCard {...req} onAccept={() => handleAccept(req.id)} onReject={() => handleReject(req.id)} status={req.status} />
            </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Requests;
