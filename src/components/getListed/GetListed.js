"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Popup from "./GetListedPopup";
import { useAuth } from "@/context/AuthContext";
import { saveSession } from "@/lib/session";

// Tag Input Component
function TagInput({ label, initialTags, onChange }) {
  const [tags, setTags] = useState(initialTags);
  const [inputValue, setInputValue] = useState("");

  const handleAddTag = (e) => {
    if (e.key === "Enter" && inputValue.trim() !== "") {
      e.preventDefault();
      const newTags = [...tags, inputValue.trim()];
      setTags(newTags);
      onChange(newTags);
      setInputValue("");
    }
  };

  const handleRemoveTag = (indexToRemove) => {
    const newTags = tags.filter((_, index) => index !== indexToRemove);
    setTags(newTags);
    onChange(newTags);
  };

  return (
    <div className="mb-4">
      <div className="w-full  border px-4 py-2  rounded-lg bg-gray-50 border-gray-400 min-h-[50px] flex flex-wrap gap-2">
        {tags.map((tag, index) => (
          <span key={index} className=" bg-gradient-to-r from-purple-600 to-pink-500 text-white px-4 py-1 rounded-full text-sm flex items-center gap-1">
            {tag}
            <button type="button" onClick={() => handleRemoveTag(index)} className="ml-2 font-semibold">
              X
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleAddTag}
          className="flex-1 min-w-[4vw] bg-gray-50 border-none ml-2 focus:outline-none"
          placeholder="add more..."
        />
      </div>
    </div>
  );
}


// function TagInput({ label, initialTags }) {
//   const [tags, setTags] = useState(initialTags);
//   const [inputValue, setInputValue] = useState('');

//   const handleAddTag = (e) => {
//     if (e.key === 'Enter' && inputValue.trim() !== '') {
//       e.preventDefault();
//       setTags([...tags, inputValue.trim()]);
//       setInputValue('');
//     }
//   };

//   const handleRemoveTag = (indexToRemove) => {
//     setTags(tags.filter((_, index) => index !== indexToRemove));
//   };

//   return (
//     <div className="mb-4">
//       <div className="w-full  border px-4 py-2  rounded-lg bg-gray-50 border-gray-400 min-h-[50px] flex flex-wrap gap-2">
//         {tags.map((tag, index) => (
//           <span key={index} className=" bg-gradient-to-r from-purple-600 to-pink-500 text-white px-4 py-1 rounded-full text-sm flex items-center gap-1">
//             {tag}
//             <button type="button" onClick={() => handleRemoveTag(index)} className="ml-2 font-semibold">
//               X
//             </button>
//           </span>
//         ))}
//         <input
//           type="text"
//           value={inputValue}
//           onChange={(e) => setInputValue(e.target.value)}
//           onKeyDown={handleAddTag}N
//           className="flex-1 min-w-[4vw] bg-gray-50 border-none ml-2 focus:outline-none"
//           placeholder="add more..."
//         />
//       </div>
//     </div>
//   );
// }

const SalonForm = () => {
  const router = useRouter();
  const { setUser } = useAuth();
  const [salonName, setSalonName] = useState("");
  const [fullname, setFullname] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [barbers, setBarbers] = useState(["Barber 1", "Barber 2"]);
  const [profileImg, setProfileImg] = useState(null);
  const [backgroundImg, setBackgroundImg] = useState(null);
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [isVerified, setIsVerified] = useState(false);

  // Timer logic for Resend OTP
  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (password !== confirmPassword) {
        throw new Error("Passwords do not match");
      }

      const formData = new FormData();
      formData.append("name", fullname);
      formData.append("email", email);
      formData.append("phone_number", phone);
      formData.append("address", address);
      formData.append("password", password);
      formData.append("dob", dob || "2000-01-01");
      formData.append("salonName", salonName);
      formData.append("barber_names", barbers);
      
      if (profileImg) formData.append("profile", profileImg);
      if (backgroundImg) formData.append("background", backgroundImg);

      const res = await fetch("http://localhost:5000/api/owner/register-owner", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Signup failed");

      setIsOtpSent(true);
      setResendTimer(60);
      alert("OTP sent to your email!");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/owner/verify-owner-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "OTP verification failed");

      // Save session
      saveSession({
        id: data.owner?.id,
        token: data.token,
        role: 'owner',
        phone: data.owner?.phone_number,
        email: data.owner?.email,
      });

      // Update global auth state
      setUser({
        ...data.owner,
        role: 'owner'
      });

      setIsVerified(true);
      alert("Email verified successfully! You can now submit the form.");
      setShowPopup(true);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setSalonName("");
    setFullname("");
    setAddress("");
    setEmail("");
    setPhone("");
    setPassword("");
    setConfirmPassword("");
    setBarbers([]);
  };


// const SalonForm = () => {
//   // Form State
//   const [salonName, setSalonName] = useState("");
//   const [ownerName, setOwnerName] = useState("");
//   const [address, setAddress] = useState("");
//   const [email, setEmail] = useState("");
//   const [phone, setPhone] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [barbers, setBarbers] = useState(["Barber 1", "Barber 2"]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   // Submit Handler
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError("");

//     try {
//       if (password == confirmPassword) {
//         const res = await fetch("/api/auth/o_signup", {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             salonName,
//             fullname:ownerName,
//             address,
//             email,
//             phone,
//             barbers,
//             password // temp, replace with actual password input
//           }),
//         });

//         const data = await res.json();

//         if (!res.ok) throw new Error(data.message || "Signup failed");

//         // Save credentials locally
//         localStorage.setItem("token", data.token);
//         localStorage.setItem("role", "owner");
//         localStorage.setItem("phone", phone);

//         alert("Salon registered successfully 🎉");
//       }
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleCancel = () => {
//     setSalonName("");
//     setOwnerName("");
//     setAddress("");
//     setEmail("");
//     setPhone("");
//     setPassword("");
//     setConfirmPassword("");
//     setBarbers([]);
//   };

  return (
    <section className="relative w-full bg-cover bg-center mb-[15vw]">
      <section className="relative w-full mt-[2.8vw] md:mt-[-8vw] flex justify-center">
        <div className="relative w-[90vw] md:w-full h-[50vw] md:h-[50vw]  overflow-hidden rounded-[1vw] md:rounded-[0vw]">
          
          {/* Image */}
          <img
          src="/7978c720ea7332a677a522ce0b8dfb9e7865f880.jpg"
          alt="Barber Shop"
          className="w-full h-full object-cover"
          />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60"></div>

          {/* Heading */}
          <h2 className="absolute bottom-[20%] md:bottom-[14%] left-[5%] text-white font-poppins font-semibold text-[5vw] md:text-[3.15vw] leading-[7vw] md:leading-[3.5vw]">
          List Your Salon at <span className="text-[#BB23DA]">BarberX</span>
          </h2>
          <h3 className="absolute w-[50vw] bottom-[8%] md:bottom-[5%] left-[5.12%] text-white font-poppins font-semibold text-[2vw] md:text-[1.6vw] leading-[-15vw] md:leading-[2.4vw]">
            Increase your online visibility and reach more potential clients on SalonX.
          </h3>
        </div>
      </section>

      <div className="relative w-[82.2vw] mt-[12vw] md:mt-[5vw] mb-[-4vw] md:mb-[0] mx-auto flex items-start">
        {/* Button */}
        <button
          className="flex flex-row justify-between items-center px-[3vw] md:px-[1vw] py-[3vw] md:py-[1vw] gap-[0.4vw] bg-[#EBEBEB] rounded-[0.5vw]">
          
          {/* Vector / Image */}
          <img
            src="/vector.png"
            alt="Vector"
            className="w-[4.2vw] md:w-[1.2vw] h-[3vw] md:h-[1vw]"
          />
        </button>
      </div>


      <div className="w-[90vw] max-w-[80rem] mx-auto px-[4vw] py-[5vh]">
        <h2 className="text-[3.6vw] md:text-[1.5vw] font-bold text-gray-800 mb-[3vh]">
          Enter Your Details
        </h2>
        

        {/* FORM START */}
        <form onSubmit={handleSubmit}>
          {/* Salon Name */}
          <div className="mb-[3vh]">
              <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
              Salon Name*
              </label>
              <input
              type="text"
              value={salonName}
              onChange={(e) => setSalonName(e.target.value)}  
              placeholder="Perfect Hair Salon"
              className="w-full border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
              />
          </div>
          
          {/* Owner Name */}
          <div className="mb-[3vh]">
              <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
              Salon Owner Name*
              </label>
              <input
              type="text"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              placeholder="Kalpesh Mankar"
              className="w-full border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
              />
          </div>

          {/* Address */}
          <div className="mb-[3vh]">
              <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
              Address*
              </label>
              <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="State bank chowk, near postal ground, Yavatmal"
              className="w-full border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
              />
          </div>
          
          {/* Email */}
          <div className="mb-[3vh]">
              <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
              Email* {isVerified && <span className="text-green-500 font-bold ml-2">✓ Verified</span>}
              </label>
              <div className="flex gap-4">
                <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isVerified}
                placeholder="kalpesh@gmail.com"
                className="flex-1 border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none disabled:bg-gray-100"
                />
                {!isVerified && (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading || resendTimer > 0}
                    className={`px-4 py-2 text-white font-bold rounded-md text-[2.5vw] md:text-[1vw] whitespace-nowrap ${resendTimer > 0 ? 'bg-gray-400' : 'bg-[#BB23DA] hover:opacity-90'}`}
                  >
                    {loading ? "Sending..." : resendTimer > 0 ? `Resend in ${resendTimer}s` : isOtpSent ? "Resend OTP" : "Send OTP"}
                  </button>
                )}
              </div>
          </div>

          {/* OTP Section */}
          {isOtpSent && !isVerified && (
            <div className="mb-[3vh] p-4 bg-purple-50 border border-purple-200 rounded-lg animate-fade-in">
              <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh] font-bold">
                Enter OTP* (Sent to {email})
              </label>
              <div className="flex gap-4">
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="flex-1 border border-purple-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
                />
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={loading}
                  className="px-6 py-2 bg-purple-600 text-white font-bold rounded-md hover:bg-purple-700 transition"
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>
              </div>
            </div>
          )}

          <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
            Phone*
          </label>
          {/* Phone */}
          <div className="mb-[3vh] flex gap-[2vw] md:gap-[1vw]">
            <div className="w-[10vw] md:w-[6vw] ">
              <input
                  type="text"
                  value="+91"
                  disabled
                  className="w-full border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] bg-gray-100 text-gray-600 text-[3vw] md:text-[1.2vw]"
              />
            </div>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              className="flex-1 border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>

          {/* DOB */}
          <div className="mb-[3vh]">
              <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
              Date of Birth*
              </label>
              <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
              />
          </div>
          
          {/* Password */}
          <div className="mb-[3vh]">
              <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
              Password*
              </label>
              <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="kalpesh@gmail.com"
              className="w-full border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
              />
          </div>
          
          {/* Confirm Password */}
          <div className="mb-[3vh]">
              <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
              Confirm Password*
              </label>
              <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="kalpesh@gmail.com"
              className="w-full border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
              />
          </div>
          
          {/* Barbers */}
          <div className="mb-[3vh]">
              <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
              Add Barbers*
              </label>
              
              <TagInput label="Barbers" initialTags={barbers} onChange={setBarbers} />
          </div>

          {/* Error */}
          <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
            Salon Image*
          </label>
         
          {/* Upload Section */}
          <div className="mb-[4vh] p-[4vw] md:p-[3vw] border border-gray-400 rounded-lg bg-gray-50 flex flex-col items-center">
            <div className="flex gap-10 mb-4 flex-wrap justify-center">
              <div className="flex flex-col items-center">
                <p className="text-sm font-semibold text-gray-700 mb-2">Profile Image</p>
                <div className="w-[20vw] h-[20vw] md:w-[10vw] md:h-[10vw] border-2 border-dashed border-gray-300 rounded-lg overflow-hidden flex items-center justify-center bg-white">
                  {profileImg ? (
                    <img src={URL.createObjectURL(profileImg)} alt="Profile Preview" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-gray-400 text-[2vw] md:text-[0.8vw]">No Image</span>
                  )}
                </div>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => setProfileImg(e.target.files[0])}
                  className="mt-2 text-xs"
                />
              </div>

              <div className="flex flex-col items-center">
                <p className="text-sm font-semibold text-gray-700 mb-2">Background Image</p>
                <div className="w-[30vw] h-[20vw] md:w-[18vw] md:h-[10vw] border-2 border-dashed border-gray-300 rounded-lg overflow-hidden flex items-center justify-center bg-white">
                  {backgroundImg ? (
                    <img src={URL.createObjectURL(backgroundImg)} alt="Background Preview" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-gray-400 text-[2vw] md:text-[0.8vw]">No Image</span>
                  )}
                </div>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => setBackgroundImg(e.target.files[0])}
                  className="mt-2 text-xs"
                />
              </div>
            </div>
            
            <p className="text-xs text-gray-400 mt-2 italic text-center">
              Recommended: Square for Profile, Landscape for Background.
            </p>
          </div>


          {/* Buttons */}
          <div className="flex flex-col items-center gap-4">
            {!isVerified && <p className="text-sm text-red-500 italic">Please verify your email to finish registration.</p>}
            <div className="flex justify-center gap-4">
              <button
                type="button"
                onClick={() => {
                  if (isVerified) {
                    setShowPopup(true);
                  } else {
                    alert("Please verify your email first!");
                  }
                }}
                disabled={!isVerified || loading}
                className={`px-8 py-3 text-white font-bold rounded-md transition ${!isVerified ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-purple-600 to-pink-500 hover:scale-105 active:scale-95'}`}
              >
                Finish Registration
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-8 py-3 bg-white text-purple-600 font-bold rounded-md border border-purple-500 hover:bg-purple-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
        {/* FORM END */}
      </div>
      <Popup isOpen={showPopup} onClose={() => router.push('/admin_panel')} />
    </section>
  );
};

