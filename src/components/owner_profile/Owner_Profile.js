"use client";

import Image from 'next/image';
import { act, useState } from 'react';

const defaultTaglines = [
  "Style your look",
  "Relax and refresh",
  "Glow every day",
  "Beauty that lasts",
];

function TagInput({ label, initialTags }) {
  const [tags, setTags] = useState(initialTags);
  const [inputValue, setInputValue] = useState('');

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && inputValue.trim() !== '') {
      e.preventDefault();
      setTags([...tags, inputValue.trim()]);
      setInputValue('');
    }
  };

  const handleRemoveTag = (indexToRemove) => {
    setTags(tags.filter((_, index) => index !== indexToRemove));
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
  const [status, setStatus] = useState('Open');
  const [activeTab, setActiveTab] = useState('Edit Profile');

  // const [services, setServices] = useState([
  //   { id: 1, name: "Haircut", tagline: "Style your look", image: "https://via.placeholder.com/400x300", editing: false, customTagline: "" },
  //   { id: 2, name: "Massage", tagline: "Relax and refresh", image: "https://via.placeholder.com/400x300", editing: false, customTagline: "" }
  // ]);

  // const toggleEdit = (id) => {
  //   setServices((prev) =>
  //     prev.map((s) => (s.id === id ? { ...s, editing: !s.editing } : s))
  //   );
  // };

  // const handleChange = (id, field, value) => {
  //   setServices((prev) =>
  //     prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
  //   );
  // };

  // const addService = () => {
  //   setServices((prev) => [
  //     ...prev,
  //     {
  //       id: Date.now(),
  //       name: "New Service",
  //       tagline: "Your tagline here",
  //       image: "https://via.placeholder.com/400x300",
  //       editing: true,
  //       customTagline: ""
  //     },
  //   ]);
  // };
  // const [services, setServices] = useState([
  //   {
  //     id: 1,
  //     name: "Haircut",
  //     tagline: "Style your look",
  //     image: "https://via.placeholder.com/400x300",
  //     editing: false,
  //     customTagline: "",
  //   },
  //   {
  //     id: 2,
  //     name: "Massage",
  //     tagline: "Relax and refresh",
  //     image: "https://via.placeholder.com/400x300",
  //     editing: false,
  //     customTagline: "",
  //   },
  // ]);

  // const toggleEdit = (id) => {
  //   setServices((prev) =>
  //     prev.map((s) =>
  //       s.id === id ? { ...s, editing: !s.editing } : s
  //     )
  //   );
  // };

  // const handleChange = (id, field, value) => {
  //   setServices((prev) =>
  //     prev.map((s) =>
  //       s.id === id ? { ...s, [field]: value } : s
  //     )
  //   );
  // };

  // const addService = () => {
  //   setServices((prev) => [
  //     ...prev,
  //     {
  //       id: Date.now(),
  //       name: "New Service",
  //       tagline: "Your tagline here",
  //       image: "https://via.placeholder.com/400x300",
  //       editing: true, // directly editable when added
  //       customTagline: "",
  //     },
  //   ]);
  // };

     const [services, setServices] = useState([
    {
      id: 1,
      name: "Haircut",
      rate: "cost",
      tagline: "Style your look",
      image: "/images/man-barbershop-salon-doing-haircut-beard-trim.png",
      editing: false,
      customTagline: "",
    },
    {
      id: 2,
      name: "Massage",
      rate: "cost",
      tagline: "Relax and refresh",
      image: "/images/services/s7.jpg",
      editing: false,
      customTagline: "",
    },
  ]);
  
  const [activeService, setActiveService] = useState(null);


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

  const addService = () => {
    const id = Date.now();
    
    setServices((prev) => 
      prev.map((s) => 
        s.id === activeService ? { ...s, editing: false} : s
      )
    );

    setServices((prev) => [
      ...prev,
      {
        id: id,
        name: "Service Name",
        rate: "cost",
        tagline: "add tagline here",
        image: "/images/services/s11.jpg",
        editing: true,
        customTagline: "",
      },
    ]);
    if (window.innerWidth < 768) {
      setActiveService(id);
    }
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

            <form className="space-y-4">
              <div>
                <label className="block text-sm font-poppins mb-1">Salon Name</label>
                <input
                  type="text"
                  className="w-full lg:w-[1100px] border px-4 py-2 rounded bg-gray-50 border border-gray-300"
                />
              </div>

              <div>
                <label className="block text-sm font-poppins mb-1">Address</label>
                <input
                  type="text"
                  className="w-full lg:w-[1100px] border px-4 py-2 rounded  bg-gray-50 border border-gray-300"
                />
              </div>

              <div>
                <label className="block text-sm font-poppins mb-1">Email</label>
                <input
                  type="email"
                  className="w-full lg:w-[1100px] border px-4 py-2 rounded  bg-gray-50 border border-gray-300"
                />
              </div>

              <div>
                <label className="block text-sm font-poppins mb-1">Phone Number</label>
                <div className="w-full lg:w-[1100px]">
                  <div className="flex flex-row gap-2">
                    <span className="px-4 py-2 border rounded bg-gray-100 text-center w-auto">
                      +91
                    </span>
                    <input
                      type="tel"
                      className="border px-4 py-2 rounded flex-1 w-full  bg-gray-50 border border-gray-300"
                    />
                  </div>
                </div>
              </div>

              <TagInput label="Barbers" initialTags={['Barber 1', 'Barber 2', 'Barber 3', 'Barber 4', 'Barber 5']} />
              <TagInput label="Timing" initialTags={['10:00 AM', '12:00 PM', '01:00 PM', '03:00 PM']} />
              <TagInput label="Services" initialTags={['Hair Cut', 'Beard Trim', 'Hair Curl', 'Hair Spa', 'Hair Straightening']} />

              <div>
                <label className="block text-sm font-poppins mb-1">About Salon</label>
                <div className="border p-4 bg-gray-50 text-gray-700 rounded-md text-sm">
                  A beauty salon is an establishment that offers a variety of cosmetic treatments and cosmetic services for men and women.

                  Beauty salons may offer a variety of services including professional hair cutting and styling, manicures and pedicures, and often cosmetics, makeup and makeovers.
                </div>
              </div>

              <div>
                <h2 className="text-lg font-poppins mb-2">Salon Status</h2>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="Open"
                      checked={status === 'Open'}
                      onChange={() => setStatus('Open')}
                    />
                    <span>Open</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer ">
                    <input
                      type="radio"
                      name="status"
                      value="Close"
                      checked={status === 'Close'}
                      onChange={() => setStatus('Close')}
                      
                    />
                    <span>Close</span>
                  </label>
                </div>
              </div>

              
            </form>
          </div>
        </section>
      )}

      {/* Photos Section (Optional - Placeholder) */}
      {activeTab === 'Photos' && (
        <section className="bg-white text-black pt-40 pb-[150px] md:pb-[160px] lg:pb-[140px] px-4">
          <div className="flex justify-center items-center min-h-[300px] text-gray-400">
            Photos section coming soon...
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

                  {/* Change Image button */}
                  {/* {service.editing && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleChange(
                          service.id,
                          "image",
                          "https://via.placeholder.com/400x300?text=New"
                        );
                      }}
                      className="absolute bottom-1/2 right-4 bg-[#BB23DA] hover:bg-[#a01fc0] text-white px-3 py-1 mb-1 md:mb-[-4] rounded-md text-xs shadow-sm"
                    >
                      Change
                    </button>
                  )} */}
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
          {/* <div
            onClick={addService}
            className="aspect-[4/3] flex items-center justify-center border-dashed border-2 rounded-2xl cursor-pointer bg-white hover:bg-gray-50 transition"
          >
            <div className="flex flex-col items-center text-gray-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-8 h-8"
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
              <span className="mt-2 font-medium">Add New Service</span>
            </div>
          </div> */}
          
          {/* Add new service card */}
          <div
            onClick={addService}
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

    </div>
  );
}

