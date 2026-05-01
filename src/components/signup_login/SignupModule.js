import { useState } from "react";
import { FaEye, FaEyeSlash, FaFacebook, FaGoogle, FaTwitter } from "react-icons/fa";
import { useRouter } from "next/router";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { saveSession } from "@/lib/session";

const SignupModal = () => {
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
  const [role, setRole] = useState("owner");
  const [address, setAddress] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [profilePicture, setProfilePicture] = useState(null);
  const [backgroundPicture, setBackgroundPicture] = useState(null);
  const router = useRouter();
 
  
       
 
  
const handleSendOtp = async () => {
    console.log("Role:", role);
    console.log("fullName:", fullName);
    console.log("email:", email);
    console.log("password:", password);
    console.log("phone:", phone);
    console.log("address:", address);
    console.log("dateOfBirth:", dateOfBirth);
    console.log("profilePicture:", profilePicture);
    console.log("backgroundPicture:", backgroundPicture);
    
    const missingFields = [];
    if (role === 'owner') {
      if (!fullName) missingFields.push("Full Name");
      if (!email) missingFields.push("Email");
      if (!password) missingFields.push("Password");
      if (!phone) missingFields.push("Phone");
      if (!address) missingFields.push("Address");
      if (!dateOfBirth) missingFields.push("Date of Birth");
      if (!profilePicture) missingFields.push("Profile Picture");
      if (!backgroundPicture) missingFields.push("Background Picture");
    } else {
      if (!fullName) missingFields.push("Full Name");
      if (!email) missingFields.push("Email");
      if (!password) missingFields.push("Password");
      if (!phone) missingFields.push("Phone");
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
        console.log("Sending owner registration data");
        const res = await axios.post("http://localhost:5000/api/owner/register-owner", formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (res.status === 200) {
          setOtpSent(true);
          setError("");
          alert("OTP sent to your email");
        }
      } else {
        const payload = {
          name: fullName,
          email: email,
          password: password,
          phone_number: phone
        };
        console.log("Sending customer registration data");
        const res = await axios.post("http://localhost:5000/api/auth/register", payload);
        if (res.status === 200) {
          setOtpSent(true);
          setError("");
          alert("OTP sent to your email");
        }
      }
    } catch (error) {
      console.error("Error sending OTP:", error.response?.data);
      setError(error.response?.data?.message || "Failed to send OTP");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    if (!otp) {
      setError("Please enter the OTP");
      return;
    }
    
    try {
      const payload = { 
        email, 
        otp: String(otp)
      };
      const url = role === 'owner' ? "http://localhost:5000/api/owner/verify-owner-otp" : "http://localhost:5000/api/auth/verify-otp";
      console.log("Verifying OTP:", payload);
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

        setSuccess("Registration successful! Redirecting...");
        setError("");
        setTimeout(() => {
          router.push(role === 'owner' ? '/admin_panel' : '/');
        }, 2000);
      }
    } catch (error) {
      console.error("OTP verification error:", error.response?.data);
      setError(error.response?.data?.message || "OTP verification failed. Please check your OTP and try again.");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-900">
      <div className="flex w-[850px] bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Form Side */}
        <div className="w-1/2 p-8">
          <h2 className="text-2xl font-semibold text-gray-700 text-center">{role === 'owner' ? 'Owner' : 'Customer'} Signup</h2>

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
              className="flex-1 border border-gray-300 text-black rounded-md h-10 px-4 focus:outline-none focus:ring-2 focus:ring-purple-400"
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
            <span onClick={() => router.push(role === 'owner' ? '/owner-login' : '/login')} className="text-purple-600 font-medium hover:underline cursor-pointer">
              Login
            </span>
          </div>


        </div>

        <div className="w-1/2 bg-cover bg-center" style={{ backgroundImage: "url('/salon1.jpg')" }}></div>
      </div>
    </div>
  );
};

export default SignupModal;
