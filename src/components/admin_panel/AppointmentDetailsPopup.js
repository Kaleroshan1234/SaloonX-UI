import React from "react";

const AppointmentDetailsPopup = ({ isOpen, onClose, booking }) => {
  if (!isOpen) return null;

  // Default values for fees
  const serviceCharge = booking?.service_charge || 80;
  const platformFee = booking?.platform_fee || 0;
  const gst = booking?.gst || 0;
  const total = booking?.total || serviceCharge + platformFee + gst;

  return (
    <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
      {/* Popup Box */}
      <div className="relative w-[80vw] md:w-[30vw] max-w-[400px] bg-white rounded-[0.8rem] shadow-lg p-[1.5rem] md:px-[1.8rem]">
        
        {/* Title */}
        <h2 className="text-center font-semibold text-[1.4rem] text-[#353535] mb-[1.5rem]">
          Appointment Details
        </h2>

        {/* Details Section */}
        <div className="flex flex-col gap-[1rem]">
          <DetailRow label="Name" value={booking?.user_name || booking?.name || "N/A"} />
          <DetailRow label="Phone" value={booking?.user_phone || booking?.phone_number || "N/A"} />
          <DetailRow label="Service" value={booking?.service_name || "N/A"} />
          <DetailRow label="Barber" value={booking?.barber || "Not assigned"} />
          <DetailRow label="Time" value={booking?.time_slot || "N/A"} />
          <DetailRow label="Date" value={booking?.date || "N/A"} />

          {/* Divider */}
          <hr className="border border-[#B4B4B4] my-[1rem]" />

          <DetailRow label="Service Charge" value={`Rs. ${serviceCharge}/-`} />
          <DetailRow label="Platform Fee" value={`Rs. ${platformFee.toFixed(1)}/-`} />
          <DetailRow label="GST" value={`Rs. ${gst.toFixed(1)}/-`} />

          {/* Divider */}
          <hr className="border border-[#B4B4B4] my-[1rem]" />

          <DetailRow label="Total" value={`Rs. ${total}/-`} isBold />
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-[0rem] right-[0.8rem] text-gray-500 hover:text-gray-800 text-[2rem] font-bold"
        >
          &times;
        </button>
      </div>
    </div>
  );
};

const DetailRow = ({ label, value, isBold }) => (
  <div className="flex justify-between text-[#A0A0A0] text-[1rem] md:text-[1.05rem]">
    <span className={`${isBold ? "font-extrabold text-[#353535]" : "font-bold"}`}>
      {label}
    </span>
    <span className={`${isBold ? "font-extrabold text-[#353535]" : "font-bold"}`}>
      {value}
    </span>
  </div>
);

export default AppointmentDetailsPopup;
