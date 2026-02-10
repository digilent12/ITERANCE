import { useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import applelogo from "../images/apple-logo.svg";
import googlelogo from "../images/google-logo.svg";
import { FaEyeSlash } from "react-icons/fa";
import { FaEye } from "react-icons/fa";
import { authService } from "../services/auth";



export default function LoginPage() {
  const [passvalue, setPassValue] = useState("");
  const [uservalue, setUserValue] = useState("");
  const [viewType, changeViewType] = useState("password");
  const [isViewable, updateViewable] = useState(false);
  const navigate = useNavigate();

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;





  
  const handleSignIn = async (e) => {
    e.preventDefault(); // Prevents page reload

    // 1. Validation check
    if (!uservalue.trim() || !passvalue.trim()) {
      alert("You gotta enter an email and password first!");

      return;
    }

    const isValidEmail = emailPattern.test(uservalue);

    

    console.log("Validation passed! Ready to talk to Supabase.");
    console.log(uservalue);

     
     const { data, error } = await authService.signIn(uservalue, passvalue);
     
     if (error) {
       alert(error.message);
     } else {
        navigate("/quest");
     }

   };
  

  const handleUsernameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUserValue(event.target.value);
  };
  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPassValue(event.target.value);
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
      <div className="bg-zinc-800/40 p-10 flex flex-col rounded-2xl border-2 border-white/15 ring-2 ring-white/10 text-white max-w-[400x] h-auto overflow-y-auto px-6 mx-4">
        <div>
          <h1 className="text-4xl">Sign in with email</h1>
          <p>Track your daily motivational goals</p>
        </div>

        <div className="flex flex-col col-1 row-1 text-white z-10 m-1">
          <div className="relative w-fit mx-auto">
            <input
              className="bg-linear-to-b from-white/5 to-black/10 border-2 border-white/10
                        p-2 rounded-xl m-2 pr-10 max-width"
              type="text"
              id="username-input"
              value={uservalue} // The input's value is controlled by the state
              onChange={handleUsernameChange} // The state updates when the user types
              placeholder="Email"
            />
          </div>

          <div className="relative w-fit mx-auto">
            <input
              className="bg-linear-to-b from-white/5 to-black/10 border-2 border-white/10
                        p-2 rounded-xl m-2 pr-10 max-width"
              type={viewType}
              id="password-input"
              value={passvalue} // The input's value is controlled by the state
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
        </div>

        <div className="grid gap-2">
          <button className="text-xs rounded transition-all duration-300 ease-in-out hover:scale-105 w-max justify-self-end ">
            Forgot password?
          </button>
          <button
            onClick={handleSignIn}
            className="rounded transition-all duration-300 ease-in-out hover:scale-110 bg-white py-2 px-6 font-bold text-black active:scale-95"
          >
            Sign In
          </button>

          <p className="text-center">
            Don't have an account?{" "}
            <Link to="/signup">
              <button className=" rounded transition-all duration-300 ease-in-out hover:scale-110 w-max text-red-300">
                Sign Up
              </button>
            </Link>
          </p>
        </div>

        <div className="flex flex-col gap-3 py-2">
          <button className="gap-3 flex items-center justify-center rounded transition-all duration-300 ease-in-out hover:scale-110 bg-white py-2 px-6 font-bold w-full text-black active:scale-95">
            <img src={googlelogo} alt="Google Logo" style={{ width: 20 }} />
            Google
          </button>
          <button className="gap-3 flex items-center justify-center rounded transition-all duration-300 ease-in-out hover:scale-110 bg-white py-2 px-6 font-bold w-full text-black active:scale-95">
            <img src={applelogo} alt="Apple Logo" style={{ width: 20 }} />
            Apple
          </button>
        </div>
      </div>
    </div>
  );
}
