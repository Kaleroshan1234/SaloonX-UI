import { useEffect } from "react";
import socket from "@/lib/socket";

// Centralized notification sound
const playNotificationSound = () => {
  try {
    const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
    audio.play().catch(e => console.warn("Autoplay blocked or sound failed:", e));
  } catch (err) {
    console.error("Audio error:", err);
  }
};

export default function useSocketEvents({ onNewBooking, onBookingUpdated }) {
  useEffect(() => {
    const handlers = [];

    if (onNewBooking) {
      const wrapped = (...args) => {
        console.log("Socket: Received new-booking event, playing sound...");
        playNotificationSound();
        onNewBooking(...args);
      };
      socket.on("new-booking", wrapped);
      handlers.push({ event: "new-booking", handler: wrapped });
    }

    if (onBookingUpdated) {
      const wrapped = (...args) => {
        console.log("Socket: Received booking-updated event");
        onBookingUpdated(...args);
      };
      socket.on("booking-updated", wrapped);
      handlers.push({ event: "booking-updated", handler: wrapped });
    }

    return () => {
      handlers.forEach(({ event, handler }) => socket.off(event, handler));
    };
  }, [onNewBooking, onBookingUpdated]);
}
