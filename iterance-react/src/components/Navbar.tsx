import { Link } from "react-router-dom";

export default function NavBar() {
  return (
    <>
      <nav className="fixed top-0 left-0 w-full h-16 bg-black/40 backdrop-blur-md flex items-center justify-between px-10 z-[100]">
        <div className="font-cinzel text-xl text-white">ITERANCE</div>
        {/* Your logo and links here */}
        <div className="flex gap-8">
          <Link to="./login">
            <button>Login</button>
          </Link>
          <Link to="./SettingsPage">
            <button>Settings</button>
          </Link>
          <Link to="./home">
            <button>Home</button>
          </Link>
          <Link to="./quest">
            <button>Quest</button>
          </Link>
        </div>
      </nav>
    </>
  );
}
