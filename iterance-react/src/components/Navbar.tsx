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

  return (
    <>
      <nav className="fixed top-0 left-0 w-full h-16 border-b border-white/10 bg-black/50 backdrop-blur-md flex items-center justify-between px-6 md:px-10 z-[100]">
        <div className="font-cinzel text-xl text-white tracking-widest">
          ITERANCE
        </div>

        {/* --- DESKTOP VIEW (Hidden on Mobile) --- */}
        <div className="hidden md:flex items-center gap-8 font-cinzel">
          <span className="text-white/50 text-sm italic">
            {profile?.display_name}
          </span>
          <Link to="/" className="hover:text-emerald-400 transition-colors">
            Home
          </Link>

          {session ? (
            <>
              <Link to="/quest" className="hover:text-emerald-400">
                Quest
              </Link>
              <Link to="/settings" className="hover:text-emerald-400">
                Settings
              </Link>
              <button
                onClick={handleSignOut}
                className="text-red-400 hover:text-red-300"
              >
                Signout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="bg-white/10 px-4 py-1 rounded-full hover:bg-white/20"
            >
              Login
            </Link>
          )}
        </div>

        {/* --- MOBILE HAMBURGER (Hidden on Desktop) --- */}
        <button
          className="md:hidden text-white p-2"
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
        <div className="flex flex-col items-center justify-center h-full gap-8 text-2xl font-cinzel">
          <Link to="/" onClick={() => setisOpen(false)}>
            Home
          </Link>
          {session ? (
            <>
              <Link to="/quest" onClick={() => setisOpen(false)}>
                Quest
              </Link>
              <Link to="/settings" onClick={() => setisOpen(false)}>
                Settings
              </Link>
              <button onClick={handleSignOut} className="text-red-400">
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
