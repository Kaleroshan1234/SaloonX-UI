import Cookies from "js-cookie";

// Save session to both localStorage + Cookies
export function saveSession({ id, token, role, phone, email, name, profile_image }) {
  // LocalStorage (for quick client-side access)
  if (id) localStorage.setItem("userId", id);
  if (token && token !== "undefined") localStorage.setItem("token", token);
  if (role) localStorage.setItem("role", role);
  if (phone) localStorage.setItem("phone", phone);
  if (email) localStorage.setItem("email", email);
  if (name) localStorage.setItem("name", name);
  if (profile_image) localStorage.setItem("profile_image", profile_image);

  // Cookies (for SSR and API requests)
  const cookieOptions = { expires: 365, path: '/' };
  if (id) Cookies.set("userId", id, cookieOptions);
  if (token && token !== "undefined") Cookies.set("token", token, cookieOptions);
  if (role) Cookies.set("role", role, cookieOptions);
  if (phone) Cookies.set("phone", phone, cookieOptions);
  if (email) Cookies.set("email", email, cookieOptions);
  if (name) Cookies.set("name", name, cookieOptions);
  if (profile_image) Cookies.set("profile_image", profile_image, cookieOptions);
}

// Clear session from both localStorage + Cookies
export function clearSession() {
  localStorage.removeItem("userId");
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("phone");
  localStorage.removeItem("email");
  localStorage.removeItem("name");
  localStorage.removeItem("profile_image");

  Cookies.remove("userId");
  Cookies.remove("token");
  Cookies.remove("role");
  Cookies.remove("phone");
  Cookies.remove("email");
  Cookies.remove("name");
  Cookies.remove("profile_image");
}

// Get session (client-side only!)
export function getSession() {
  const token = localStorage.getItem("token") || Cookies.get("token") || null;
  const isInvalidToken = token === "undefined" || token === "null";

  return {
    id: localStorage.getItem("userId") || Cookies.get("userId") || null,
    token: isInvalidToken ? null : token,
    role: localStorage.getItem("role") || Cookies.get("role") || null,
    phone: localStorage.getItem("phone") || Cookies.get("phone") || null,
    email: localStorage.getItem("email") || Cookies.get("email") || null,
    name: localStorage.getItem("name") || Cookies.get("name") || null,
    profile_image: localStorage.getItem("profile_image") || Cookies.get("profile_image") || null,
  };
}