// export default function ExpandableGrid() {
//   const [boxes, setBoxes] = useState<string[]>([
//     "Box 1",
//     "Box 2",
//     "Box 3",
//     "Box 4",
//     "Box 5",
//     "Box 6",
//   ]);

//   const [active, setActive] = useState<number | null>(null);

//   const handleClick = (index: number) => {
//     setActive(active === index ? null : index);
//   };

//   const addBox = () => {
//     setBoxes([...boxes, Box ${boxes.length + 1}]);
//   };

//   return (
//     <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
//       {/* Grid */}
//       <div className="grid grid-cols-2 gap-4 max-w-5xl w-full p-4 auto-rows-fr transition-all duration-500 ease-in-out">
//         {boxes.map((box, index) => (
//           <div
//             key={index}
//             onClick={() => handleClick(index)}
//             className={`item flex items-center justify-center rounded-xl shadow cursor-pointer aspect-[4/3] transition-all duration-500 ease-in-out ${
//               active === index
//                 ? "col-span-2 row-span-2 bg-blue-200 text-xl scale-105"
//                 : "bg-white"
//             }`}
//           >
//             {box}
//           </div>
//         ))}
//       </div>

//       {/* Add Button */}
//       <button
//         onClick={addBox}
//         className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 transition"
//       >
//         ➕ Add New Box
//       </button>
//     </div>
//   );
// }






