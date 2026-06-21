'use client';
import Image from "next/image";
import { Heart, ShoppingCart, ChevronLeft, ChevronRight, Star } from "lucide-react";
import React, { useState, useRef, useEffect } from 'react';
import AuthPopup from "@/components/signup_login/AuthPopup";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from 'next/router';
import axios from 'axios';

const TopServices = () => {
  const scrollRef = useRef(null);
  const router = useRouter();
  const [salons, setSalons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSalons = async () => {
      try {

        console.log("ENV:", process.env.NEXT_PUBLIC_BASE_URL);
        const res = await axios.get(`${process.env.NEXT_PUBLIC_BASE_URL}/owner/all-salons`);
        // Take first 10 for top salons section
        setSalons(res.data.salons.slice(0, 10));
      } catch (error) {
        console.error("Error fetching salons:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSalons();
  }, []);
  
  const scroll = (direction) => {
    const container = scrollRef.current;
    const scrollAmount = container.offsetWidth * 0.7;
    if (container) {
      container.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-10">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#BB23DA]"></div>
      </div>
    );
  }
  
  return (
    <section className="relative bg-white py-12 px-4 md:px-[94px] w-full max-w-[90vw] mx-auto">
      {/* Section Heading */}
      <h2 className="text-center text-[#353535] font-semibold text-[26px] md:text-[48px] leading-tight mb-10 md:mb-14">
        Top rated salons at <span className="text-[#BB23DA]">BarberX</span>
      </h2>

      <div className="md:h-[350px] overflow-hidden">
        <div 
          ref={scrollRef}
          className="max-h-[880px] md:max-h-none md:h-[400px] overflow-y-auto md:overflow-x-auto scrollbar-hide"
        >
          <div className="flex flex-col md:flex-row gap-4 md:gap-5 lg:gap-6 ml-[1.5vw]">
            {salons.length > 0 ? (
              salons.map((salon) => (
                <ServiceCard key={salon.id} salon={salon} />
              ))
            ) : (
              <p className="text-center text-gray-500 w-full">No salons available.</p>
            )}
          </div>
        </div>
      </div>

        {/* Arrows for larger screens */}
        {salons.length > 3 && (
          <div className="hidden md:flex justify-between absolute top-1/2 left-0 right-0 px-6 transform -translate-y-1/2 z-10">
            <button 
              onClick={() => scroll('left')}
              className="bg-[#EBEBEB] p-4 rounded-lg"
            >
              <ChevronLeft className="text-[#353535] w-6 h-6" />
            </button>
            <button 
              onClick={() => scroll('right')}
              className="bg-[#EBEBEB] p-4 rounded-lg"
            >
              <ChevronRight className="text-[#353535] w-6 h-6" />
            </button>
          </div>
        )}

      {/* CTA */}
      <div className="mt-12 flex justify-center">
        <button 
          onClick={() => router.push("/services")}
          className="w-full max-w-[50vw] md:max-w-[436px] w-[60vw] h-[50px] lg:h-[70px] bg-gradient-to-l from-[#AD5389] to-[#BB23DA] rounded-lg text-white text-lg md:text-[25px] font-bold">
          All Services
        </button>
      </div>
    </section>
  );
};

export default TopServices;

const ServiceCard = ({ salon }) => {
  const [authMode, setAuthMode] = useState(null);
  const router = useRouter();
  const { user } = useAuth();

  return (
    <div 
      className="snap-start flex-shrink-0  max-w-[80vw] md:w-[34vw] lg:w-[25vw]  bg-white border border-[#A0A0A0] rounded-md p-2 md:p-4"
    >
      <div onClick={() => router.push(`/s_services?salonId=${salon.id}&salonName=${encodeURIComponent(salon.salonName || salon.name)}`)} >
        {/* Image */}
        <div className="relative h-[120px] lg:h-[140px] w-full rounded-md overflow-hidden mb-2">
          <img
            src={salon.profile_image || "/images/services/s15.png"}
            alt={salon.salonName}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center">
            <Heart className="w-4 h-4 text-neutral-800" />
          </div>
        </div>

        {/* Content */}
        <div>
          <div className="flex justify-between items-center">
            <h3 className="text-[#353535] text-base font-semibold">{salon.salonName || salon.name}</h3>
          </div>
          <p className="text-sm lg:text-xs text-[#353535] mt-1 line-clamp-1">
            {salon.address}
          </p>

          {/* Rating and Reviews */}
          <div className="flex items-center mt-2 gap-2">
            <Star className="w-4 h-4 text-[#FFC64A] fill-[#FFC64A]" />
            <span className="text-sm lg:text-xs font-semibold text-[#353535]">
              {salon.rating_count > 0 ? (salon.total_rating / salon.rating_count).toFixed(1) : "0.0"} / 5
            </span>
            <div className="flex ml-2 -space-x-2">
              <div className="w-8 lg:w-6 h-8 lg:h-6 bg-[#BB23DA] rounded-full text-white text-[8px] flex items-center justify-center">
                {salon.rating_count || 0}+
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Bottom Buttons */}
      <div className="mt-3 flex gap-2">
        <button className="w-10 lg:w-8 w-10 lg:h-8 border border-[#D0D5DD] rounded-md flex items-center justify-center">
          <ShoppingCart className="w-6 lg:w-4 w-6 lg:h-4" />
        </button>
        <button 
          onClick={(e) => {
          const token = localStorage.getItem("token");
           if (!user || !user.role) {
              setAuthMode("login");
            } else if (user.role === "customer") {
              router.push(`/s_services?salonId=${salon.id}&salonName=${encodeURIComponent(salon.salonName || salon.name)}`);
            }
            e.stopPropagation();
          }}
          className="flex-1 h-8 bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white text-sm font-semibold rounded-md"
        >
           Book Appointment
        </button>
      </div>
      <AuthPopup mode={authMode} onClose={setAuthMode} />
    </div>
  );
};
