'use client';
import React, { useState, useEffect } from 'react';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import AuthPopup from "@/components/signup_login/AuthPopup";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from 'next/router';
import axios from 'axios';

// Chunk array into rows of 3
const chunkArray = (array, size) => {
  const result = [];
  for (let i = 0; i < array.length; i += size) {
    result.push(array.slice(i, i + size));
  }
  return result;
};

const ProductsGrid = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      const fetchServices = async () => {
        try {
          const res = await axios.get("http://localhost:5000/api/service/all-services");
          const mappedServices = res.data.services.map(s => ({
            id: s.id,
            image: s.serviceImg || '/images/services/s1.jpg',
            title: s.name,
            subtitle: s.category || 'Hair & Styling',
            price: s.price,
            description: `Professional ${s.name} service at your favorite salon.`,
            rating: '4.5',
            reviews: 128,
            reviewers: [
              '/images/profile/p1.png',
              '/images/profile/p2.png',
              '/images/profile/p3.png',
              '/images/profile/p4.png',
            ],
            salon_id: s.salon_id,
          }));
          setServices(mappedServices);
        } catch (error) {
          console.error("Error fetching services:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchServices();
    }, []);

    const servicePerPage = 12;
    const startIndex = (currentPage - 1) * servicePerPage;
    const currentServices = services.slice(startIndex, startIndex + servicePerPage);

    const nextPage = () => {
      if (currentPage < Math.ceil(services.length / servicePerPage)) {
        window.scrollTo({ top: 400, behavior: 'smooth' });
        setCurrentPage(currentPage + 1);
      }
    };

    const prevPage = () => {
      if (currentPage > 1) {
        window.scrollTo({ top: 400, behavior: 'smooth' });
        setCurrentPage(currentPage - 1);
      }
    };

    if (loading) {
      return (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#BB23DA]"></div>
        </div>
      );
    }

    const rows = chunkArray(currentServices, 3);
    
    return (
      <section className="relative w-full h-full mt-[4.6vw] mb-[20vw] px-[5.4vw]">
        <h2 className="text-center text-[#353535] font-semibold text-[4vw] leading-tight py-[5vw]">
          Services at <span className="text-[#BB23DA]">BarberX</span>
        </h2>

        <div className="flex flex-col gap-[4vw]">
          {rows.length > 0 ? (
            rows.map((row, rowIndex) => (
              <div
                key={rowIndex}
                className="flex md:flex-row flex-nowrap overflow-x-auto md:overflow-visible md:justify-center gap-[1.5vw] scrollbar-hide"
              >
                {row.map((item, index) => (
                  <div className="flex-shrink-0 w-[85vw] md:w-[28vw]" key={item.id || index}>
                    <ProductCard {...item} services={services} />
                  </div>
                ))}
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 py-10">No services found.</p>
          )}
        </div>

        {/* Pagination */}
        {services.length > servicePerPage && (
          <div className="flex justify-center items-center gap-4 mt-[5vw]">
            <button
              onClick={prevPage}
              className="px-6 py-2 text-[16px] font-semibold text-[#353535] rounded-[8px] hover:bg-[#DDDDDD]"
            >
              Previous
            </button>
            {[...Array(Math.ceil(services.length / servicePerPage))].map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentPage(index + 1);
                  window.scrollTo({ top: 400, behavior: 'smooth' });
                }}
                className={`px-4 py-2 text-[16px] font-semibold rounded-full ${
                  currentPage === index + 1
                    ? 'bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white'
                    : 'text-[#353535]'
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
      </section>
    );
};

export default ProductsGrid;

// ----------------------
// ProductCard Component
// ----------------------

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
  services = [],
}) => {
  const [authMode, setAuthMode] = useState(null);
  const router = useRouter();
  const { user } = useAuth();

  return (
    <div className="relative w-[82vw] sm:w-[28vw] h-[72vw] sm:h-[24.432vw] bg-white border border-[#A0A0A0] rounded-[2vw] sm:rounded-[0.3vw] p-[2.5vw] sm:p-[1vw] box-border">
      {/* Container */}
      <div 
        onClick={() => router.push(`/s_services?salonId=${services.find(s => s.id === id)?.salon_id}`)}
        className="absolute top-[2.5vw] sm:top-[1vw] left-[2.5vw] sm:left-[1vw] w-[77vw] sm:w-[26vw] h-[52vw] sm:h-[20vw]"
      >
        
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
          onClick={() => {
            const token = localStorage.getItem("token");
            if (!token) {
              setAuthMode("login");
              return;
            }
            // Navigate to schedule page with serviceId
            router.push(`/schedule?serviceId=${id}`);
          }}
          className="ml-[2vw] sm:ml-[1vw] w-[67vw] sm:w-[23vw] h-full bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white rounded-[1vw] sm:rounded-[0.2vw] font-semibold font-manrope text-[3vw] sm:text-[0.9vw]"
        >
          Book Now
        </button>
      </div>
      <AuthPopup mode={authMode} onClose={setAuthMode} />
    </div>
  );
};
