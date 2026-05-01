'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import AuthPopup from "@/components/signup_login/AuthPopup";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from 'next/router';
import axios from 'axios';

const chunkArray = (arr, size) => {
  const result = [];
  if (!arr) return result;
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
};

const tabs = ['All', 'Haircut', 'Beard', 'Hair Spa', 'Straightening Or Curls'];

const SalonServices = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [allServices, setAllServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const tabRefs = useRef([]);
  const router = useRouter();

  const servicesPerPage = 9;

  useEffect(() => {
    const fetchServices = async () => {
      const { salonId } = router.query;
      if (!router.isReady) return;

      try {
        const url = salonId 
          ? `http://localhost:5000/api/service/all-services?saloon_id=${salonId}`
          : "http://localhost:5000/api/service/all-services";
          
        const res = await axios.get(url);
        const mappedServices = res.data.services.map(s => ({
          id: s.id,
          image: s.serviceImg || '/images/services/s1.jpg',
          title: s.name,
          subtitle: s.category || 'Other',
          price: s.price,
          description: `Professional ${s.name} service available now.`,
          rating: '4.5',
          reviews: 128,
          reviewers: ['/images/profile/p1.png','/images/profile/p2.png','/images/profile/p3.png','/images/profile/p4.png'],
        }));
        setAllServices(mappedServices);
        setFilteredServices(mappedServices);
      } catch (error) {
        console.error("Error fetching services:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, [router.isReady, router.query.salonId]);

  const handleTabSelect = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);

    if (tab === 'All') {
      setFilteredServices(allServices);
    } else {
      const filtered = allServices.filter(service => 
        service.subtitle.toLowerCase() === tab.toLowerCase()
      );
      setFilteredServices(filtered);
    }
  };

  useEffect(() => {
    const index = tabs.indexOf(activeTab);
    const ref = tabRefs.current[index];
    if (ref) {
      setIndicatorStyle({
        left: ref.offsetLeft,
        width: ref.offsetWidth,
      });
    }
  }, [activeTab, tabs]);

  const paginatedServices = filteredServices.slice(
    (currentPage - 1) * servicesPerPage,
    currentPage * servicesPerPage
  );

  const rows = chunkArray(paginatedServices, 3);

  const nextPage = () => {
    const totalPages = Math.ceil(filteredServices.length / servicesPerPage);
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
      window.scrollTo({ top: 400, behavior: 'smooth' });
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
      window.scrollTo({ top: 400, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#BB23DA]"></div>
      </div>
    );
  }

  return (
    <section className="relative w-full h-full mt-[4.6vw] mb-[20vw]">
      <div className="relative w-full max-w-[65vw] mx-auto mt-[4.6vw]">
        <div className="flex justify-between relative overflow-x-auto scrollbar-hide gap-4 pb-2">
          {tabs.map((tab, idx) => (
            <button
              key={tab}
              ref={(el) => (tabRefs.current[idx] = el)}
              onClick={() => handleTabSelect(tab)}
              className={`relative text-[2.3vw] md:text-[1.6vw] whitespace-nowrap tracking-wider font-poppins transition-all duration-300 ${
                activeTab === tab ? 'text-[#BB23DA]' : 'text-[#353535]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div
          className="absolute bottom-0 h-[2px] bg-[#BB23DA] rounded transition-all duration-300 ease-in-out hidden md:block"
          style={indicatorStyle}
        />
      </div>

      <div className="relative w-[90vw] h-full mt-[6.2vw] mb-[20vw] mx-auto">
        <div className="flex flex-col gap-[4vw] w-[90vw] mx-auto overflow-hidden">
          {rows.length > 0 ? (
            rows.map((row, rowIndex) => (
              <div
                key={rowIndex}
                className="flex md:flex-row flex-nowrap overflow-x-auto md:overflow-visible md:justify-center gap-[2.6vw] left-[1vw] scrollbar-hide"
              >
                {row.map((item, index) => (
                  <div className="flex-shrink-0 w-[85vw] md:w-[28vw]" key={item.id || index}>
                    <ProductCard {...item} />
                  </div>
                ))}
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 py-10">No services found for this category.</p>
          )}
        </div>

        {filteredServices.length > servicesPerPage && (
          <div className="flex justify-center items-center gap-4 mt-[5vw] mb-[30vw] md:mb-[-5vw]">
            <button
              onClick={prevPage}
              className="px-6 py-2 text-[16px] font-semibold text-[#353535] rounded-[8px] hover:bg-[#DDDDDD]"
            >
              Previous
            </button>
            {[...Array(Math.ceil(filteredServices.length / servicesPerPage))].map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentPage(index + 1);
                  window.scrollTo({ top: 400, behavior: 'smooth' });
                }}
                className={`px-4 py-2 text-[16px] font-semibold rounded-full ${
                  currentPage === index + 1
                    ? "bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white"
                    : "text-[#353535]"
                }`}
              >
                {index + 1}
              </button>
            ))}
            <button
              onClick={nextPage}
              className="px-6 py-2 text-[16px] font-semibold text-[#353535] rounded-[8px] hover:bg-[#DDDDDD]"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default SalonServices;

const ProductCard = ({
  id,
  image,
  title,
  subtitle,
  price,
  description,
  rating,
  reviews,
  reviewers = [],
}) => {
  
  const [authMode, setAuthMode] = useState(null);
  const router = useRouter();
  const { user } = useAuth();
  
  return (
    <div className="relative w-[82vw] sm:w-[28vw] h-[72vw] sm:h-[24.432vw] bg-white border border-[#A0A0A0] rounded-[2vw] sm:rounded-[0.3vw] p-[2.5vw] sm:p-[1vw] box-border">
      {/* Container */}
      <div className="absolute top-[2.5vw] sm:top-[1vw] left-[2.5vw] sm:left-[1vw] w-[77vw] sm:w-[26vw] h-[52vw] sm:h-[20vw]">
        
        {/* Image */}
        <div className="relative w-full h-[30vw] sm:h-[10.8vw]">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover rounded-[2vw] sm:rounded-[0.5vw]"
          />
          {/* Like Button */}
          <div className="absolute top-[1vw] right-[1vw] w-[6vw] sm:w-[2vw] h-[6vw] sm:h-[2vw] bg-white rounded-full flex items-center justify-center">
            <Heart className="w-[3.5vw] sm:w-[1.2vw]" color="#191D23" />
          </div>
        </div>

        {/* Content */}
        <div className="absolute top-[32.5vw] sm:top-[11.2vw] w-full h-[25vw] sm:h-[9vw]">
          {/* Header */}
          <div className="relative">
            <p className="text-[2.5vw] sm:text-[0.7vw] text-[#64748B] font-poppins">
              {subtitle}
            </p>
            <h3 className="text-[3.5vw] sm:text-[1vw] font-semibold text-[#353535] font-poppins">
              {title}
            </h3>
            <span className="absolute top-0 right-0 text-[4vw] sm:text-[1.2vw] font-extrabold text-[#353535] font-poppins">
              ₹{price}
            </span>
          </div>

          {/* Description */}
          <p className="absolute top-[8.5vw] sm:top-[2.8vw] text-[3.2vw] sm:text-[0.95vw] text-[#64748B] w-full font-poppins line-clamp-2">
            {description}
          </p>

          {/* Rating */}
          <div className="absolute top-[18.5vw] sm:top-[6.5vw] flex items-center space-x-[1.5vw] sm:space-x-[0.5vw]">
            <Star className="w-[5vw] sm:w-[1.8vw] h-[5vw] sm:h-[1.8vw] text-[#FFC64A] fill-[#FFC64A]" />
            <p className="text-[#353535] font-semibold text-[2.5vw] sm:text-[0.75vw]">{rating} / 5</p>
            <div className="w-[4vw] sm:w-[1.4vw] h-[4vw] sm:h-[1.4vw] bg-[#BB23DA] text-white text-[1.5vw] sm:text-[0.45vw] rounded-full flex items-center justify-center ml-[2vw] sm:ml-[1.5vw] z-10">
              +{reviews}
            </div>
            <div className="flex ml-[1vw] sm:ml-[0.5vw]">
              {reviewers.map((r, i) => (
                <img
                  key={i}
                  src={r}
                  alt="user"
                  className="w-[4vw] sm:w-[1.4vw] h-[4vw] sm:h-[1.4vw] rounded-full border border-white -ml-[2vw] sm:-ml-[0.7vw]"
                  style={{ zIndex: 5 - i }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="absolute bottom-[2.5vw] sm:bottom-[1vw] left-[2.5vw] sm:left-[1vw] flex w-[77vw] sm:w-[26vw] h-[8vw] sm:h-[2.4vw]">
        <button className="w-[10vw] sm:w-[3.5vw] h-full bg-white border border-[#D0D5DD] rounded-[1vw] sm:rounded-[0.2vw] flex items-center justify-center">
          <ShoppingCart className="w-[3.5vw] sm:w-[1.3vw]" color="#A0A0A0" />
        </button>
        <button
          onClick={async () => {
            // Debug logging
            console.log("Book Now user:", user);
            let token = user?.token || localStorage.getItem("token");
            // Try user.role, user.type, then localStorage
            let role = user?.role || user?.type || localStorage.getItem("role");
            console.log("Book Now token:", token);
            console.log("Book Now role:", role);
            if (token && role === "customer") {
              router.push(`/schedule?serviceId=${id}`);
            } else {
              setAuthMode("login");
            }
          }}
          className="ml-[2vw] sm:ml-[1vw] w-[67vw] sm:w-[23vw] h-full bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white rounded-[1vw] sm:rounded-[0.2vw] font-semibold font-manrope text-[3vw] sm:text-[0.9vw]">
          Book Now
        </button>
      </div>
      <AuthPopup mode={authMode} onClose={setAuthMode} />
    </div>
  );
};