export default SalonForm;



// // export default function SalonForm() {
// "use client";

// import { useState } from 'react';    

// function TagInput({ label, initialTags }) {
//   const [tags, setTags] = useState(initialTags);
//   const [inputValue, setInputValue] = useState('');

//   const handleAddTag = (e) => {
//     if (e.key === 'Enter' && inputValue.trim() !== '') {
//       e.preventDefault();
//       setTags([...tags, inputValue.trim()]);
//       setInputValue('');
//     }
//   };

//   const handleRemoveTag = (indexToRemove) => {
//     setTags(tags.filter((_, index) => index !== indexToRemove));
//   };

//   return (
//     <div className="mb-4">
//       <div className="w-full  border px-4 py-2  rounded-lg bg-gray-50 border-gray-400 min-h-[50px] flex flex-wrap gap-2">
//         {tags.map((tag, index) => (
//           <span key={index} className=" bg-gradient-to-r from-purple-600 to-pink-500 text-white px-4 py-1 rounded-full text-sm flex items-center gap-1">
//             {tag}
//             <button type="button" onClick={() => handleRemoveTag(index)} className="ml-2 font-semibold">
//               X
//             </button>
//           </span>
//         ))}
//         <input
//           type="text"
//           value={inputValue}
//           onChange={(e) => setInputValue(e.target.value)}
//           onKeyDown={handleAddTag}
//           className="flex-1 min-w-[4vw] bg-gray-50 border-none ml-2 focus:outline-none"
//           placeholder="add more..."
//         />
//       </div>
//     </div>
//   );
// }
// const SalonForm = () => {
//   return (
  
