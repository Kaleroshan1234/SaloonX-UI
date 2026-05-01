import { useEffect } from "react";
import socket from "@/lib/socket";

// Usage: useSocketEvents({ onNewBooking, onBookingUpdated })
export default function useSocketEvents({ onNewBooking, onBookingUpdated }) {
  useEffect(() => {
    if (onNewBooking) {
      socket.on("new-booking", onNewBooking);
    }
    if (onBookingUpdated) {
      socket.on("booking-updated", onBookingUpdated);
    }
    return () => {
      if (onNewBooking) socket.off("new-booking", onNewBooking);
      if (onBookingUpdated) socket.off("booking-updated", onBookingUpdated);
    };
  }, [onNewBooking, onBookingUpdated]);
}
