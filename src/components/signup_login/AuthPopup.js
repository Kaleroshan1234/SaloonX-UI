"use client";
import React from "react";
import SignupModal from "../signup_login/Signup";
import LoginModal from "../signup_login/Login";

const AuthPopup = ({ mode, onClose }) => {
  if (!mode) return null;

  return (
    <>
      {mode === "signup" && (
        <SignupModal
          isOpen={true}
          onClose={() => onClose(null)}
          switchToLogin={() => onClose("login")}
        />
      )}
      {mode === "login" && (
        <LoginModal
          isOpen={true}
          onClose={() => onClose(null)}
          switchToSignup={() => onClose("signup")}
        />
      )}
    </>
  );
};

export default AuthPopup;
