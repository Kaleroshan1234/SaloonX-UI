// pages/_app.js
import "../styles/globals.css";
import { AuthProvider } from "@/context/AuthContext";

export default function App({ Component, pageProps }) {
  return (
    <AuthProvider initialUser={pageProps.user || null}>
      <Component {...pageProps} />
    </AuthProvider>
  );
}