// "use client";

// import Image from 'next/image';
// import { useState } from 'react';

// const defaultTaglines = [
//   "Style your look",
//   "Relax and refresh",
//   "Glow every day",
//   "Beauty that lasts",
// ];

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
//       <label className="block text-sm font-poppins mb-1">{label}</label>
//       <div className="w-full lg:w-[1100px] border px-4 py-2 rounded bg-gray-50 border-gray-300 min-h-[50px] flex flex-wrap gap-2">
//         {tags.map((tag, index) => (
//           <span key={index} className="bg-[#BB23DA] hover:bg-[#a01fc0] text-white px-4 py-1 rounded-full text-sm flex items-center gap-1">
//             {tag}
//             <button type="button" onClick={() => handleRemoveTag(index)} className="ml-1">
//               X
//             </button>
//           </span>
//         ))}
//         <input
//           type="text"
//           value={inputValue}
//           onChange={(e) => setInputValue(e.target.value)}
//           onKeyDown={handleAddTag}
//           className="flex-1 min-w-[120px] bg-gray-50 border-none focus:outline-none"
//           placeholder=""
//         />
//       </div>
//     </div>
//   );
// }

// export default function ProfilePage() {
//   const [status, setStatus] = useState('Open');
//   const [activeTab, setActiveTab] = useState('Edit Profile');

//   // const [services, setServices] = useState([
//   //   { id: 1, name: "Haircut", tagline: "Style your look", image: "https://via.placeholder.com/400x300", editing: false, customTagline: "" },
//   //   { id: 2, name: "Massage", tagline: "Relax and refresh", image: "https://via.placeholder.com/400x300", editing: false, customTagline: "" }
//   // ]);

//   // const toggleEdit = (id) => {
//   //   setServices((prev) =>
//   //     prev.map((s) => (s.id === id ? { ...s, editing: !s.editing } : s))
//   //   );
//   // };

//   // const handleChange = (id, field, value) => {
//   //   setServices((prev) =>
//   //     prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
//   //   );
//   // };

//   // const addService = () => {
//   //   setServices((prev) => [
//   //     ...prev,
//   //     {
//   //       id: Date.now(),
//   //       name: "New Service",
//   //       tagline: "Your tagline here",
//   //       image: "https://via.placeholder.com/400x300",
//   //       editing: true,
//   //       customTagline: ""
//   //     },
//   //   ]);
//   // };
//   // const [services, setServices] = useState([
//   //   {
//   //     id: 1,
//   //     name: "Haircut",
//   //     tagline: "Style your look",
//   //     image: "https://via.placeholder.com/400x300",
//   //     editing: false,
//   //     customTagline: "",
//   //   },
//   //   {
//   //     id: 2,
//   //     name: "Massage",
//   //     tagline: "Relax and refresh",
//   //     image: "https://via.placeholder.com/400x300",
//   //     editing: false,
//   //     customTagline: "",
//   //   },
//   // ]);

//   // const toggleEdit = (id) => {
//   //   setServices((prev) =>
//   //     prev.map((s) =>
//   //       s.id === id ? { ...s, editing: !s.editing } : s
//   //     )
//   //   );
//   // };

//   // const handleChange = (id, field, value) => {
//   //   setServices((prev) =>
//   //     prev.map((s) =>
//   //       s.id === id ? { ...s, [field]: value } : s
//   //     )
//   //   );
//   // };

