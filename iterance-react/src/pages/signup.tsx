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
  
  const { data, error } = await authService.signUp(emailvalue, password, username);
  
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

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/1 backdrop-blur-md ">
      <div className="bg-zinc-800/40 p-10 flex flex-col rounded-2xl border-2 border-white/15 ring-2 ring-white/10 text-white max-w-[400x] h-auto overflow-y-auto">
        <h1>ITERANCE</h1>

        <div>
          <h1 className="text-4xl">Sign Up</h1>
          <p>_</p>
        </div>

        <div className="flex flex-col col-1 row-1 text-white z-10 m-1">
          <input
            className="bg-linear-to-b from-white/5 to-black/10 border-2 border-white/10
             p-2 rounded-xl m-2"
            type="text"
            id="username-input"
            value={username} // The input's value is controlled by the state
            onChange={handleUsernameChange} // The state updates when the user types
            placeholder="Username"
          />

          <input
            className="bg-linear-to-b from-white/5 to-black/10 border-2 border-white/10 
            p-2 rounded-xl m-2 "
            type="text"
            id="email-input"
            value={emailvalue} // The input's value is controlled by the state
            onChange={handleEmailChange} // The state updates when the user types
            placeholder="Email"
          />
          <div className="relative">
            <input
              className="bg-linear-to-b from-white/5 to-black/10 border-2 border-white/10
               p-2 rounded-xl m-2 pr-10"
              type={viewType}
              id="password-input"
              value={password} // The input's value is controlled by the state
              onChange={handlePasswordChange} // The state updates when the user types
              placeholder="Password"
            />
            {isViewable ? (
              <button
                onClick={toggleViewable}
                className="transition-all duration-300 ease-in-out hover:scale-110 active:scale-95 absolute right-5 top-1/2 -translate-y-1/2"
              >
                <FaEye />
              </button>
            ) : (
              <button
                onClick={toggleViewable}
                className="transition-all duration-300 ease-in-out hover:scale-110 active:scale-95 absolute right-5 top-1/2 -translate-y-1/2 "
              >
                <FaEyeSlash />
              </button>
            )}
          </div>

          <input
            className="bg-linear-to-b from-white/5 to-black/10 border-2 border-white/10 p-2 rounded-xl m-2"
            type={viewType}
            id="password-confirm-input"
            value={passconfirmvalue} // The input's value is controlled by the state
            onChange={handlePasswordConfirmChange} // The state updates when the user types
            placeholder="Confirm Password"
          />
        </div>

        <div className="grid gap-2 py-3">
          <button className="rounded transition-all duration-300 ease-in-out hover:scale-105 bg-white py-2 px-6 font-bold text-black active:scale-95"
          onClick={handleSignup}>
            Sign Up
          </button>
        </div>

        <div className="flex flex-col gap-3 py-2">
          <button className="gap-3 flex items-center justify-center rounded transition-all duration-300 ease-in-out hover:scale-105 bg-white py-2 px-6 font-bold w-full text-black active:scale-95">
            <img src={googlelogo} alt="Google Logo" style={{ width: 20 }} />
            Google
          </button>
          <button className="gap-3 flex items-center justify-center rounded transition-all duration-300 ease-in-out hover:scale-105 bg-white py-2 px-6 font-bold w-full text-black active:scale-95">
            <img src={applelogo} alt="Apple Logo" style={{ width: 20 }} />
            Apple
          </button>
        </div>
      </div>
    </div>
  );
}
