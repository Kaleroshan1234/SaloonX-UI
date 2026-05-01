"use client";
import { useState, useEffect, useCallback } from "react";
import useSocketEvents from "@/hooks/useSocketEvents";
import axios from "axios";
import {
  FaUser,
  FaCalendarAlt,
  FaBell,
  FaSignOutAlt,
} from "react-icons/fa";
import { useAuth } from "@/context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      
      // Get token from multiple sources
      const token = user?.token || localStorage.getItem("token");
      const role = localStorage.getItem("role");
      
      console.log("Dashboard - Token exists:", !!token);
      console.log("Dashboard - Role:", role);
      console.log("Dashboard - User from auth:", user);
      
      if (!token) {
        setError("Please login to view bookings");
        setLoading(false);
        return;
      }

      console.log("Fetching bookings from API...");
      
      const response = await axios.get(
        "http://localhost:5000/api/booking/owner-bookings",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("API Response:", response.data);
      console.log("Number of bookings:", response.data.bookings?.length);
      
      if (response.data.bookings) {
        console.log("Setting appointments:", response.data.bookings);
        setAppointments(response.data.bookings);
      }
    } catch (err) {
      console.error("Error fetching bookings:", err);
      console.error("Error response:", err.response?.data);
      setError(err.response?.data?.message || "Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  }, [user]);


  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBookings();
    }, 100);
    return () => clearTimeout(timer);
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

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "bg-amber-600";
      case "accepted":
      case "approved":
        return "bg-green-600";
      case "rejected":
      case "cancelled":
        return "bg-red-600";
      default:
        return "bg-gray-600";
    }
  };

  const getStatusText = (status) => {
    if (!status) return "Unknown";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-purple-200 via-pink-100 to-white font-poppins">
        <main className="flex-1 p-4 md:p-6 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading appointments...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-purple-200 via-pink-100 to-white font-poppins">
        <main className="flex-1 p-4 md:p-6 flex items-center justify-center">
          <div className="text-center text-red-600">
            <p>{error}</p>
            <button 
              onClick={fetchBookings}
              className="mt-4 px-4 py-2 bg-purple-700 text-white rounded-md hover:bg-purple-800"
            >
              Retry
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-purple-200 via-pink-100 to-white font-poppins">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-white shadow p-4 flex-col justify-between border-r border-gray-200">
        <SidebarContent type="desktop" />
      </aside>

      {/* Mobile Sidebar (scrollable with content) */}
      <aside className="flex md:hidden w-20 flex-col bg-white shadow-lg p-2">
        <SidebarContent type="mobile" />
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 overflow-auto">
        <div className="bg-white rounded-xl shadow-md p-6 w-full sm:w-[90%] mx-auto">
          {/* Breadcrumb */}
          <div className="text-sm text-gray-700 font-medium mb-6 border-b-2 border-gray-300 pb-2 w-full">
            <span className="text-gray-500 font-poppin">Dashboard</span>
            <span className="mx-2">{">"}</span>
            <span className="text-purple-700 font-poppin">Appointments</span>
          </div>

          {/* Appointment Cards */}
          {appointments.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No appointments yet</p>
              <p className="text-gray-400 text-sm mt-2">Bookings from customers will appear here</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
              {appointments.map((appt) => (
                <div
                  key={appt.id}
                  className="bg-white shadow rounded-xl overflow-hidden border w-[90%]"
                >
                  <img
                    src={appt.image || "https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg"}
                    alt="Service"
                    className="w-full h-40 object-cover"
                  />

                  <div className="p-4">
                    <div className="flex justify-between items-center">
                      <h3 className="font-poppin text-gray-900">
                        {appt.service_name || "Service"}
                      </h3>
                      <span className="font-bold text-gray-900">
                        {appt.time_slot || "N/A"}
                      </span>
                    </div>

                    <p className="text-gray-700 mt-2">
                      <span className="font-poppin">Customer:</span>{" "}
                      <span className="text-gray-900">{appt.user_name || "Unknown"}</span>
                    </p>

                    <p className="text-gray-600 text-sm mt-1">
                      <span className="font-poppin">Phone:</span>{" "}
                      {appt.user_phone || "N/A"}
                    </p>

                    <p className="text-gray-700 mt-2">
                      <span className="font-poppin">Date:</span>{" "}
                      <span className="text-gray-900">{appt.date || "N/A"}</span>
                    </p>

                    {/* Status Badge */}
                    <div
                      className={`mt-4 px-4 py-2 text-center font-poppin text-white rounded-md ${getStatusColor(appt.status)}`}
                    >
                      {getStatusText(appt.status)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function SidebarContent({ type }) {
  if (type === "mobile") {
    return (
      <>
        <div className="flex flex-col items-start space-y-6 mt-6 ml-1">
          <img
            src="https://randomuser.me/api/portraits/men/32.jpg"
            alt="User"
            className="w-10 h-10 rounded-full border-2 border-purple-400"
          />
          <nav className="space-y-6 text-2xl mt-4">
            <a className="flex justify-start text-gray-900 hover:text-purple-700">
              <FaUser />
            </a>
            <a className="flex justify-start bg-purple-100 text-purple-700 rounded-md p-1">
              <FaCalendarAlt />
            </a>
            <a className="flex justify-start text-gray-900 hover:text-purple-700">
              <FaBell />
            </a>
          </nav>
        </div>
        <button className="flex justify-start text-red-600 text-2xl mt-6 ml-1.5">
          <FaSignOutAlt />
        </button>
      </>
    );
  }

  // Desktop unchanged
  return (
    <>
      <div>
        <div className="flex items-center space-x-3 mb-6">
          <button className="text-xl text-gray-700 hover:text-purple-700">←</button>
          <img
            src="https://randomuser.me/api/portraits/men/32.jpg"
            alt="User"
            className="w-10 h-10 rounded-full border-2 border-purple-400"
          />
          <span className="font-poppin text-gray-900">John</span>
        </div>

        <nav className="space-y-2 font-poppin">
          <a className="flex items-center space-x-3 p-2 rounded-md text-gray-900 hover:bg-purple-50 hover:text-purple-700 cursor-pointer transition">
            <FaUser /> <span>Profile</span>
          </a>
          <a className="flex items-center space-x-3 p-2 rounded-md bg-purple-100 text-purple-700 font-poppin cursor-pointer">
            <FaCalendarAlt /> <span>Appointments</span>
          </a>
          <a className="flex items-center space-x-3 p-2 rounded-md text-gray-900 hover:bg-purple-50 hover:text-purple-700 cursor-pointer transition">
            <FaBell /> <span>Notifications</span>
          </a>
        </nav>
      </div>

      <button className="flex items-center space-x-2 text-red-600 font-poppin hover:bg-red-50 p-2 rounded-md mt-6">
        <FaSignOutAlt />
        <span>Logout</span>
      </button>
    </>
  );
}