//   // const addService = () => {
//   //   setServices((prev) => [
//   //     ...prev,
//   //     {
//   //       id: Date.now(),
//   //       name: "New Service",
//   //       tagline: "Your tagline here",
//   //       image: "https://via.placeholder.com/400x300",
//   //       editing: true, // directly editable when added
//   //       customTagline: "",
//   //     },
//   //   ]);
//   // };

//      const [services, setServices] = useState([
//     {
//       id: 1,
//       name: "Haircut",
//       rate: "rate",
//       tagline: "Style your look",
//       image: "/images/man-barbershop-salon-doing-haircut-beard-trim.png",
//       editing: false,
//       customTagline: "",
//     },
//     {
//       id: 2,
//       name: "Massage",
//       rate: "rate",
//       tagline: "Relax and refresh",
//       image: "/images/services/s7.jpg",
//       editing: false,
//       customTagline: "",
//     },
//   ]);

//   const toggleEdit = (id) => {
//     setServices((prev) =>
//       prev.map((s) =>
//         s.id === id ? { ...s, editing: !s.editing } : s
//       )
//     );
//   };

//   const handleChange = (id, field, value) => {
//     setServices((prev) =>
//       prev.map((s) =>
//         s.id === id ? { ...s, [field]: value } : s
//       )
//     );
//   };

//   const addService = () => {
//     setServices((prev) => [
//       ...prev,
//       {
//         id: Date.now(),
//         name: "Service Name",
//         rate: "rate",
//         tagline: "add tagline here",
//         image: "/images/services/s11.jpg",
//         editing: true,
//         customTagline: "",
//       },
//     ]);
//   };


//   return (
//     <div className="bg-white text-white min-h-screen">
//       {/* Banner */}
//       <div className="relative">
//         <Image
//           src="/banner.jpg"
//           alt="Salon Banner"
//           width={1920}
//           height={400}
//           className="w-full h-64 object-cover"
//         />
//         {/* Profile Header */}
//         <div className="absolute inset-x-0 -bottom-[70%] flex flex-col items-center ">
//           <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg ">
//             <Image src="/user.jpg" alt="User" width={128} height={128} className="w-full h-full object-cover" />
//           </div>
//           <h2 className="text-xl font-poppins mt-4 text-black">Kalpesh Mankar</h2>
//           <p className="text-black text-sm mt-1">Salon Owner</p>

//           {/* Tabs */}
//           <div className="flex mt-6">
//             <button
//               className={`px-4 py-2 text-sm font-medium ${
//                 activeTab === 'Edit Profile' ? 'text-[#BB23DA] border-b-2 border-[#BB23DA] ' : 'text-black'
//               }`}
//               onClick={() => setActiveTab('Edit Profile')}
//             >
//               Edit Profile
//             </button>
//             <button
//               className={`px-4 py-2 text-sm font-medium ${
//                 activeTab === 'Photos' ? 'text-[#BB23DA] border-b-2  border-[#BB23DA]' : 'text-black'
//               }`}
//               onClick={() => setActiveTab('Photos')}
//             >
//               Photos
//             </button>
//             <button
//               className={`px-4 py-2 text-sm font-medium ${
//                 activeTab === 'Your Services' ? 'text-[#BB23DA] border-b-2  border-[#BB23DA]' : 'text-black'
//               }`}
//               onClick={() => setActiveTab('Your Services')}
//             >
//               Your Services
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* White Background with Name and Form */}
//       {activeTab === 'Edit Profile' && (
//         <section className="bg-white text-black pt-40 pb-[150px] md:pb-[160px] lg:pb-[140px] px-4 ">
//           <div className="w-full max-w-screen-md mx-auto relative lg:left-[-200px] px-4 ">
//             <h2 className="text-xl font-poppins mb-4 mt-16">Edit Profile</h2>

