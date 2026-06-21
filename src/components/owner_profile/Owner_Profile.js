"use client";

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { FaTrash, FaEdit } from 'react-icons/fa';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { saveSession } from '@/lib/session';

const serviceCategories = [
  "Haircut",
  "Beard",
  "Hair Spa",
  "Straightening Or Curls",
];

function TagInput({ label, initialTags, onTagsChange }) {
  const [tags, setTags] = useState(initialTags || []);
  const [inputValue, setInputValue] = useState('');

  // Sync tags with initialTags when it changes (e.g. after fetch)
  useEffect(() => {
    if (initialTags) {
      setTags(initialTags);
    }
  }, [initialTags]);

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && inputValue.trim() !== '') {
      e.preventDefault();
      const newTag = inputValue.trim();
      
      // Prevent duplicates (case-insensitive)
      if (tags.some(tag => tag.toLowerCase() === newTag.toLowerCase())) {
        alert(`${newTag} is already added!`);
        return;
      }

      const newTags = [...tags, newTag];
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
  const { user, setUser } = useAuth();
  const [status, setStatus] = useState('open');
  const [activeTab, setActiveTab] = useState('Edit Profile');
  const [photos, setPhotos] = useState(["/banner.jpg", "/banner.jpg", "/banner.jpg", "/banner.jpg"]);
  const [salonName, setSalonName] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [phone_number, setPhone_number] = useState('');
  const [aboutSalon, setAboutSalon] = useState('');
  const [barber_names, setBarber_names] = useState([]);
  const [ownerName, setOwnerName] = useState('Owner');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'
  const [profileImage, setProfileImage] = useState('/user.jpg');
  const [backgroundImage, setBackgroundImage] = useState('/banner.jpg');
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [backgroundImageFile, setBackgroundImageFile] = useState(null);
  const [newSalonImages, setNewSalonImages] = useState([]);

  // New service form state
  const [showAddServiceForm, setShowAddServiceForm] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceCategory, setNewServiceCategory] = useState('Haircut');
  const [newServiceImage, setNewServiceImage] = useState(null);
  const [newServiceImagePreview, setNewServiceImagePreview] = useState('');
  const [showSetupPopup, setShowSetupPopup] = useState(false);
  const [dataLoaded, setDataLoaded] = useState({ profile: false, services: false });

  // Auto-dismiss success message after 3 seconds
  useEffect(() => {
    if (message && messageType === 'success') {
      const timer = setTimeout(() => {
        setMessage('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message, messageType]);
  
  // Fetch owner profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Get token from localStorage or user context
        const token = localStorage.getItem('token') || user?.token;
        if (!token) return;

        const response = await axios.get("http://localhost:5001/api/owner/get-profile", {
          headers: { Authorization: `Bearer ${token}` }
        });

        const { owner } = response.data;
        if (owner) {
          setSalonName(owner.salonName || '');
          setAddress(owner.address || '');
          setEmail(owner.email || '');
          setPhone_number(owner.phone_number || '');
          setAboutSalon(owner.aboutSalon || '');
          setBarber_names(owner.barber_names || []);
          setStatus(owner.salonStatus || 'open');
          setOwnerName(owner.name || 'Owner');
          setProfileImage(owner.profile_image || '/user.jpg');
          setBackgroundImage(owner.background_image || '/banner.jpg');
          setPhotos(owner.saloonImg || []);

          // Sync context and session storage with latest data from DB
          if (user) {
            const updatedUser = {
              ...user,
              name: owner.name,
              profile_image: owner.profile_image
            };
            setUser(updatedUser);
            saveSession(updatedUser);
          }
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setDataLoaded(prev => ({ ...prev, profile: true }));
      }
    };

    fetchProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Submit button clicked!");
    setLoading(true);
    setMessage('');

    try {
      console.log("Current state variables:", {
        salonName, address, email, phone_number, barber_names, aboutSalon, status, photos, newSalonImages
      });

      const token = localStorage.getItem('token');
      if (!token) {
        console.log("No token found");
        setMessage('No authentication token found. Please login again.');
        setMessageType('error');
        setLoading(false);
        return;
      }

      console.log("Building FormData...");
      const formData = new FormData();
      formData.append('salonName', salonName?.toString().trim() || '');
      formData.append('address', address?.toString().trim() || '');
      formData.append('email', email?.toString().trim() || '');
      formData.append('phone_number', phone_number?.toString().trim() || '');
      
      if (Array.isArray(barber_names)) {
        barber_names.forEach(name => formData.append('barber_names', name));
      }
      
      formData.append('aboutSalon', aboutSalon?.toString().trim() || '');
      formData.append('salonStatus', status);

      if (profileImageFile) formData.append('profile', profileImageFile);
      if (backgroundImageFile) formData.append('background', backgroundImageFile);

      // Add existing photos as a JSON string
      formData.append('existingPhotos', JSON.stringify(photos));
      
      // Add new salon images
      if (Array.isArray(newSalonImages)) {
        newSalonImages.forEach(file => formData.append('salon_image', file));
      }

      console.log("FormData built successfully. Sending request...");

      const response = await axios.put(
        "http://localhost:5001/api/owner/update-profile",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      setMessage('update successfully');
      setMessageType('success');
      // Update local state with new owner name and images if they changed
      if (response.data.owner) {
        if (response.data.owner.name) setOwnerName(response.data.owner.name);
        if (response.data.owner.profile_image) setProfileImage(response.data.owner.profile_image);
        if (response.data.owner.background_image) setBackgroundImage(response.data.owner.background_image);
        if (response.data.owner.saloonImg) setPhotos(response.data.owner.saloonImg);
        
        // Update context to sync navbar
        const updatedUser = { 
          ...user, 
          name: response.data.owner.name, 
          profile_image: response.data.owner.profile_image 
        };
        setUser(updatedUser);
        saveSession(updatedUser);

        // Clear new file states
        setProfileImageFile(null);
        setBackgroundImageFile(null);
        setNewSalonImages([]);
      }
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
      formData.append('category', newServiceCategory);
      formData.append('serviceImg', newServiceImage);

      console.log('Creating service:', {
        name: newServiceName.trim(),
        price: parseFloat(newServicePrice),
        category: newServiceCategory,
        image: newServiceImage.name
      });

      const response = await axios.post(
        "http://localhost:5001/api/service/create-service",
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
        category: response.data.service.category || 'Haircut',
        image: response.data.service.serviceImg,
        editing: false,
      };

      setServices(prev => [...prev, newService]);

      // Reset form
      setNewServiceName('');
      setNewServicePrice('');
      setNewServiceCategory('Haircut');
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
        "http://localhost:5001/api/service/get-services",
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
        category: service.category || 'Haircut',
        image: service.serviceImg,
        editing: false,
      }));

      setServices(mappedServices);
      console.log('Services fetched:', mappedServices);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setServicesLoading(false);
      setDataLoaded(prev => ({ ...prev, services: true }));
    }
  };

  // Fetch services when "Your Services" tab is active
  useEffect(() => {
    if (activeTab === 'Your Services') {
      fetchServices();
    }
  }, [activeTab]);

  // Initial services fetch to check for setup popup
  useEffect(() => {
    fetchServices();
  }, []);

  // Logic to show setup popup
  useEffect(() => {
    if (dataLoaded.profile && dataLoaded.services) {
      // Show popup if either services or photos (saloonImg) are missing
      if (services.length === 0 || photos.length === 0) {
        setShowSetupPopup(true);
      }
    }
  }, [dataLoaded, services.length, photos.length]);


  const toggleEdit = async (id) => {
    const serviceToEdit = services.find(s => s.id === id);
    
    if (serviceToEdit && serviceToEdit.editing) {
      // Saving mode
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        if (!token) return;

        await axios.put(
          `http://localhost:5001/api/service/update-service/${id}`,
          {
            name: serviceToEdit.name,
            price: parseFloat(serviceToEdit.rate) || 0,
            category: serviceToEdit.category
          },
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        
        setServices((prev) =>
          prev.map((s) =>
            s.id === id ? { ...s, editing: false } : s
          )
        );
        
        setMessage('Service updated successfully!');
        setMessageType('success');
      } catch (error) {
        console.error('Error updating service:', error);
        setMessage('Failed to update service.');
        setMessageType('error');
      } finally {
        setLoading(false);
      }
    } else {
      // Entering edit mode
      setServices((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, editing: true } : s
        )
      );
    }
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
      <div className="relative group">
        {backgroundImage && backgroundImage !== 'undefined' && (
          <Image
            src={
              backgroundImage.startsWith('http') || backgroundImage.startsWith('/') || backgroundImage.startsWith('blob:') 
                ? backgroundImage 
                : `/${backgroundImage.replace(/\\/g, '/')}`
            }
            alt="Salon Banner"
            width={1920}
            height={400}
            className="w-full h-64 object-cover"
            priority
          />
        )}
        <button 
          onClick={() => document.getElementById('background-upload').click()}
          className="absolute top-4 right-4 bg-white p-2 rounded-full text-gray-700 hover:text-[#BB23DA] shadow-md transition z-20 pointer-events-auto"
        >
          <FaEdit size={20} />
        </button>
        <input 
          type="file" 
          id="background-upload" 
          className="hidden" 
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files[0];
            if (file) {
              setBackgroundImageFile(file);
              setBackgroundImage(URL.createObjectURL(file));
            }
          }}
        />
        {/* Profile Header */}
        <div className="absolute inset-x-0 -bottom-[70%] flex flex-col items-center z-10 pointer-events-none">
          <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg pointer-events-auto">
            {profileImage && profileImage !== 'undefined' && (
              <Image 
                src={
                  profileImage.startsWith('http') || profileImage.startsWith('/') || profileImage.startsWith('blob:') 
                    ? profileImage 
                    : `/${profileImage.replace(/\\/g, '/')}`
                } 
                alt="User" 
                width={128} 
                height={128} 
                className="w-full h-full object-cover" 
              />
            )}
          </div>
          <button 
            onClick={() => document.getElementById('profile-upload').click()}
            className="absolute translate-y-[90px] translate-x-[45px] bg-white p-2 rounded-full text-gray-700 hover:text-[#BB23DA] shadow-md transition pointer-events-auto z-20 border border-gray-200"
          >
            <FaEdit size={16} />
          </button>
            <input 
              type="file" 
              id="profile-upload" 
              className="hidden" 
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setProfileImageFile(file);
                  setProfileImage(URL.createObjectURL(file));
                }
              }}
            />
          <h2 className="text-xl font-poppins mt-4 text-black">{ownerName}</h2>
          <p className="text-black text-sm mt-1">Salon Owner</p>

          {/* Tabs */}
          <div className="flex mt-6 pointer-events-auto">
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
        <section className="bg-white text-black pt-40 pb-[250px] md:pb-[300px] lg:pb-[250px] px-4 ">
          <div className="w-full max-w-screen-md mx-auto relative lg:left-[-200px] px-4 ">
            <h2 className="text-xl font-poppins mb-4 mt-16">Edit Profile</h2>

            <form className="space-y-4">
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

              {message && (
                <div className={`mt-4 mb-2 p-2 rounded-lg border-2 text-center ${
                  messageType === 'success' 
                    ? 'bg-green-50 text-green-800 border-green-300 text-sm font-normal' 
                    : 'bg-red-50 text-red-800 border-red-300 font-medium'
                }`}>
                  {message}
                </div>
              )}

              <button
                type="button"
                onClick={handleSubmit}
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
        <section className="bg-white text-black pt-40 pb-[250px] md:pb-[300px] lg:pb-[250px] px-4">
          <div className="max-w-screen-lg mx-auto mt-24">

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

              {newSalonImages.map((file, index) => (
                <div
                  key={`new-${index}`}
                  className="relative group aspect-[3/4] rounded-lg overflow-hidden shadow-md border-2 border-[#BB23DA]"
                >
                  <Image
                    src={URL.createObjectURL(file)}
                    alt={`New Photo ${index + 1}`}
                    fill
                    className="w-full h-full object-cover"
                  />

                  {/* Delete Button*/}
                  <button
                    onClick={() =>
                      setNewSalonImages((prev) => prev.filter((_, i) => i !== index))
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
                  className="flex flex-col items-center justify-center cursor-pointer w-full h-full"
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
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) {
                      const files = Array.from(e.target.files);
                      setNewSalonImages((prev) => [...prev, ...files]);
                    }
                  }}
                />
              </div>
            </div>
            
            <div className="mt-8 flex justify-end">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-48 h-10 bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white rounded-md text-lg hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Saving...' : 'Save Photos'}
              </button>
            </div>
          </div>
        </section>
      )}

      {activeTab === "Your Services" && (
        <section className="w-[95vw] md:w-[80vw] grid grid-cols-2 md:grid-cols-3 bg-white pt-60 md:mt-[15vw] mb-[30vw] md:mb-[15vw] gap-3 md:gap-6 p-2 md:p-6 mx-auto auto-rows-fr transition-all duration-500 ease-in-out">
          {services.map((service) => {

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

                  {/* Category Selection or Display */}
                  <div className="mt-1">
                    {service.editing ? (
                      <select
                        className={`w-full border rounded-md px-2 py-1 bg-white text-[#353535] border-gray-300 focus:outline-none text-sm
                          ${isActive ? "text-lg py-2" : ""}`}
                        value={service.category}
                        onChange={(e) => handleChange(service.id, "category", e.target.value)}
                      >
                        {serviceCategories.map((cat, i) => (
                          <option key={i} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className={`inline-block px-2 py-0.5 rounded text-[2vw] md:text-[10px] font-medium bg-purple-100 text-purple-700
                        ${isActive ? "text-lg px-3 py-1 mb-2" : ""}`}
                      >
                        {service.category || 'Haircut'}
                      </span>
                    )}
                  </div>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={newServiceCategory}
                  onChange={(e) => setNewServiceCategory(e.target.value)}
                  className="w-full border px-3 py-2 rounded-md bg-gray-50 border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#BB23DA] focus:border-transparent"
                  required
                >
                  {serviceCategories.map((cat, i) => (
                    <option key={i} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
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
      {/* Setup Popup */}
      {showSetupPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[100] px-4 font-poppins">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-2xl transform transition-all animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-[#BB23DA]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Complete Your Profile!</h3>
            <p className="text-gray-600 mb-8 leading-relaxed">
              To start getting bookings, you need to add your <span className="font-semibold text-[#BB23DA]">Services</span> and upload some <span className="font-semibold text-[#BB23DA]">Salon Images</span>.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  setActiveTab('Your Services');
                  setShowSetupPopup(false);
                  setTimeout(() => setShowAddServiceForm(true), 100);
                }}
                className="w-full py-3 bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white rounded-xl font-semibold shadow-lg hover:opacity-90 transition-all"
              >
                Add Services Now
              </button>
              <button
                onClick={() => {
                  setActiveTab('Photos');
                  setShowSetupPopup(false);
                }}
                className="w-full py-3 bg-purple-50 text-[#BB23DA] rounded-xl font-semibold hover:bg-purple-100 transition-all"
              >
                Upload Salon Photos
              </button>
              <button
                onClick={() => setShowSetupPopup(false)}
                className="mt-2 text-sm text-gray-400 hover:text-gray-600 transition-colors"
              >
                I'll do it later
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}