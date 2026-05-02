// context/AuthContext.js
import { createContext, useContext, useEffect, useState } from "react";
import { getSession } from "@/lib/session";
import socket from "@/lib/socket";

const AuthContext = createContext(null);

export function AuthProvider({ children, initialUser = null }) {
  const [user, setUser] = useState(initialUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (initialUser) {
      setUser(initialUser);
      setLoading(false);
      return;
    }

    if (typeof window === "undefined") {
      setLoading(false);
      return;
    }

    const session = getSession();
    if (session.token && session.token !== "undefined") {
      setUser({
        id: session.id,
        role: session.role,
        name: session.name,
        email: session.email,
        phone_number: session.phone,
        profile_image: session.profile_image
      });
    }
    setLoading(false);
  }, [initialUser]);

  // Socket.io connect/disconnect and join room (Owners only)
  useEffect(() => {
    if (user?.id && user?.role === "owner") {
      socket.connect();
      
      const onConnect = () => {
        console.log("Socket connected, joining owner room...");
        socket.emit("join-owner", user.id);
        console.log("Owner joining room:", user.id);
      };

      socket.on("connect", onConnect);
      
      if (socket.connected) {
        onConnect();
      }

      return () => {
        socket.off("connect", onConnect);
      };
    } else {
      socket.disconnect();
    }
  }, [user?.id, user?.role]);

  return (
    <AuthContext.Provider value={{ user, setUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