//     <section  className="relative w-full  bg-cover bg-center mb-[15vw]">
//         <section className="relative w-full mt-[2.8vw] md:mt-[-8vw] flex justify-center">
//             <div className="relative w-[90vw] md:w-full h-[50vw] md:h-[50vw]  overflow-hidden rounded-[1vw] md:rounded-[0vw]">
                
//                 {/* Image */}
//                 <img
//                 src="/7978c720ea7332a677a522ce0b8dfb9e7865f880.jpg"
//                 alt="Barber Shop"
//                 className="w-full h-full object-cover"
//                 />

//                 {/* Gradient Overlay */}
//                 <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60"></div>

//                 {/* Heading */}
//                 <h2 className="absolute bottom-[20%] md:bottom-[14%] left-[5%] text-white font-poppins font-semibold text-[5vw] md:text-[3.15vw] leading-[7vw] md:leading-[3.5vw]">
//                 List Your Salon at <span className="text-[#BB23DA]">BarberX</span>
//                 </h2>
//                 <h3 className="absolute w-[50vw] bottom-[8%] md:bottom-[5%] left-[5.12%] text-white font-poppins font-semibold text-[2vw] md:text-[1.6vw] leading-[-15vw] md:leading-[2.4vw]">
//                     Increase your online visibility and reach more potential clients on SalonX.
//                 </h3>
//             </div>
//         </section>

