'use client';
import Image from "next/image";
import { Heart, ShoppingCart, ChevronLeft, ChevronRight, Star } from "lucide-react";
import React, { useState, useRef, useEffect } from 'react';
import AuthPopup from "@/components/signup_login/AuthPopup";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from 'next/router';
import axios from 'axios';

const PopularServices = () => {
  const scrollRef = useRef(null);
  const router = useRouter();
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/service/all-services");
        // Take first 10 for popular section
        setServices(res.data.services.slice(0, 10));
      } catch (error) {
        console.error("Error fetching services:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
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
        Popular services at <span className="text-[#BB23DA]">BarberX</span>
      </h2>

      <div className="md:h-[400px] overflow-hidden">
        <div 
          ref={scrollRef}
          className="max-h-[1000px] md:max-h-none md:h-[450px] overflow-y-auto md:overflow-x-auto scrollbar-hide"
        >
          <div className="flex flex-col md:flex-row gap-6 ml-[1.5vw]">
            {services.length > 0 ? (
              services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))
            ) : (
              <p className="text-center text-gray-500 w-full">No services available.</p>
            )}
          </div>
        </div>
      </div>

        {/* Arrows for larger screens */}
        {services.length > 3 && (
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
      {!user && (
        <div className="mt-12 flex justify-center">
          <button
            onClick={() => router.push('/get_listed')}   
            className="w-full max-w-[50vw] md:max-w-[436px] w-[60vw] h-[50px] lg:h-[70px] bg-gradient-to-l from-[#AD5389] to-[#BB23DA] rounded-lg text-white text-lg md:text-[25px] font-bold">
            Get Listed
          </button>
        </div>
      )}
    </section>
  );
};

export default PopularServices;

const ServiceCard = ({ service }) => {
  const [authMode, setAuthMode] = useState(null);
  const router = useRouter();
  const { user } = useAuth();

  return (
    <div className="snap-start flex-shrink-0  max-w-[80vw] md:w-[34vw] lg:w-[25vw]  bg-white border border-[#A0A0A0] rounded-md p-2 md:p-4">
      
      <div onClick={() => router.push(`/s_services?salonId=${service.salon_id}`)} >
      
        {/* Image */}
        <div className="relative h-[120px] lg:h-[140px] w-full rounded-md overflow-hidden mb-2">
          <img
            src={service.serviceImg || "/images/services/s10.png"}
            alt={service.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center">
            <Heart className="w-4 h-4 text-neutral-800" />
          </div>
        </div>

        {/* Content */}
        <div>
          <p className="text-[#64748B] text-sm lg:text-xs">{service.category || 'Salon Service'}</p>
          <div className="flex justify-between items-center">
            <h3 className="text-[#353535] text-base font-semibold">{service.name}</h3>
            <span className="text-[#353535] font-bold text-sm lg:text-lg">₹{service.price}</span>
          </div>
          <p className="text-sm lg:text-sx text-[#64748B] line-clamp-2">
            Professional {service.name} service at its best.
          </p>
          {/* We don't have location here directly, could fetch from owner if needed */}
          <p className="text-sm lg:text-xs text-[#353535] mt-1 italic">
            Book now for the best experience.
          </p>

          {/* Rating and Reviews */}
          <div className="flex items-center mt-2 gap-2">
            <Star className="w-4 h-4 text-[#FFC64A] fill-[#FFC64A]" />
            <span className="text-sm lg:text-xs font-semibold text-[#353535]">
              {service.owner?.rating_count > 0 ? (service.owner.total_rating / service.owner.rating_count).toFixed(1) : "0.0"} / 5
            </span>
            <div className="flex ml-2 -space-x-2">
              <div className="w-8 lg:w-6 h-8 lg:h-6 bg-[#BB23DA] rounded-full text-white text-[8px] flex items-center justify-center">
                {service.owner?.rating_count || 0}+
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
          className="flex-1 h-8 bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white text-sm font-semibold rounded-md"
          onClick={() => {
            if (!user) {
              setAuthMode("login")
            } else {
              router.push(`/schedule?serviceId=${service.id}`);
            }
          }}
        >
          Book Appointment
        </button>
      </div>
      <AuthPopup mode={authMode} onClose={setAuthMode} />
    </div>
  );
};