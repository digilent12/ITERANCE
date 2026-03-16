import { useState } from "react";
import applelogo from "../images/apple-logo.svg";
import googlelogo from "../images/google-logo.svg";
import { FaEyeSlash } from "react-icons/fa";
import { FaEye } from "react-icons/fa";
import { authService } from "../services/auth";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function SignupPage() {
  const [password, setPassword] = useState("");
  const [passconfirmvalue, setPassConfirmValue] = useState("");
  const [username, setUserValue] = useState("");
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async () => {
    setLoading(true);

    const { error } = await authService.signUp(email, password, username);

    if (error) {
      alert(error.message);
    } else {
      navigate("/login");
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center bg-black justify-center text-white font-mono uppercase tracking-widest">
        Loading Signup
      </div>
    );
  }

  return (
    <main className="min-h-screen w-full bg-[#050505] flex items-center justify-center p-6 overflow-y-auto">
      {/* 1. Ambient Background Light (Fixes the "Too Dark" vibe) */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-orange-500/10 rounded-full blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md bg-white/[0.03] backdrop-blur-xl border border-white/10 p-10 rounded-[2.5rem] shadow-2xl"
      >
        <header className="text-center mb-10">
          <h2 className="text-[10px] uppercase tracking-[0.5em] text-orange-500 font-bold mb-2">
            Iterance
          </h2>
          <h1 className="text-3xl font-serif italic text-white">
            Welcome Back
          </h1>
        </header>

        <form onSubmit={handleSignup} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">
              Username
            </label>
            <input
              type="username"
              value={username}
              onChange={(e) => setUserValue(e.target.value)}
              className="w-full bg-white/[0.05] border border-white/10 rounded-2xl p-4 text-white outline-none focus:border-white/30 transition-all"
              placeholder="username"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/[0.05] border border-white/10 rounded-2xl p-4 text-white outline-none focus:border-white/30 transition-all"
              placeholder="name@domain.com"
              required
            />
          </div>

          <div className="space-y-2 relative">
            <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/[0.05] border border-white/10 rounded-2xl p-4 text-white outline-none focus:border-white/30 transition-all"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div className="space-y-2 relative">
            <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={passconfirmvalue}
                onChange={(e) => setPassConfirmValue(e.target.value)}
                className="w-full bg-white/[0.05] border border-white/10 rounded-2xl p-4 text-white outline-none focus:border-white/30 transition-all"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-white text-black rounded-2xl font-bold hover:bg-zinc-200 transition-all shadow-lg shadow-white/5 active:scale-[0.98]"
          >
            Sign Up
          </button>
        </form>

        {/* 2. Social Logins - Styled as Ghost Buttons */}
        <div className="mt-8 space-y-3">
          <div className="relative flex items-center justify-center py-2">
            <div className="absolute w-full h-[1px] bg-white/5" />
            <span className="relative px-4 text-[10px] uppercase tracking-widest text-white">
              Or continue with
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-2 py-3 bg-white/[0.03] border border-white/10 rounded-xl hover:bg-white/[0.08] transition-all text-sm">
              <img
                src={googlelogo}
                alt="Google"
                className="w-4 opacity-50 group-hover:opacity-100 transition-opacity"
              />{" "}
              Google
            </button>
            <button className="flex items-center justify-center gap-2 py-3 bg-white/[0.03] border border-white/10 rounded-xl hover:bg-white/[0.08] transition-all text-sm">
              <img
                src={applelogo}
                alt="Google"
                className="w-4 opacity-50 group-hover:opacity-100 transition-opacity"
              />{" "}
              Apple
            </button>
          </div>
        </div>

        {/* 3. The "Missing" Create Account Link */}
        <footer className="mt-10 text-center">
          <p className="text-sm text-white/40">
            Don't have an account?{" "}
            <button
              onClick={() => navigate("/signup")}
              className="text-white font-bold hover:underline underline-offset-4"
            >
              Create Account
            </button>
          </p>
        </footer>
      </motion.div>
    </main>
  );
}
