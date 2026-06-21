import React from "react";

const StatCard = ({ number, label }) => {
  return (
    <div className="w-[25.8vw] h-[23vw] md:w-[12.8vw] md:h-[13vw] bg-white shadow-[0_0_5px_2px_rgba(0,0,0,0.15)] rounded-[0.5vw] flex flex-col items-center justify-center">
      {/* Number */}
      <h2 className="text-[#353535] font-poppins font-semibold text-[8vw] md:text-[4.5vw] leading-[8vw] md:leading-[5vw]">
        {number}
      </h2>
      {/* Label */}
      <p className="w-[20vw] md:w-[9vw] text-[#353535] font-poppins font-semibold text-[2.8vw] md:text-[1.1vw] text-center leading-[3vw] md:leading-[1.5vw] break-words mt-[0.8vw]">
        {label}
      </p>
    </div>
  );
};

import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import useSocketEvents from "@/hooks/useSocketEvents";

const AppointmentStats = () => {
  const [stats, setStats] = useState([
    { number: "-", label: "Completed Appointments" },
    { number: "-", label: "Remaining Appointments" },
    { number: "-", label: "Missed Appointments" },
    { number: "-", label: "Present Barbers" },
    { number: "-", label: "Total Barbers" },
  ]);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await axios.get("http://localhost:5001/api/admin/stats", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = res.data;
      setStats([
        { number: data.completedAppointments, label: "Completed Appointments" },
        { number: data.pendingRequests, label: "Pending Requests" },
        { number: data.remainingAppointments, label: "Accepted Appointments" },
        { number: data.presentBarbers, label: "Present Barbers" },
        { number: data.totalBarbers, label: "Total Barbers" },
      ]);
    } catch (err) {
      console.error("Error fetching stats:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Refresh stats in real-time
  useSocketEvents({
    onNewBooking: fetchStats,
    onBookingUpdated: fetchStats
  });
  if (loading) {
    return (
      <div className="flex justify-center items-center py-10">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#BB23DA]"></div>
      </div>
    );
  }

  return (
    <div className="w-[90vw] mx-auto overflow-auto scrollbar-hide">
      <div className="relative w-[150vw] md:w-auto mx-[1.1vw] my-[5vw] md:mb-[5vw] md:mt-[1vw]">
        <div className="flex flex-row md:flex-wrap justify-between gap-[6vw] md:gap-0">
          {stats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default AppointmentStats;
