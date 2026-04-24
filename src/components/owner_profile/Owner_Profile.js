"use client";

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { FaTrash } from 'react-icons/fa';
import axios from 'axios';

const defaultTaglines = [
  "Style your look",
  "Relax and refresh",
  "Glow every day",
  "Beauty that lasts",
];

function TagInput({ label, initialTags, onTagsChange }) {
  const [tags, setTags] = useState(initialTags);
  const [inputValue, setInputValue] = useState('');

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && inputValue.trim() !== '') {
      e.preventDefault();
      const newTags = [...tags, inputValue.trim()];
      setTags(newTags);
      setInputValue('');
      if (onTagsChange) onTagsChange(newTags);
    }
  };

  const handleRemoveTag = (indexToRemove) => {
    const newTags = tags.filter((_, index) => index !== indexToRemove);
    setTags(newTags);
    if (onTagsChange) onTagsChange(newTags);
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-poppins mb-1">{label}</label>
      <div className="w-full lg:w-[1100px] border px-4 py-2 rounded bg-gray-50 border-gray-300 min-h-[50px] flex flex-wrap gap-2">
        {tags.map((tag, index) => (
          <span key={index} className="bg-[#BB23DA] hover:bg-[#a01fc0] text-white px-4 py-1 rounded-full text-sm flex items-center gap-1">
            {tag}
            <button type="button" onClick={() => handleRemoveTag(index)} className="ml-1">
              X
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleAddTag}
          className="flex-1 min-w-[120px] bg-gray-50 border-none focus:outline-none"
          placeholder=""
        />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const [status, setStatus] = useState('open');
  const [activeTab, setActiveTab] = useState('Edit Profile');
  const [photos, setPhotos] = useState(["/banner.jpg", "/banner.jpg", "/banner.jpg", "/banner.jpg"]);
  const [salonName, setSalonName] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [phone_number, setPhone_number] = useState('');
  const [aboutSalon, setAboutSalon] = useState('');
  const [barber_names, setBarber_names] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'

  // New service form state
  const [showAddServiceForm, setShowAddServiceForm] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceImage, setNewServiceImage] = useState(null);
  const [newServiceImagePreview, setNewServiceImagePreview] = useState('');

  // Auto-dismiss success message after 3 seconds
  useEffect(() => {
    if (message && messageType === 'success') {
      const timer = setTimeout(() => {
        setMessage('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message, messageType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setMessage('No authentication token found. Please login again.');
        setMessageType('error');
        setLoading(false);
        return;
      }

      console.log('Token:', token.substring(0, 20) + '...'); // Debug token
      console.log('Request body:', {
        salonName: salonName.trim(),
        address: address.trim(),
        email: email.trim(),
        phone_number: phone_number.trim(),
        barber_names,
        aboutSalon: aboutSalon.trim(),
        salonStatus: status
      });

      const response = await axios.put(
        "http://localhost:5000/api/owner/update-profile",
        {
          salonName: salonName.trim(),
          address: address.trim(),
          email: email.trim(),
          phone_number: phone_number.trim(),
          barber_names,
          aboutSalon: aboutSalon.trim(),
          salonStatus: status
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Reset form fields on successful update
      setSalonName('');
      setAddress('');
      setEmail('');
      setPhone_number('');
      setAboutSalon('');
      setBarber_names([]);
      setStatus('open');

      setMessage('update successfully');
      setMessageType('success');
      console.log('Profile updated:', response.data);
    } catch (error) {
      console.error('Error updating profile:', error);
      console.error('Error status:', error.response?.status);
      console.error('Error data:', error.response?.data);
      
      if (error.response?.status === 404) {
        setMessage('API endpoint not found. Please check your backend server is running.');
      } else if (error.response?.status === 401) {
        setMessage('Authentication failed. Please login again.');
      } else {
        setMessage(error.response?.data?.message || 'Failed to update profile. Please try again.');
      }
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setMessage('No authentication token found. Please login again.');
        setMessageType('error');
        setLoading(false);
        return;
      }

      if (!newServiceName.trim() || !newServicePrice || !newServiceImage) {
        setMessage('Please fill all fields and select an image.');
        setMessageType('error');
        setLoading(false);
        return;
      }

      const formData = new FormData();
      formData.append('name', newServiceName.trim());
      formData.append('price', parseFloat(newServicePrice));
      formData.append('serviceImg', newServiceImage);

      console.log('Creating service:', {
        name: newServiceName.trim(),
        price: parseFloat(newServicePrice),
        image: newServiceImage.name
      });

      const response = await axios.post(
        "http://localhost:5000/api/service/create-service",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      // Add the new service to local state
      const newService = {
        id: response.data.service.id,
        name: response.data.service.name,
        rate: response.data.service.price.toString(),
        tagline: "add tagline here",
        image: response.data.service.serviceImg,
        editing: false,
        customTagline: "",
      };

      setServices(prev => [...prev, newService]);

      // Reset form
      setNewServiceName('');
      setNewServicePrice('');
      setNewServiceImage(null);
      setNewServiceImagePreview('');
      setShowAddServiceForm(false);

      setMessage('Service created successfully!');
      setMessageType('success');
      console.log('Service created:', response.data);
    } catch (error) {
      console.error('Error creating service:', error);
      console.error('Error status:', error.response?.status);
      console.error('Error data:', error.response?.data);
      
      if (error.response?.status === 404) {
        setMessage('API endpoint not found. Please check your backend server is running.');
      } else if (error.response?.status === 401) {
        setMessage('Authentication failed. Please login again.');
      } else {
        setMessage(error.response?.data?.message || 'Failed to create service. Please try again.');
      }
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewServiceImage(file);
      setNewServiceImagePreview(URL.createObjectURL(file));
    }
  };

  const [services, setServices] = useState([]);
  const [activeService, setActiveService] = useState(null);
  const [servicesLoading, setServicesLoading] = useState(false);

  // Fetch services from API
  const fetchServices = async () => {
    setServicesLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No authentication token found');
        return;
      }

      const response = await axios.get(
        "http://localhost:5000/api/service/get-services",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          }
        }
      );

      // Map API response to frontend structure
      const mappedServices = response.data.services.map((service) => ({
        id: service.id,
        name: service.name,
        rate: service.price,
        tagline: "Style your look", // Default tagline since API doesn't have it
        image: service.serviceImg,
        editing: false,
        customTagline: "",
      }));

      setServices(mappedServices);
      console.log('Services fetched:', mappedServices);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setServicesLoading(false);
    }
  };

  // Fetch services when "Your Services" tab is active
  useEffect(() => {
    if (activeTab === 'Your Services') {
      fetchServices();
    }
  }, [activeTab]);


  const toggleEdit = (id) => {
    setServices((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, editing: !s.editing } : s
      )
    );
  };

  const handleChange = (id, field, value) => {
    setServices((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, [field]: value } : s
      )
    );
  };

  return (
    <div className="bg-white text-white min-h-screen">
      {/* Banner */}
      <div className="relative">
        <Image
          src="/banner.jpg"
          alt="Salon Banner"
          width={1920}
          height={400}
          className="w-full h-64 object-cover"
        />
        {/* Profile Header */}
        <div className="absolute inset-x-0 -bottom-[70%] flex flex-col items-center ">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg ">
            <Image src="/user.jpg" alt="User" width={128} height={128} className="w-full h-full object-cover" />
          </div>
          <h2 className="text-xl font-poppins mt-4 text-black">Kalpesh Mankar</h2>
          <p className="text-black text-sm mt-1">Salon Owner</p>

          {/* Tabs */}
          <div className="flex mt-6">
            <button
              className={`px-4 py-2 text-sm font-medium ${
                activeTab === 'Edit Profile' ? 'text-[#BB23DA] border-b-2 border-[#BB23DA] ' : 'text-black'
              }`}
              onClick={() => setActiveTab('Edit Profile')}
            >
              Edit Profile
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium ${
                activeTab === 'Photos' ? 'text-[#BB23DA] border-b-2  border-[#BB23DA]' : 'text-black'
              }`}
              onClick={() => setActiveTab('Photos')}
            >
              Photos
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium ${
                activeTab === 'Your Services' ? 'text-[#BB23DA] border-b-2  border-[#BB23DA]' : 'text-black'
              }`}
              onClick={() => setActiveTab('Your Services')}
            >
              Your Services
            </button>
          </div>
        </div>
      </div>

      {/* White Background with Name and Form */}
      {activeTab === 'Edit Profile' && (
        <section className="bg-white text-black pt-40 pb-[150px] md:pb-[160px] lg:pb-[140px] px-4 ">
          <div className="w-full max-w-screen-md mx-auto relative lg:left-[-200px] px-4 ">
            <h2 className="text-xl font-poppins mb-4 mt-16">Edit Profile</h2>

            {message && (
              <div className={`mb-4 p-2 rounded-lg border-2 ${
                messageType === 'success' 
                  ? 'bg-green-50 text-green-800 border-green-300 text-sm font-normal' 
                  : 'bg-red-50 text-red-800 border-red-300 font-medium'
              }`}>
                {message}
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-poppins mb-1">Salon Name</label>
                <input
                  type="text"
                  value={salonName}
                  onChange={(e) => setSalonName(e.target.value)}
                  className="w-full lg:w-[1100px] border px-4 py-2 rounded bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#BB23DA] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-poppins mb-1">Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full lg:w-[1100px] border px-4 py-2 rounded bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#BB23DA] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-poppins mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full lg:w-[1100px] border px-4 py-2 rounded bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#BB23DA] focus:border-transparent"
                />
              </div>
             
             

              <div>
                <label className="block text-sm font-poppins mb-1">Phone Number</label>
                <div className="w-full lg:w-[1100px]">
                  <div className="flex flex-row gap-2">
                    <span className="px-4 py-2 border rounded bg-gray-100 text-center w-auto text-gray-700">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={phone_number}
                      onChange={(e) => setPhone_number(e.target.value)}
                      className="border px-4 py-2 rounded flex-1 w-full bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#BB23DA] focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
              <TagInput label="Barbers" initialTags={barber_names} onTagsChange={setBarber_names} />
              <TagInput label="Timing" initialTags={['10:00 AM', '12:00 PM', '01:00 PM', '03:00 PM']} />
              <TagInput label="Services" initialTags={['Hair Cut', 'Beard Trim', 'Hair Curl', 'Hair Spa', 'Hair Straightening']} />

              <div>
                <label className="block text-sm font-poppins mb-1">About Salon</label>
                <input 
                  type="text" 
                  name="aboutSalon" 
                  id="" 
                  value={aboutSalon} 
                  onChange={(e) => setAboutSalon(e.target.value)} 
                  className="w-full lg:w-[1100px] border px-4 py-2 rounded bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#BB23DA] focus:border-transparent"
                />
              </div>

              <div>
                <h2 className="text-lg font-poppins mb-2">Salon Status</h2>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="open"
                      checked={status === 'open'}
                      onChange={() => setStatus('open')}
                    />
                    <span>Open</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer ">
                    <input
                      type="radio"
                      name="status"
                      value="closed"
                      checked={status === 'closed'}
                      onChange={() => setStatus('closed')}
                      
                    />
                    <span>Close</span>
                  </label>
                </div>
              </div>


               <button
              type="submit"
              disabled={loading}
              className="w-full h-10 bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white rounded-md mt-2 text-lg hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Updating...' : 'Submit'}
            </button>
          
              
            </form>
          </div>
        </section>
      )}

      {/* Photos Section */}
      {activeTab === "Photos" && (
        <section className="bg-white text-black pt-40 pb-[150px] md:pb-[160px] lg:pb-[140px] px-4">
          <div className="max-w-screen-lg mx-auto">

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
              {photos.map((photo, index) => (
                <div
                  key={index}
                  className="relative group aspect-[3/4] rounded-lg overflow-hidden shadow-md"
                >
                  <Image
                    src={photo}
                    alt={`Photo ${index + 1}`}
                    fill
                    className="w-full h-full object-cover"
                  />

                  {/* Delete Button*/}
                  <button
                    onClick={() =>
                      setPhotos((prev) => prev.filter((_, i) => i !== index))
                    }
                    className="absolute top-2 right-2 bg-black bg-opacity-60 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition"
                  >
                    <FaTrash size={14} />
                  </button>
                </div>
              ))}

              {/* Add More Images */}
              <div className="flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg aspect-[3/4] cursor-pointer hover:bg-gray-50">
                <label
                  htmlFor="file-upload"
                  className="flex flex-col items-center justify-center cursor-pointer"
                >
                  <span className="text-gray-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-10 w-10 mb-2"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                  </span>
                  <span className="text-[#BB23DA] font-semibold">
                    Add More Images +
                  </span>
                </label>
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === "Your Services" && (
        <section className="w-[95vw] md:w-[80vw] grid grid-cols-2 md:grid-cols-3 bg-white pt-60 md:mt-[15vw] mb-[30vw] md:mb-[15vw] gap-3 md:gap-6 p-2 md:p-6 mx-auto auto-rows-fr transition-all duration-500 ease-in-out">
          {services.map((service) => {
            const isCustom = !defaultTaglines.includes(service.tagline);
            const isActive = activeService === service.id;
            
            return (
              <div
                key={service.id}
                  
                  onClick={() => {
                  // Only activate expand if screen width < 768px (mobile)
                  if ((window.innerWidth < 768) && !service.editing) {
                    setActiveService(isActive ? null : service.id);
                    setServices((prev) => 
                      prev.map((s) => 
                        s.id === activeService ? { ...s, editing: false} : s
                      )
                    );
                  }
                }}
                className={`group relative flex flex-col aspect-[4/3] bg-white border border-gray-150 rounded-xl p-3 shadow-sm hover:shadow-md transition overflow-hidden
                  ${
                    isActive 
                      ? "md:col-span-3 md:row-span-3 col-span-2 row-span-2 bg-blue-10 scale-100"
                      : ""
                  }`}
              >
                
                <div className="absolute w-[15%] h-[10%] bottom-5 left-8 bg-[rgba(187,35,218,0.7)] blur-[70.76px] -z-10"></div>

                <div className="absolute w-[25%] h-[30%] top-10 right-10 bg-[rgba(173,83,137,0.7)] blur-[61.0196px]  -z-10"></div>
                {/* Image Section */}
                <div className={`"relative md:h-[150px] w-full bg-gray-100 rounded-lg overflow-hidden mb-2 
                  ${
                    isActive 
                      ? ""
                      : ""
                  }`}
                >
                  <img
                    src={service.image}
                    alt={service.name}
                    className="h-full w-full object-cover"
                  />

                  {/* Floating Edit/Save button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // prevent card toggle
                      if (window.innerWidth < 768) {
                        if (isActive){  
                          toggleEdit(service.id); 
                        } else {
                            setActiveService(isActive ? null : service.id);
                            setServices((prev) => 
                              prev.map((s) => 
                                s.id === activeService ? { ...s, editing: false} : s
                              )
                            );
                            toggleEdit(service.id); 
                        }
                      } else {
                        toggleEdit(service.id);
                      }

                    }}
                    className="absolute top-4 right-4 bg-[#BB23DA] hover:bg-[#a01fc0] text-white px-3 py-1 rounded-md text-xs shadow-sm transition opacity-0 group-hover:opacity-100"
                  >
                    {(service.editing) ? "Save" : "Edit"}
                  </button>
                </div>

                {/* Content Section */}
                <div className="flex flex-col gap-2">
                  {/* Title & Rate */}
                  {service.editing ? (
                    <>
                      <input
                        className={`w-full text-base font-semibold border-b border-gray-300 focus:outline-none bg-transparent text-[#353535]
                          ${
                            isActive 
                              ? "text-xl mt-2"
                              : ""
                          }`}
                        value={service.name}
                        onChange={(e) => handleChange(service.id, "name", e.target.value)}
                      />
                      <input
                        className={`"w-full text-sm font-semibold border-b border-gray-300 focus:outline-none bg-transparent text-[#353535]
                          ${
                            isActive 
                              ? "text-xl mt-2"
                              : ""
                          }`}
                        value={service.rate}
                        onChange={(e) => handleChange(service.id, "rate", e.target.value)}
                      />
                    </>
                  ) : (
                    <div className="flex justify-between items-center">
                      <h3 className={`text-[#353535] text-[3vw] md:text-base font-semibold
                        ${
                          isActive 
                            ? "text-[25px] mt-2"
                            : ""
                        }`}
                      >
                        {service.name}
                      </h3>
                      <span className={`text-[#353535] font-semibold text-[3vw] md:text-sm lg:text-md
                        ${
                          isActive 
                            ? "text-[25px] mt-2"
                            : ""
                        }`}
                      >
                        {service.rate === "cost" ? "" : "₹"}
                        {service.rate}
                      </span>
                    </div>
                  )}

                  {/* Tagline */}
                  {service.editing ? (
                    <select
                      className={`w-full border rounded-md px-2 py-1 bg-white text-[#353535] border-gray-300 focus:outline-none text-sm
                       ${
                          isActive 
                            ? "text-xl mt-2"
                            : ""
                        }`}

                      value={isCustom ? "Custom" : service.tagline}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === "Custom") {
                          handleChange(service.id, "tagline", "");
                        } else {
                          handleChange(service.id, "tagline", value);
                        }
                      }}
                    >
                      {defaultTaglines.map((t, i) => (
                        <option key={i} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className={`text-[2.5vw] md:text-sm text-[#555] line-clamp-2
                      ${
                        isActive 
                          ? "text-[22px]"
                          : ""
                      }`}
                    >
                      {service.tagline}
                    </p>
                  )}
                </div>
              </div>

            );
          })}

          {/* Add new service card */}
          <div
            onClick={() => setShowAddServiceForm(true)}
            className="aspect-[4/3] p-8 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-2xl bg-white hover:bg-gray-50 transition cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-10 h-10 text-gray-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 4v16m8-8H4"
              />
            </svg>
            <span className="mt-2 text-gray-600 font-medium">Add New Service</span>
          </div>

        </section>
      )}

      {/* Add Service Modal/Form */}
      {showAddServiceForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Add New Service</h3>
              <button
                onClick={() => {
                  setShowAddServiceForm(false);
                  setNewServiceName('');
                  setNewServicePrice('');
                  setNewServiceImage(null);
                  setNewServiceImagePreview('');
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            <form onSubmit={handleCreateService} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Service Name</label>
                <input
                  type="text"
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  className="w-full border px-3 py-2 rounded-md bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#BB23DA] focus:border-transparent"
                  placeholder="Enter service name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                <input
                  type="number"
                  value={newServicePrice}
                  onChange={(e) => setNewServicePrice(e.target.value)}
                  className="w-full border px-3 py-2 rounded-md bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#BB23DA] focus:border-transparent"
                  placeholder="Enter price"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Service Image</label>
                <div className="flex items-center space-x-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    id="service-image-upload"
                    required
                  />
                  <label
                    htmlFor="service-image-upload"
                    className="flex items-center justify-center w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-[#BB23DA] transition-colors"
                  >
                    {newServiceImagePreview ? (
                      <img
                        src={newServiceImagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path>
                      </svg>
                    )}
                  </label>
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">
                      {newServiceImage ? newServiceImage.name : 'Click to upload image'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddServiceForm(false);
                    setNewServiceName('');
                    setNewServicePrice('');
                    setNewServiceImage(null);
                    setNewServiceImagePreview('');
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white rounded-md hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating...' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}