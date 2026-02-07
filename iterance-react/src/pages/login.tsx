import { useState } from "react";

export default function LoginPage() {


    const [passvalue, setPassValue] = useState(''); 
    const [uservalue, setUserValue] = useState(''); 

    const handleUsernameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUserValue(event.target.value);
    };
    const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPassValue(event.target.value);
    };
    return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80">
      <div className="bg-zinc-800/40 p-80 rounded-2xl border-2 border-white text-white w-[40%] h-[50%]">
        <div>
          <h1 className="text-4xl w-full max-w-md">Sign in with email</h1>
          <p>Track your daily motivational goals</p>
        </div>

        <div className="grid col-1 row-1 text-white font-bold z-10">

          <input className="bg-zinc-800/40 border-2 border-red-400 p-2 rounded-full m-2 "
          type="text"
          id="username-input"
          value={uservalue} // The input's value is controlled by the state
          onChange={handleUsernameChange} // The state updates when the user types
          placeholder="username"
          />

          <input className="bg-zinc-800/40 border-2 border-red-400 p-2 rounded-full m-2"
          type="text"
          id="password-input"
          value={passvalue} // The input's value is controlled by the state
          onChange={handlePasswordChange} // The state updates when the user types
          placeholder="pasword"
          />
      
        </div>

        
        <div className="grid"> 

          <button className="text-xs rounded transition-all duration-300 ease-in-out hover:scale-105 w-max ">
            Forgot password?
          </button>
          <button className="rounded transition-all duration-300 ease-in-out hover:scale-110 bg-teal-100/50 p-5 m-2">
          Create Account
        </button>
        <button className=" rounded transition-all duration-300 ease-in-out hover:scale-110 bg-teal-100/50 p-1 m-2">
           Login
        </button>
        </div>

        
        
      </div>
    </div>
  );
}