//         <div className="relative w-[82.2vw] mt-[12vw] md:mt-[5vw] mb-[-4vw] md:mb-[0] mx-auto flex items-start">
//             {/* Button */}
//             <button
//                 className="flex flex-row justify-between items-center px-[3vw] md:px-[1vw] py-[3vw] md:py-[1vw] gap-[0.4vw] bg-[#EBEBEB] rounded-[0.5vw]">
                
//                 {/* Vector / Image */}
//                 <img
//                     src="/vector.png"
//                     alt="Vector"
//                     className="w-[4.2vw] md:w-[1.2vw] h-[3vw] md:h-[1vw]"
//                 />
//             </button>

            
//             </div>


//         <div className="w-[90vw] max-w-[80rem] mx-auto px-[4vw] py-[5vh]">
//         {/* Heading */}
//         <h2 className="text-[3.6vw] md:text-[1.5vw] font-bold text-gray-800 mb-[3vh]">
//             Enter Your Details
//         </h2>

//         {/* Salon Name */}
//         <div className="mb-[3vh]">
//             <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
//             Salon Name*
//             </label>
//             <input
//             type="text"
//             placeholder="Perfect Hair Salon"
//             className="w-full border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
//             />
//         </div>

//         {/* Owner Name */}
//         <div className="mb-[3vh]">
//             <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
//             Salon Owner Name*
//             </label>
//             <input
//             type="text"
//             placeholder="Kalpesh Mankar"
//             className="w-full border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
//             />
//         </div>

