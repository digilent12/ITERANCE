import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import applelogo from "../images/apple-logo.svg";
import googlelogo from "../images/google-logo.svg";
import { FaEyeSlash, FaEye } from "react-icons/fa";
import { authService } from "../services/auth";

export default function LoginPage() {
  const [passvalue, setPassValue] = useState("");
  const [uservalue, setUserValue] = useState("");
  const [viewType, changeViewType] = useState("password");
  const [isViewable, updateViewable] = useState(false);
  const navigate = useNavigate();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uservalue.trim() || !passvalue.trim()) {
      return;
    }
    const { error } = await authService.signIn(uservalue, passvalue);
    if (error) alert(error.message);
    else navigate("/quest");
  };

  const toggleViewable = () => {
    updateViewable(!isViewable);
    changeViewType(isViewable ? "password" : "text");
  };

  const inputStyle = `
    w-full bg-transparent border-b border-white/10 py-3 px-1 
    text-white placeholder:text-white/20 outline-none 
    focus:border-white/40 transition-all duration-500 font-light
  `;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black">
      {/* Background Texture Overlay (matches homepage) */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* Central Card */}
      <div className="relative w-full max-w-md px-10 py-16 flex flex-col gap-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="font-cinzel text-3xl tracking-[0.3em] text-white">
            WELCOME BACK
          </h1>
          <p className="text-[10px] uppercase tracking-[0.4em] text-white/30 font-light">
            Return to the struggle
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSignIn} className="flex flex-col gap-8">
          <div className="relative group">
            <input
              className={inputStyle}
              type="email"
              value={uservalue}
              onChange={(e) => setUserValue(e.target.value)}
              placeholder="EMAIL ADDRESS"
            />
          </div>

          <div className="relative group">
            <input
              className={inputStyle}
              type={viewType}
              value={passvalue}
              onChange={(e) => setPassValue(e.target.value)}
              placeholder="PASSWORD"
            />
            <button
              type="button"
              onClick={toggleViewable}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
            >
              {isViewable ? <FaEye size={14} /> : <FaEyeSlash size={14} />}
            </button>
          </div>

          <div className="flex flex-col gap-4 mt-4">
            <button
              type="submit"
              className="w-full bg-white text-black py-4 text-[10px] font-bold uppercase tracking-[0.4em] hover:bg-zinc-200 transition-colors active:scale-[0.98] duration-200"
            >
              Sign In
            </button>
            <button
              type="button"
              className="text-[9px] uppercase tracking-[0.2em] text-white/20 hover:text-white/50 text-right"
            >
              Forgot your password?
            </button>
          </div>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-4">
          <div className="h-[1px] flex-1 bg-white/5" />
          <span className="text-[8px] text-white/20 tracking-widest uppercase">
            OR CONTINUE WITH
          </span>
          <div className="h-[1px] flex-1 bg-white/5" />
        </div>

        {/* Social Buttons */}
        <div className="flex flex-col gap-3">
          <button className="flex items-center justify-center gap-3 border border-white/5 py-3 hover:bg-white/5 transition-all group">
            <img
              src={googlelogo}
              alt="Google"
              className="w-4 opacity-50 group-hover:opacity-100 transition-opacity"
            />
            <span className="text-[9px] uppercase tracking-[0.3em] text-white/40 group-hover:text-white">
              Google
            </span>
          </button>
          <button className="flex items-center justify-center gap-3 border border-white/5 py-3 hover:bg-white/5 transition-all group">
            <img
              src={applelogo}
              alt="Apple"
              className="w-4 opacity-50 group-hover:opacity-100 transition-opacity"
            />
            <span className="text-[9px] uppercase tracking-[0.3em] text-white/40 group-hover:text-white">
              Apple
            </span>
          </button>
        </div>

        {/* Footer Link */}
        <p className="text-center text-[10px] tracking-widest text-white/20 uppercase mt-4">
          New here?{" "}
          <Link
            to="/signup"
            className="text-red-400/60 hover:text-red-400 transition-colors ml-2"
          >
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}
