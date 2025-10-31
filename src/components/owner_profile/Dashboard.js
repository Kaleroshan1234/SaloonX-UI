"use client";
import { useState } from "react";
import {
  FaUser,
  FaCalendarAlt,
  FaBell,
  FaSignOutAlt,
} from "react-icons/fa";

export default function Dashboard() {
  const appointments = [
    {
      id: 1,
      status: "Approved",
      statusColor: "bg-green-600",
      image:
        "https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg",
    },
    {
      id: 2,
      status: "Pending",
      statusColor: "bg-amber-600",
      image:
        "https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg",
    },
    {
      id: 3,
      status: "Rejected (Reschedule)",
      statusColor: "bg-red-600",
      image:
        "https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg",
    },
  ];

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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
            {appointments.map((appt) => (
              <div
                key={appt.id}
                className="bg-white shadow rounded-xl overflow-hidden border w-[90%]"
              >
                <img
                  src={appt.image}
                  alt="Haircut"
                  className="w-full h-40 object-cover"
                />

                <div className="p-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-poppin text-gray-900">
                      Hair Cut At.{" "}
                      <span className="text-purple-700">Khushboo Salon</span>
                    </h3>
                    <span className="font-bold text-gray-900">100/-</span>
                  </div>

                  <p className="text-gray-700 mt-2">
                    <span className="font-poppin">Date:</span>{" "}
                    <span className="text-gray-900">20 Sept 2025</span>
                  </p>

                  <p className="text-gray-600 text-sm mt-1">
                    State Bank Chowk, near postal ground, Yavatmal.
                  </p>

                  <div className="flex items-center mt-3 space-x-2 text-sm">
                    <span className="text-yellow-500 text-lg">★</span>
                    <span className="font-poppin text-gray-800">4.5 / 5</span>
                    <div className="flex -space-x-2">
                      <img
                        src="https://randomuser.me/api/portraits/women/44.jpg"
                        alt="user"
                        className="w-7 h-7 rounded-full border"
                      />
                      <img
                        src="https://randomuser.me/api/portraits/men/54.jpg"
                        alt="user"
                        className="w-7 h-7 rounded-full border"
                      />
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div
                    className={`mt-4 px-4 py-2 text-center font-poppin text-white rounded-md ${appt.statusColor}`}
                  >
                    {appt.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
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