//         {/* Address */}
//         <div className="mb-[3vh]">
//             <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
//             Address*
//             </label>
//             <input
//             type="text"
//             placeholder="State bank chowk, near postal ground, Yavatmal"
//             className="w-full border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
//             />
//         </div>

//         {/* Email */}
//         <div className="mb-[3vh]">
//             <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
//             Email*
//             </label>
//             <input
//             type="email"
//             placeholder="kalpesh@gmail.com"
//             className="w-full border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
//             />
//         </div>

//         {/* Phone */}
//         <div className="mb-[3vh] flex gap-[2vw] md:gap-[1vw]">
//             <div className="w-[10vw] md:w-[6vw] ">
//             <input
//                 type="text"
//                 value="+91"
//                 disabled
//                 className="w-full border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] bg-gray-100 text-gray-600 text-[3vw] md:text-[1.2vw]"
//             />
//             </div>
//             <input
//             type="tel"
//             placeholder="9876543210"
//             className="flex-1 border border-gray-400 rounded-lg px-[2vw] py-[2vw] md:py-[1vw] text-[3vw] md:text-[1.2vw] text-gray-700 focus:ring-2 focus:ring-purple-500 outline-none"
//             />
//         </div>

//         {/* Barbers */}
//         <div className="mb-[3vh]">
//             <label className="block text-gray-600 text-[3vw] md:text-[1.2vw] mb-[1vh]">
//             Add Barbers*
//             </label>
            
//             <TagInput label="Barbers" initialTags={['Barber 1', 'Barber 2', 'Barber 3', 'Barber 4', 'Barber 5']} />
//         </div>

//         {/* Upload Section */}
//         <div className="mb-[4vh] p-[4vw] md:p-[3vw] border border-gray-400 rounded-lg bg-gray-50 flex flex-col items-center">
//             <img
//                 src="/Group.png"
//                 alt="Barber Shop"
//                 className="w-[12vw] object-cover mb-[5vw]"
//                 />
//             <button className="px-[4vw] py-[1vh] bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-full text-[2.4vw] md:text-[1.5vw] font-semibold">
//             + Add Salon Images
//             </button>
//         </div>

//         {/* Buttons */}
//         <div className="flex justify-center gap-[2vw]">
//             <button className="px-[6vw] py-[2vw] md:py-[1vw] bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold rounded-md text-[3vw] md:text-[1.2vw]">
//             Submit
//             </button>
//             <div className="p-[1px] rounded-md bg-gradient-to-l from-[#BB23DA] to-[#AD5389] inline-block">
//               <button className="px-[6vw] py-[2vw] md:py-[1vw] bg-white text-purple-600 font-bold rounded-md text-[3vw] md:text-[1.2vw]">
//                 Cancel
//               </button>
//             </div>
//         </div>
//         </div>
//     </section>
//   );
// }

// export default SalonForm;