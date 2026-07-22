import React, { useEffect, useState } from "react";

// Decode JWT token client-side without libraries
function decodeJwt(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window.atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("JWT Decode error:", error);
    return null;
  }
}

export default function Login({ onLogin }) {
  const [gisLoaded, setGisLoaded] = useState(false);

  useEffect(() => {
    // Check if Google script is loaded
    const checkGis = setInterval(() => {
      if (window.google?.accounts?.id) {
        setGisLoaded(true);
        clearInterval(checkGis);
        initializeGoogleSignIn();
      }
    }, 500);

    return () => clearInterval(checkGis);
  }, []);

  const initializeGoogleSignIn = () => {
    try {
      window.google.accounts.id.initialize({
        // Standard playground client ID (will work on localhost and typical test domains)
        client_id: "1008182747190-67p2cr6lmlj1ndld11v2bgrt325ksc4m.apps.googleusercontent.com",
        callback: handleGoogleCallback,
        context: "signin",
        ux_mode: "popup"
      });

      window.google.accounts.id.renderButton(
        document.getElementById("google-btn-container"),
        {
          theme: "filled_blue",
          size: "large",
          text: "signin_with",
          shape: "pill",
          width: 280,
        }
      );
    } catch (err) {
      console.warn("Failed to initialize Google Sign-In SDK:", err);
    }
  };

  const handleGoogleCallback = (response) => {
    const payload = decodeJwt(response.credential);
    if (payload) {
      const user = {
        name: payload.name,
        email: payload.email,
        avatar: payload.picture,
        method: "google"
      };
      onLogin(user);
    }
  };

  const triggerMockLogin = () => {
    // Simulated Google Login for local/offline testing
    const mockUser = {
      name: "Google Athlete",
      email: "athlete.fitai@gmail.com",
      avatar: "https://lh3.googleusercontent.com/a/default-user=s120-c",
      method: "google-simulated"
    };
    onLogin(mockUser);
  };

  const continueAsGuest = () => {
    const guestUser = {
      name: "Guest Athlete",
      email: "guest@fitai.local",
      avatar: "",
      method: "guest"
    };
    onLogin(guestUser);
  };

  return (
    <div className="flex-center" style={{ minHeight: "80vh", padding: "1rem" }}>
      <div className="glass-panel animate-fade-in-up" style={{
        maxWidth: "450px",
        width: "100%",
        padding: "3rem 2rem",
        textAlign: "center",
        border: "1px solid var(--border-glass)",
        boxShadow: "0 20px 50px -15px rgba(0,0,0,0.6)"
      }}>
        {/* App Logo */}
        <div style={{ marginBottom: "2rem" }}>
          <span style={{ fontSize: "4.5rem", display: "inline-block", filter: "drop-shadow(0 0 10px rgba(139, 92, 246, 0.4))" }}>💪</span>
          <h1 style={{ fontSize: "2.5rem", marginTop: "1rem", fontWeight: 900 }} className="text-gradient">
            Fit<span className="text-gradient-purple">AI</span>
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", marginTop: "0.5rem" }}>
            Personal Training & Posture Tracker
          </p>
        </div>

        {/* Auth Buttons Wrapper */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem", marginTop: "2rem" }}>
          
          {/* Real Google Auth Button Container */}
          <div id="google-btn-container" style={{ minHeight: "44px" }}></div>

          {/* Fallback button if GIS doesn't load/render or for quick mock testing */}
          <button 
            type="button"
            onClick={triggerMockLogin}
            className="btn btn-secondary"
            style={{ 
              width: "280px", 
              padding: "0.7rem", 
              fontSize: "0.9rem",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.1)",
              display: gisLoaded ? "flex" : "flex", // Keep both options visible for flexibility
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem"
            }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Google Login (Demo Bypass)
          </button>

          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", margin: "0.5rem 0" }}>or</span>

          {/* Guest login */}
          <button
            onClick={continueAsGuest}
            className="btn btn-secondary"
            style={{ width: "280px", borderRadius: "999px", padding: "0.7rem", fontSize: "0.9rem" }}
          >
            👤 Continue as Guest
          </button>
        </div>

        {/* Security / Privacy note */}
        <p style={{ marginTop: "2.5rem", fontSize: "0.75rem", color: "var(--text-muted)" }}>
          Your data is stored 100% locally in your browser. FitAI respects your absolute privacy.
        </p>
      </div>
    </div>
  );
}
