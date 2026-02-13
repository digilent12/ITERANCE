import { useState } from "react";
import applelogo from "../images/apple-logo.svg";
import googlelogo from "../images/google-logo.svg";
import { FaEyeSlash } from "react-icons/fa";
import { FaEye } from "react-icons/fa";
import { authService } from "../services/auth";
import { useNavigate } from "react-router-dom";

export default function SignupPage() {
  const [password, setPassValue] = useState("");
  const [passconfirmvalue, setPassConfirmValue] = useState("");
  const [username, setUserValue] = useState("");
  const [emailvalue, setEmailValue] = useState("");
  const [viewType, changeViewType] = useState("password");
  const [isViewable, updateViewable] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async () => {
    setLoading(true);

    const { data, error } = await authService.signUp(
      emailvalue,
      password,
      username,
    );

    if (error) {
      alert(error.message);
    } else {
      navigate("/login");
    }
    setLoading(false);
  };

  const handleUsernameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUserValue(event.target.value);
  };
  const handleEmailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setEmailValue(event.target.value);
  };

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPassValue(event.target.value);
  };

  const handlePasswordConfirmChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setPassConfirmValue(event.target.value);
  };

  const toggleViewable = () => {
    if (isViewable === true) {
      changeViewType("password");
      updateViewable(false);
    } else if (isViewable === false) {
      changeViewType("text");
      updateViewable(true);
    }
  };

  const inputClasses =
    "w-full bg-transparent border-b border-white/10 p-3 text-[10px] uppercase tracking-[0.3em] text-white outline-none focus:border-white/40 transition-colors placeholder:text-white/20";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black">
      {/* 1. THE TEXTURE (Matches your home page) */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* 2. THE CONTAINER */}
      <div className="relative w-full max-w-sm px-8 flex flex-col gap-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="font-cinzel text-2xl tracking-[0.4em] text-white">
            SIGN UP
          </h1>
          <p className="text-[8px] tracking-[0.5em] text-white/30 uppercase font-light italic">
            Iteration starts here
          </p>
        </div>

        {/* 3. THE FORM STACK */}
        <div className="flex flex-col gap-4">
          <input
            className={inputClasses}
            type="text"
            value={username}
            onChange={(e) => setUserValue(e.target.value)} // Inline update
            placeholder="Username"
          />

          <input
            className={inputClasses}
            type="email"
            value={emailvalue}
            onChange={(e) => setEmailValue(e.target.value)} // Inline update
            placeholder="Email"
          />

          <div className="relative">
            <input
              className={inputClasses}
              type={viewType}
              value={password}
              onChange={(e) => setPassValue(e.target.value)}
              placeholder="Password"
            />
            <button
              onClick={toggleViewable}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
            >
              {isViewable ? <FaEye size={14} /> : <FaEyeSlash size={14} />}
            </button>
          </div>

          <input
            className={inputClasses}
            type={viewType}
            value={passconfirmvalue}
            onChange={(e) => setPassConfirmValue(e.target.value)}
            placeholder="Confirm Password"
          />
        </div>

        {/* 4. ACTIONS */}
        <div className="flex flex-col gap-6">
          <button
            className="w-full bg-white py-4 text-[10px] font-bold uppercase tracking-[0.4em] text-black hover:bg-zinc-200 transition-all active:scale-95 disabled:opacity-50"
            onClick={handleSignup}
            disabled={loading}
          >
            {loading ? "Registering..." : "Create Account"}
          </button>

          <div className="flex items-center gap-4">
            <div className="h-[1px] flex-1 bg-white/5" />
            <span className="text-[8px] text-white/20 tracking-widest uppercase italic">
              Or Connect
            </span>
            <div className="h-[1px] flex-1 bg-white/5" />
          </div>

          <div className="flex flex-col gap-3">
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
          </div>
        </div>
      </div>
    </div>
  );
}
