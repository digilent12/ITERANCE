import { Link } from "react-router-dom";
import { authService } from "../services/auth";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../services/authContext";

export default function NavBar() {
  const navigate = useNavigate();
  const { session, profile, loading } = useAuth();

  // Use profile?.display_name wherever you want!
  const handleSignOut = async () => {
    const { error } = await authService.signOut();
    if (error) {
      console.error("Error signing out:", error.message);
    } else {
      // The AuthContext listener will automatically set session to null,
      // which triggers a re-render here. No local state needed!
      navigate("/home");
    }
  };

  // Optional: Don't render nav buttons until we know the auth status
  if (loading) return <nav className="...">Loading...</nav>;

  return (
    <nav className="fixed top-0 left-0 w-full h-16 border border-white/10 bg-black/10 backdrop-blur-md flex items-center justify-between px-10 z-[100]">
      <div className="font-cinzel text-xl text-white">ITERANCE</div>

      <div className="flex gap-8">
        <h1>{profile?.display_name}</h1>
        <Link to="/">
          <button>Home</button>
        </Link>

        {/* Use the session directly to toggle buttons */}
        {session ? (
          <>
            {" "}
            {/* This invisible wrapper is the key! */}
            <Link to="/quest">
              <button>Quest</button>
            </Link>
            <Link to="/settings">
              <button>Settings</button>
            </Link>
            <button onClick={handleSignOut} className="text-red-400">
              Signout
            </button>
          </>
        ) : (
          <Link to="/login">
            <button>Login</button>
          </Link>
        )}
      </div>
    </nav>
  );
}
