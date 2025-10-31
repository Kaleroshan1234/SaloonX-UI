import React from 'react'
import Dashboard from '@/components/owner_profile/Dashboard'

import { useAuthGuard } from "@/hooks/useAuthGuard";

export default function owner_dashboard() {
  const { user, loading } = useAuthGuard({
    allowGuests: false,
    blockRoles: ["customer"],
    redirectIfRoleBlocked: "/"
  });

  if (loading) return <p>Loading...</p>;
  if (!user) return null;

  return (
    <div className="w-full mx-auto bg-white text-[#353535] font-poppins">
      
      <Dashboard/>
      
    </div>
  )
}