//             <form className="space-y-4">
//               <div>
//                 <label className="block text-sm font-poppins mb-1">Salon Name</label>
//                 <input
//                   type="text"
//                   className="w-full lg:w-[1100px] border px-4 py-2 rounded bg-gray-50 border border-gray-300"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-poppins mb-1">Address</label>
//                 <input
//                   type="text"
//                   className="w-full lg:w-[1100px] border px-4 py-2 rounded  bg-gray-50 border border-gray-300"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-poppins mb-1">Email</label>
//                 <input
//                   type="email"
//                   className="w-full lg:w-[1100px] border px-4 py-2 rounded  bg-gray-50 border border-gray-300"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-poppins mb-1">Phone Number</label>
//                 <div className="w-full lg:w-[1100px]">
//                   <div className="flex flex-row gap-2">
//                     <span className="px-4 py-2 border rounded bg-gray-100 text-center w-auto">
//                       +91
//                     </span>
//                     <input
//                       type="tel"
//                       className="border px-4 py-2 rounded flex-1 w-full  bg-gray-50 border border-gray-300"
//                     />
//                   </div>
//                 </div>
//               </div>

//               <TagInput label="Barbers" initialTags={['Barber 1', 'Barber 2', 'Barber 3', 'Barber 4', 'Barber 5']} />
//               <TagInput label="Timing" initialTags={['10:00 AM', '12:00 PM', '01:00 PM', '03:00 PM']} />
//               <TagInput label="Services" initialTags={['Hair Cut', 'Beard Trim', 'Hair Curl', 'Hair Spa', 'Hair Straightening']} />

//               <div>
//                 <label className="block text-sm font-poppins mb-1">About Salon</label>
//                 <div className="border p-4 bg-gray-50 text-gray-700 rounded-md text-sm">
//                   A beauty salon is an establishment that offers a variety of cosmetic treatments and cosmetic services for men and women.

//                   Beauty salons may offer a variety of services including professional hair cutting and styling, manicures and pedicures, and often cosmetics, makeup and makeovers.
//                 </div>
//               </div>

//               <div>
//                 <h2 className="text-lg font-poppins mb-2">Salon Status</h2>
//                 <div className="flex items-center gap-4">
//                   <label className="flex items-center gap-2 cursor-pointer">
//                     <input
//                       type="radio"
//                       name="status"
//                       value="Open"
//                       checked={status === 'Open'}
//                       onChange={() => setStatus('Open')}
//                     />
//                     <span>Open</span>
//                   </label>
//                   <label className="flex items-center gap-2 cursor-pointer ">
//                     <input
//                       type="radio"
//                       name="status"
//                       value="Close"
//                       checked={status === 'Close'}
//                       onChange={() => setStatus('Close')}
                      
//                     />
//                     <span>Close</span>
//                   </label>
//                 </div>
//               </div>

              
//             </form>
//           </div>
//         </section>
//       )}

//       {/* Photos Section (Optional - Placeholder) */}
//       {activeTab === 'Photos' && (
//         <section className="bg-white text-black pt-40 pb-[150px] md:pb-[160px] lg:pb-[140px] px-4">
//           <div className="flex justify-center items-center min-h-[300px] text-gray-400">
//             Photos section coming soon...
//           </div>
//         </section>
//       )}

//        {activeTab === "Your Services" && (
//         <section className="w-[80vw] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 bg-white pt-60 mb-[30vw] md:mb-[15vw] gap-6 p-6 mx-auto">
//           {services.map((service) => {
//             const isCustom = !defaultTaglines.includes(service.tagline);

//             return (
//               <div
//                 key={service.id}
//                 className="group snap-start flex-wrap aspect-[4/3] bg-white border border-gray-150 rounded-xl p-2 md:p-3 shadow-sm hover:shadow-md transition"
//                 // className="aspect-[4/3] p-8 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-2xl bg-white hover:bg-gray-50 transition cursor-pointer"
//              >
//                 {/* Image Section */}
//                 <div className="relative h-[150px] w-full bg-gray-100 rounded-lg overflow-hidden mb-3">
//                   <img
//                     src={service.image}
//                     alt={service.name}
//                     className="h-full w-full object-cover"
//                   />

//                   {/* Floating Edit/Save button (only on hover) */}
//                   <button
//                     onClick={() => toggleEdit(service.id)}
//                     className="absolute top-2 right-2 bg-[#BB23DA] hover:bg-[#a01fc0] text-white px-3 py-1 rounded-md text-xs shadow-sm transition opacity-0 group-hover:opacity-100"
//                   >
//                     {service.editing ? "Save" : "Edit"}
//                   </button>

