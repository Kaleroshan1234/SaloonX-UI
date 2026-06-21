"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import {
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  ScissorsIcon,
  UserCircleIcon,
  Bars3Icon,
  XMarkIcon,
} from "@heroicons/react/24/solid";
import { useAuth } from "@/context/AuthContext";

// ✅ Calendar Component
const Calendar = ({ selectedDate, onDateSelect }) => {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (month, year) => new Date(year, month, 1).getDay();

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleDateClick = (day) => {
    const newDate = new Date(currentYear, currentMonth, day);
    onDateSelect(newDate);
  };

  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const firstDay = getFirstDayOfMonth(currentMonth, currentYear);

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-4">
      <div className="flex justify-between items-center mb-4 text-black">
        <button onClick={prevMonth} className="text-gray-600 hover:text-black font-bold p-2">&lt;</button>
        <h2 className="text-lg font-bold">{monthNames[currentMonth]} {currentYear}</h2>
        <button onClick={nextMonth} className="text-gray-600 hover:text-black font-bold p-2">&gt;</button>
      </div>

      <div className="grid grid-cols-7 gap-2 text-center text-sm font-semibold text-gray-600 mb-2">
        {days.map((day, idx) => (
          <div key={idx}>{day}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2 text-center">
        {calendarDays.map((day, idx) => {
          const isSelected = selectedDate && 
                            selectedDate.getDate() === day && 
                            selectedDate.getMonth() === currentMonth && 
                            selectedDate.getFullYear() === currentYear;
          
          return (
            <div
              key={idx}
              className={`h-10 flex items-center justify-center rounded-full cursor-pointer transition-all text-black
                ${day === null ? '' :
                (isSelected ? 'bg-gradient-to-l from-[#BB23DA] to-[#AD5389] text-white font-bold shadow-md' : 'hover:bg-pink-100')}`}
              onClick={() => day && handleDateClick(day)}
            >
              {day || ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ✅ Main Component
const Schedule = () => {
  const router = useRouter();
  const { user } = useAuth();
  
  // Debug: Log user state
  console.log("Schedule - user:", user);
  console.log("Schedule - localStorage token:", localStorage.getItem("token"));
  
  const [selectedBarber, setSelectedBarber] = useState("Barber A");
  const [selectedDate, setSelectedDate] = useState(new Date());
  // Time slot state
  const [startHour, setStartHour] = useState(1);
  const [startPeriod, setStartPeriod] = useState("AM");
  const [endHour, setEndHour] = useState(2);
  const [endPeriod, setEndPeriod] = useState("AM");
  const [searchQuery, setSearchQuery] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [barbers, setBarbers] = useState([]);
  
  // Service and booking state
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [userDetails, setUserDetails] = useState(null);

  // Get serviceId from URL and fetch user details
  useEffect(() => {
    const serviceId = router.query.serviceId || router.query.id;
    console.log("Service ID from URL:", serviceId);
    if (serviceId) {
      fetchService(serviceId);
    } else {
      setLoading(false);
    }

    // Fetch user details
    const token = user?.token || localStorage.getItem("token");
    if (token) {
      const fetchUserDetails = async () => {
        try {
          const res = await axios.get("http://localhost:5001/api/auth/profile", {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUserDetails(res.data.user);
        } catch (error) {
          console.error("Error fetching user details:", error);
        }
      };
      fetchUserDetails();
    }
  }, [router.query]);

  // Fetch service details
  const fetchService = async (serviceId) => {
    try {
      setLoading(true);
      console.log("Fetching service:", serviceId);
      const res = await axios.get(`http://localhost:5001/api/service/${serviceId}`);
      console.log("Service response:", res.data);
      setService(res.data.service);
      if (res.data.salon && res.data.salon.barber_names) {
        setBarbers(res.data.salon.barber_names);
        if (res.data.salon.barber_names.length > 0) {
          setSelectedBarber(res.data.salon.barber_names[0]);
        }
      }
    } catch (error) {
      console.error("Error fetching service:", error);
      setBookingMessage("Service not found");
    } finally {
      setLoading(false);
    }
  };

  // Reset form after booking
  const resetForm = () => {
    setSelectedDate(new Date());
    setStartHour(1);
    setStartPeriod("AM");
    setEndHour(2);
    setEndPeriod("AM");
    if (barbers.length > 0) {
      setSelectedBarber(barbers[0]);
    } else {
      setSelectedBarber("");
    }
  };

  // Handle booking
  const handleBooking = async () => {
    console.log("handleBooking called", { service, selectedDate, startHour, startPeriod, endHour, endPeriod, user: user?.token });

    if (!service) {
      setBookingMessage("Please select a service first");
      return;
    }
    if (!selectedDate) {
      setBookingMessage("Please select a date");
      return;
    }
    if (!startHour || !startPeriod || !endHour || !endPeriod) {
      setBookingMessage("Please select a valid time slot");
      return;
    }

    // Format time slot string
    const timeSlot = `${startHour}:00 ${startPeriod} to ${endHour}:00 ${endPeriod}`;

    try {
      setBookingLoading(true);
      setBookingMessage("");

      // Get token from localStorage or user object
      const token = user?.token || localStorage.getItem("token");
      if (!token) {
        setBookingMessage("Please login to book");
        setBookingLoading(false);
        return;
      }

      const dateStr = selectedDate.toISOString().split('T')[0];
      console.log("Booking request:", { serviceId: service.id, date: dateStr, time_slot: timeSlot });

      // Use validateStatus to prevent axios from throwing on 400 errors
      // This prevents the Next.js error overlay from appearing
      const response = await axios({
        method: 'post',
        url: `http://localhost:5001/api/booking/book/${service.id}`,
        data: {
          date: dateStr,
          time_slot: timeSlot,
          barber: selectedBarber
        },
        headers: {
          Authorization: `Bearer ${token}`
        },
        validateStatus: (status) => status < 500 // Only throw for server errors (500+)
      });

      if (response.status >= 400) {
        console.error("Booking failed with status:", response.status, response.data);
        const errorMsg = response.data?.message || "Slot might be already booked. Please try another slot.";
        
        // Show alert as a popup
        alert(`Booking Failed: ${errorMsg}`);
        setBookingMessage(errorMsg);
      } else {
        console.log("Booking response:", response.data);
        setBookingMessage("Booking created successfully!");
        // Reset form after successful booking
        resetForm();
      }

    } catch (error) {
      console.error("System/Network error:", error);
      alert("System Error: Unable to connect to server. Please check your internet connection.");
      setBookingMessage("System error occurred. Please try again later.");
    } finally {
      setBookingLoading(false);
    }
  };

  const services = [
    "Haircut",
    "Beard Trim",
    "Hair Spa",
    "Hair Straightening",
    "Hair Color",
    "Hair Curls",
  ];

  // const barbers = ["Barber A", "Barber B", "Barber C", "Barber D", "Barber E"];

  const times = [
    "1:00 to 1:30 PM",
    "2:30 to 3:00 PM",
    "3:00 to 3:30 PM",
    "4:00 to 4:30 PM",
  ];

  const filteredServices = services.filter((service) =>
    service.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full mx-auto bg-gray-100">
      <section className="relative w-full mt-[2.8vw] md:mt-[-8vw] flex justify-center">
        <div className="relative w-[90vw] md:w-full h-[50vw] md:h-[50vw]  overflow-hidden rounded-[1vw] md:rounded-[0vw]">
          
          {/* Image */}
          <img
          src="/7978c720ea7332a677a522ce0b8dfb9e7865f880.jpg"
          alt="Barber Shop"
          className="w-full h-full object-cover"
          />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60"></div>

          {/* Heading */}
          <h2 className="absolute bottom-[20%] md:bottom-[14%] left-[5%] text-white font-poppins font-semibold text-[5vw] md:text-[3.15vw] leading-[7vw] md:leading-[3.5vw]">
            {service ? `Schedule time for ${service.name}` : "Schedule time at Khushboo Salon"}
          </h2>
          <h3 className="absolute w-[50vw] bottom-[8%] md:bottom-[5%] left-[5.12%] text-white font-poppins text-[3vw] md:text-[1.6vw] leading-[-15vw] md:leading-[2.4vw]">
            {service ? `₹${service.price}` : "Select service to see available times"}
          </h3>
        </div>
      </section>


      {/* ✅ Services */}
      {service ? (
        <div className="max-w-4xl mx-auto px-4 mt-8">
          <div className="bg-white border border-gray-300 rounded-lg p-4">
            <h2 className="font-poppins mb-4 text-lg text-gray-800">Selected Service</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-800 text-lg">{service.name}</p>
                <p className="text-gray-500">{service.category}</p>
              </div>
              <p className="text-[#BB23DA] font-bold text-xl">₹{service.price}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto px-4 mt-8">
          <div className="relative mb-6">
            <div className="absolute top-1/2 left-3 transform -translate-y-1/2 text-gray-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z" />
              </svg>
            </div>
            {/*search for services */}

            <div className="relative rounded p-[1px] bg-gradient-to-l from-[#BB23DA] to-[#AD5389]"> 
              <div className="relative rounded p-[1px] bg-gradient-to-l from-[#BB23DA] to-[#AD5389]">
                <div className="absolute inset-y-0 left-3 flex items-center text-gray-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search for a service"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-3 py-3 rounded border border-gray-300 bg-white text-black focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
              </div>
          </div>
        </div>

        <h2 className="font-poppins mb-4 text-lg text-gray-800">Select Services</h2>
        <div className="flex flex-col gap-3">
          {filteredServices.map((service, index) => (
            <label key={index} className="flex items-center gap-3 text-base font-poppins text-gray-800 bg-white border border-gray-300 rounded px-3 py-2 w-full">
              <input type="checkbox" value={service} className="accent-pink-600 h-5 w-5" />
              <span>{service}</span>
            </label>
          ))}
        </div>
      </div>
      )}

      {/* ✅ Barber + Calendar */}
      <div className="max-w-4xl mx-auto rounded p-6 mt-8 text-gray-800">
        <div className="mb-6">
          <h2 className="font-poppins mb-2 text-lg">Select Barber</h2>
          <div className="flex flex-wrap gap-3">
            {barbers.map((barber) => (
              <button
                key={barber}
                className={`px-4 py-2 rounded-full font-poppins transition ${
                  selectedBarber === barber
                    ? "bg-gradient-to-l from-[#BB23DA] to-[#AD5389] text-white"
                    : "bg-white text-black hover:bg-gradient-to-l hover:from-[#BB23DA] hover:to-[#AD5389] hover:text-white"
                }`}


                onClick={() => setSelectedBarber(barber)}
              >
                {barber}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h2 className="font-poppins mb-2 text-lg">Select Date</h2>
          <div className="flex justify-center">
            <Calendar selectedDate={selectedDate} onDateSelect={setSelectedDate} />
          </div>
        </div>
      </div>

{/* ✅ User Info Display */}
{userDetails && (
        <div className="max-w-4xl mx-auto px-4 mt-8">
          <div className="bg-white border border-gray-300 rounded-lg p-4">
            <h2 className="font-poppins mb-4 text-lg text-gray-800">Your Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="font-semibold text-gray-800">{userDetails.name || "Not available"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Phone Number</p>
                <p className="font-semibold text-gray-800">{userDetails.phone_number || "Not available"}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Time + Save */}
      <div className="max-w-4xl mx-auto rounded p-6 mt-8 text-gray-800 mb-32">
        <div className="mb-6">
          <h2 className="font-poppins mb-2 text-lg">Select Time Slot</h2>
          <div className="flex flex-col md:flex-row gap-4 items-center">
            {/* Start Time */}
            <div className="flex items-center gap-2">
              <span className="font-poppins">From</span>
              <select
                value={startHour}
                onChange={e => setStartHour(Number(e.target.value))}
                className="px-2 py-2 rounded border border-gray-300 bg-white text-black focus:outline-none"
              >
                {[...Array(12)].map((_, i) => (
                  <option key={i+1} value={i+1}>{i+1}</option>
                ))}
              </select>
              <select
                value={startPeriod}
                onChange={e => setStartPeriod(e.target.value)}
                className="px-2 py-2 rounded border border-gray-300 bg-white text-black focus:outline-none"
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
            {/* End Time */}
            <div className="flex items-center gap-2">
              <span className="font-poppins">To</span>
              <select
                value={endHour}
                onChange={e => setEndHour(Number(e.target.value))}
                className="px-2 py-2 rounded border border-gray-300 bg-white text-black focus:outline-none"
              >
                {[...Array(12)].map((_, i) => (
                  <option key={i+1} value={i+1}>{i+1}</option>
                ))}
              </select>
              <select
                value={endPeriod}
                onChange={e => setEndPeriod(e.target.value)}
                className="px-2 py-2 rounded border border-gray-300 bg-white text-black focus:outline-none"
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>
        </div>

        <div className="text-center">
          <button 
            onClick={handleBooking}
            disabled={bookingLoading}
            className="bg-gradient-to-l from-[#BB23DA] to-[#AD5389] text-white rounded-[8px] font-poppins text-[14px] hover:opacity-90 px-6 py-3 w-[180px] disabled:opacity-50"
          >
            {bookingLoading ? "Booking..." : "Book Service"}
          </button>
        </div>
        
        {/* Booking Message */}
        {bookingMessage && (
          <div className={`text-center mt-4 p-3 rounded ${
            bookingMessage.includes("success") 
              ? "bg-green-100 text-green-700" 
              : "bg-red-100 text-red-700"
          }`}>
            {bookingMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default Schedule;