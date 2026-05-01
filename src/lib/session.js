import Cookies from "js-cookie";

// Save session to both localStorage + Cookies
export function saveSession({ id, token, role, phone, email, name, profile_image }) {
  // LocalStorage (for quick client-side access)
  if (id) localStorage.setItem("userId", id);
  localStorage.setItem("token", token);
  localStorage.setItem("role", role);
  localStorage.setItem("phone", phone);
  if (email) localStorage.setItem("email", email);
  if (name) localStorage.setItem("name", name);
  if (profile_image) localStorage.setItem("profile_image", profile_image);

  // Cookies (for SSR and API requests)
  if (id) Cookies.set("userId", id, { expires: 7 });
  Cookies.set("token", token, { expires: 7 }); // 7 days expiry
  Cookies.set("role", role, { expires: 7 });
  Cookies.set("phone", phone, { expires: 7 });
  if (email) Cookies.set("email", email, { expires: 7 });
  if (name) Cookies.set("name", name, { expires: 7 });
  if (profile_image) Cookies.set("profile_image", profile_image, { expires: 7 });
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
  return {
    id: localStorage.getItem("userId") || Cookies.get("userId") || null,
    token: localStorage.getItem("token") || Cookies.get("token") || null,
    role: localStorage.getItem("role") || Cookies.get("role") || null,
    phone: localStorage.getItem("phone") || Cookies.get("phone") || null,
    email: localStorage.getItem("email") || Cookies.get("email") || null,
    name: localStorage.getItem("name") || Cookies.get("name") || null,
    profile_image: localStorage.getItem("profile_image") || Cookies.get("profile_image") || null,
  };
}