//                   {/* Change Image button (only in edit mode) */}
//                   {service.editing && (
//                     <button
//                       className="absolute bottom-2 right-2 bg-[#BB23DA] hover:bg-[#a01fc0] text-white px-3 py-1 rounded-md text-xs shadow-sm"
//                       onClick={() =>
//                         handleChange(
//                           service.id,
//                           "image",
//                           "https://via.placeholder.com/400x300?text=New"
//                         )
//                       }
//                     >
//                       Change
//                     </button>
//                   )}
//                 </div>

//                 {/* Content Section */}
//                 <div>
//                   {/* Title */}
//                   {service.editing ? (
//                     <>
//                       <input
//                         className="w-full text-base font-semibold border-b border-gray-300 focus:outline-none bg-transparent text-[#353535]"
//                         value={service.name}
//                         onChange={(e) =>
//                           handleChange(service.id, "name", e.target.value)
//                         }
//                       />
//                       <input
//                         className="w-full text-md font-semibold border-b border-gray-300 focus:outline-none bg-transparent text-[#353535]"
//                         value={service.rate}
//                         onChange={(e) =>
//                           handleChange(service.id, "rate", e.target.value)
//                         }
//                       />
//                     </>                    
//                   ) : (
//                     <div className="flex justify-between items-center">
//                       <h3 className="text-[#353535] text-base font-semibold">
//                         {service.name}
//                       </h3>
//                       <span className="text-[#353535] font-semibold text-sm lg:text-md">
//                         {service.rate == 'rate' ? "":"₹"}
//                         {service.rate}
//                       </span>
//                     </div>
//                   )}

//                   {/* Tagline */}
//                   {service.editing ? (
//                     <div className="mt-2 flex flex-col gap-2">
//                       <select
//                         className="border rounded-md px-2 py-1 bg-white text-[#353535] border-gray-300 focus:outline-none  text-sm"
//                         value={isCustom ? "Custom" : service.tagline}
//                         onChange={(e) => {
//                           const value = e.target.value;
//                           if (value === "Custom") {
//                             handleChange(service.id, "tagline", "");
//                           } else {
//                             handleChange(service.id, "tagline", value);
//                           }
//                         }}
//                       >
//                         {defaultTaglines.map((t, i) => (
//                           <option key={i} value={t}>
//                             {t}
//                           </option>
//                         ))}
//                         {/* <option value="Custom">Custom</option> */}
//                       </select>

//                       {/* Custom input only if "Custom" is selected */}
//                       {/* {isCustom && (
//                         <input
//                           placeholder="Enter custom tagline..."
//                           className="px-2 py-1 bg-transparent text-[#353535] border-b border-gray-300 focus:outline-none text-sm"
//                           value={service.tagline}
//                           onChange={(e) =>
//                             handleChange(service.id, "tagline", e.target.value)
//                           }
//                         />
//                       )} */}
//                     </div>
//                   ) : (
//                     <p className="text-sm text-[#555] mt-2  line-clamp-2">
//                       {service.tagline}
//                     </p>
//                   )}
//                 </div>
//               </div>
//             );
//           })}

//           {/* Add new service card */}
//           {/* <div
//             onClick={addService}
//             className="aspect-[4/3] flex items-center justify-center border-dashed border-2 rounded-2xl cursor-pointer bg-white hover:bg-gray-50 transition"
//           >
//             <div className="flex flex-col items-center text-gray-500">
//               <svg
//                 xmlns="http://www.w3.org/2000/svg"
//                 className="w-8 h-8"
//                 fill="none"
//                 viewBox="0 0 24 24"
//                 stroke="currentColor"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth="2"
//                   d="M12 4v16m8-8H4"
//                 />
//               </svg>
//               <span className="mt-2 font-medium">Add New Service</span>
//             </div>
//           </div> */}
          
//           {/* Add new service card */}
//           <div
//             onClick={addService}
//             className="aspect-[4/3] p-8 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-2xl bg-white hover:bg-gray-50 transition cursor-pointer"
//           >
//             <svg
//               xmlns="http://www.w3.org/2000/svg"
//               className="w-10 h-10 text-gray-500"
//               fill="none"
//               viewBox="0 0 24 24"
//               stroke="currentColor"
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth="2"
//                 d="M12 4v16m8-8H4"
//               />
//             </svg>
//             <span className="mt-2 text-gray-600 font-medium">Add New Service</span>
//           </div>

//         </section>
//       )}

//     </div>
//   );
// }
