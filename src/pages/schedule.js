import React from 'react'
import NavBar from '@/components/navbar/NavBar'
import Schedule from '@/components/schedule/Schedule'
import Footer from '@/components/footer/Footer'

import { useAuthGuard } from "@/hooks/useAuthGuard";

export default function schedule() {
  const { user, loading } = useAuthGuard({
    allowGuests: false,
    blockRoles: [],
    redirectIfRoleBlocked: "/"
  });

  console.log("schedule page - user:", user, "loading:", loading);

  if (loading) return <p>Loading...</p>;
  if (!user) return <p>Please login to book an appointment</p>;

  return (
    <div className="w-full mx-auto bg-gray-100 font-poppins">
      <NavBar />
      <Schedule/>
      <Footer />
    </div>
  )
}
