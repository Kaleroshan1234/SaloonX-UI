'use client';
import Image from 'next/image';
import { useState, useEffect } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { motion } from "framer-motion";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { saveSession } from "@/lib/session";

const SignupModal = ({ isOpen, onClose, switchToLogin }) => {
  const { setUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  // NEW: controlled fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail]     = useState("");
  const [phone, setPhone]     = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError]   = useState("");
  const [success, setSuccess] = useState("");
  const [role, setRole] = useState("customer");
  const [address, setAddress] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [profilePicture, setProfilePicture] = useState(null);
  const [backgroundPicture, setBackgroundPicture] = useState(null);

  // Load saved data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('signupModalForm');
    if (savedData) {
      const data = JSON.parse(savedData);
      setFullName(data.fullName || "");
      setEmail(data.email || "");
      setPhone(data.phone || "");
      setPassword(data.password || "");
      setRole(data.role || "customer");
      setAddress(data.address || "");
      setDateOfBirth(data.dateOfBirth || "");
      setOtp(data.otp || "");
    }
  }, []);

  // Save data to localStorage whenever text fields change
  useEffect(() => {
    const dataToSave = {
      fullName,
      email,
      phone,
      password,
      role,
      address,
      dateOfBirth,
      otp
    };
    localStorage.setItem('signupModalForm', JSON.stringify(dataToSave));
  }, [fullName, email, phone, password, role, address, dateOfBirth, otp]);
  const handleSendOtp = async () => {
    const missingFields = [];
    if (role === 'owner') {
      if (!fullName) missingFields.push("Full Name");
      if (!email) missingFields.push("Email");
      if (!password) missingFields.push("Password");
      if (!phone) missingFields.push("Phone Number");
      if (!address) missingFields.push("Address");
      if (!dateOfBirth) missingFields.push("Date of Birth");
      if (!profilePicture) missingFields.push("Profile Picture");
      if (!backgroundPicture) missingFields.push("Background Picture");
    } else {
      if (!fullName) missingFields.push("Full Name");
      if (!email) missingFields.push("Email");
      if (!password) missingFields.push("Password");
      if (!phone) missingFields.push("Phone Number");
    }

    if (missingFields.length > 0) {
      setError(`Please fill the following required fields: ${missingFields.join(", ")}`);
      return;
    }

    setError("");
    setSendingOtp(true);

    try {
      if (role === 'owner') {
        const formData = new FormData();
        formData.append('name', fullName);
        formData.append('email', email);
        formData.append('password', password);
        formData.append('phone_number', phone);
        formData.append('address', address);
        formData.append('dob', dateOfBirth);
        formData.append('profile', profilePicture);
        formData.append('background', backgroundPicture);
        const res = await axios.post("http://localhost:5001/api/owner/register-owner", formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (res.status === 200) {
          setOtpSent(true);
          setError("");
        }
      } else {
        const payload = {
          name: fullName,
          email: email,
          password: password,
          phone_number: phone
        };
        const res = await axios.post(
          "http://localhost:5001/api/auth/register",
          payload
        );
        if (res.status === 200) {
          setOtpSent(true);
          setError("");
        }
      }
    } catch (error) {
      setError(error.response?.data?.message || "Failed to send OTP");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (!otp) {
      setError("Please enter the OTP");
      return;
    }

    try {
      const payload = {
        email: email,
        otp: otp
      };
      const url = role === 'owner' ? "http://localhost:5001/api/owner/verify-owner-otp" : "http://localhost:5001/api/auth/verify-otp";
      
      const res = await axios.post(url, payload);

      if (res.status === 200 || res.status === 201) {
        const data = res.data;
        
        // Save session
        saveSession({
          id: data.user?.id || data.owner?.id,
          token: data.token,
          role: data.user?.role || (role === 'owner' ? 'owner' : 'customer'),
          phone: data.user?.phone_number || data.owner?.phone_number,
          email: data.user?.email || data.owner?.email,
        });

        // Update global auth state
        setUser(data.user || data.owner);

        // OTP verified successfully - show success message
        setSuccess("Registration successful! Redirecting...");
        
        // Close modal after delay
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (error) {
      setError(
        error.response?.data?.message || 
        "OTP verification failed"
      );
    }
  };

       
 
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 w-[100vw] bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center px-4 py-10 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="relative w-[90vw] md:w-[65vw] bg-white border border-gray-300 shadow-2xl rounded-2xl overflow-hidden flex flex-col md:flex-row"
      >
        {/* Form Side */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
          <h2 className="text-center text-3xl font-semibold text-gray-700 mb-6">{role === 'owner' ? 'Owner' : 'Customer'} Signup</h2>

          <div className="text-center mb-4">
            <button onClick={() => setRole(role === 'owner' ? 'customer' : 'owner')} className="text-purple-600 underline">
              Switch to {role === 'owner' ? 'Customer' : 'Owner'} Signup
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSignup}>
            <input
              type="text"
              placeholder="Full Name *"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full border border-gray-300 text-black rounded-md h-10 px-4 focus:outline-none focus:ring-2 focus:ring-purple-400"
              required
            />

            {role === 'owner' && <input
              type="text"
              placeholder="Address *"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full border border-gray-300 text-black rounded-md h-10 px-4 focus:outline-none focus:ring-2 focus:ring-purple-400"
              required
            />}
            <div className="flex gap-3 items-center">
              <input
                type="email"
                placeholder="E-mail Address *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 border border-gray-300 text-black rounded-md h-10 px-4 focus:outline-none focus:ring-2 focus:ring-purple-400"
                required
              />
              <button
                type="button"
                onClick={handleSendOtp}
                className="flex-shrink-0 h-10 px-4 bg-[#BB23DA] text-white rounded-md hover:opacity-90 transition"
              >
                {sendingOtp ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send OTP'}
              </button>
            </div>

            <div className="flex gap-3 items-center">
              <input
                type="text"
                value="+91"
                disabled
                className="w-16 border border-gray-300 text-black rounded-md h-10 px-2 bg-gray-100"
              />
              <input
                type="text"
                placeholder="Phone Number *"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="flex-1 border border-gray-300 text-black rounded-md h-10 px-4 focus:outline-none focus:ring-2 focus:ring-purple-400"
                required
              />
            </div>

            <div>
              <input
                type="text"
                placeholder="Enter OTP *"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full border border-gray-300 text-black rounded-md h-10 px-4 focus:outline-none focus:ring-2 focus:ring-purple-400"
                required
              />
            </div>

            {role === 'owner' && <input
              type="date"
              placeholder="Date of Birth *"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="w-full border border-gray-300 text-black rounded-md h-10 px-4 focus:outline-none focus:ring-2 focus:ring-purple-400"
              required
            />}

            {role === 'owner' && <div className='flex justify-between gap-2'>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Profile Picture *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProfilePicture(e.target.files[0])}
                  className="w-full border border-gray-300 text-black rounded-md h-10 px-4 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  required
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Background Picture *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setBackgroundPicture(e.target.files[0])}
                  className="w-full border border-gray-300 text-black rounded-md h-10 px-4 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  required
                />
              </div>
            </div>}

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password *"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-300 text-black rounded-md h-10 px-4 focus:outline-none focus:ring-2 focus:ring-purple-400"
                required
              />
              <button
                type="button"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500 hover:text-gray-700 text-lg"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEye className="w-5 h-5" /> : <FaEyeSlash className="w-5 h-5" />}
              </button>
            </div>

            {error && <p className="text-red-500 text-sm text-center">{error}</p>}

            {success && <p className="text-green-500 text-sm text-center font-semibold">{success}</p>}

            <button
              type="submit"
              className="w-full h-10 bg-gradient-to-r from-[#AD5389] to-[#BB23DA] text-white rounded-md mt-2 text-lg hover:opacity-90 transition"
            >
              Sign Up
            </button>
          </form>

          <p className="text-center text-[0.6rem] text-gray-500 mt-1">
            By continuing, you agree to <span className="text-[#BB23DA]">BarberX</span> Terms and Privacy Policy.
          </p>

          <div className="text-center text-gray-500 mt-2 text-sm">
            Already have an account?{" "}
            <span onClick={switchToLogin} className="text-purple-600 font-medium hover:underline cursor-pointer">
              Login
            </span>
          </div>


        </div>

        {/* Image Side */}
        <div className="w-full md:w-1/2 relative hidden md:block">
          <Image src="/signup.png" alt="Salon Interior" fill className="object-cover" />
        </div>

        <button className="absolute top-3 right-4 text-gray-500 hover:text-gray-700 text-3xl font-bold" onClick={onClose}>
          &times;
        </button>
      </motion.div>
    </div>
  );
};

export default SignupModal;
