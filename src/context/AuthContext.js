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
    if (session.token) {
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

  // Socket.io connect/disconnect and join room
  useEffect(() => {
    if (user?.id && user?.role) {
      socket.connect();
      if (user.role === "owner") {
        socket.emit("join-owner", user.id);
      } else if (user.role === "customer") {
        socket.emit("join-user", user.id);
      }
    } else {
      socket.disconnect();
    }
    // Clean up on unmount
    return () => {
      socket.disconnect();
    };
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

