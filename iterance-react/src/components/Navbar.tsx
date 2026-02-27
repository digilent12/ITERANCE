import { Link } from "react-router-dom";
import { authService } from "../services/auth";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../services/authContext";
export default function NavBar() {
  const navigate = useNavigate();
  const { session, profile, loading } = useAuth();
  const [isOpen, setisOpen] = useState(false);

  const handleSignOut = async () => {
    const { error } = await authService.signOut();
    if (!error) {
      setisOpen(false); // Close menu on logout
      navigate("/");
    }
  };

  if (loading) return null;
  const linkStyle =
    "text-[10px] uppercase tracking-[0.3em] text-white/50 hover:text-white transition-all duration-300 font-light";
  return (
    <>
      <nav className="fixed top-0 left-0 w-full h-16  flex items-center justify-between px-6 md:px-15 md:py-15 z-[100]">
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent backdrop-blur-[2px] pointer-events-none" />
        {/* LOGO */}
        <div className="relative z-10">
          <a
            href="/"
            className="font-cinzel text-lg text-white tracking-[0.4em] hover:opacity-70 transition-opacity"
          >
            ITERANCE
          </a>
        </div>
        {/* --- DESKTOP VIEW (Hidden on Mobile) --- */}
        <div className="hidden md:flex relative z-10 items-center gap-8">
          {session ? (
            <>
              <Link to="/quest" className={linkStyle}>
                Quest
              </Link>
              {/* <Link to="/settings" className={linkStyle}>
                Settings
              </Link>
*/}
              <div className={linkStyle}>Settings</div>
            </>
          ) : (
            []
          )}

          {session ? (
            <>
              <button
                onClick={handleSignOut}
                className="text-[10px] uppercase tracking-[0.3em] text-red-500/60 hover:text-red-400 transition-colors"
              >
                Signout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="text-[10px] uppercase tracking-[0.3em] text-white/50 hover:text-white transition-all duration-300 font-light rounded-full border-1 px-6 py-1.5"
            >
              Enter
            </Link>
          )}
        </div>
        {/* --- MOBILE HAMBURGER (Hidden on Desktop) --- */}
        <button
          className="md:hidden text-white p-2 z-10"
          onClick={() => setisOpen(!isOpen)}
        >
          {isOpen ? "✕" : "☰"}
        </button>
      </nav>

      {/* --- MOBILE DRAWER (Slides in when isOpen is true) --- */}
      <div
        className={`
        fixed inset-0 z-[90] bg-black/90 backdrop-blur-xl transition-transform duration-500 ease-in-out md:hidden
        ${isOpen ? "translate-x-0" : "translate-x-full"}
      `}
      >
        <div className="flex flex-col items-center justify-center h-full gap-8 text-3xl ">
          <Link to="/" className="font-cinzel" onClick={() => setisOpen(false)}>
            Home
          </Link>
          {session ? (
            <>
              <Link
                to="/quest"
                className="text-[15px] uppercase tracking-[0.3em] text-white/50 hover:text-white transition-all duration-300 font-light"
                onClick={() => setisOpen(false)}
              >
                Quest
              </Link>
              <Link
                to="/settings"
                className="text-[15px] uppercase tracking-[0.3em] text-white/50 hover:text-white transition-all duration-300 font-light"
                onClick={() => setisOpen(false)}
              >
                Settings
              </Link>
              <button
                onClick={handleSignOut}
                className="text-[15px] uppercase tracking-[0.3em] text-red-600 hover:text-red-400 transition-all duration-300 font-light"
              >
                Signout
              </button>
            </>
          ) : (
            <Link to="/login" onClick={() => setisOpen(false)}>
              Login
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
