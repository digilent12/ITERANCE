import { Link } from "react-router-dom";
import { authService } from "../services/auth";
import { useNavigate } from "react-router-dom";




export default function NavBar() {

  const navigate = useNavigate();

  const handleSignOut = async () => {
    const { error } = await authService.signOut();

    if (error) {
      console.error("Error signing out:", error.message);
    } else {
      // Clear local state if you use a Context, then redirect
      console.log("Signed out successfully");
      navigate("/login"); 
    }
  };
  return (
    <>
      <nav className="fixed top-0 left-0 w-full h-16 bg-black/40 backdrop-blur-md flex items-center justify-between px-10 z-[100]">
        <div className="font-cinzel text-xl text-white">ITERANCE</div>
        {/* Your logo and links here */}
        <div className="flex gap-8">
          <Link to="./login">
            <button>Login</button>
          </Link>
          <Link to="./settings">
            <button>Settings</button>
          </Link>
          <Link to="./">
            <button>Home</button>
          </Link>
          <Link to="./quest">
            <button>Quest</button>
          </Link>
          <button onClick={handleSignOut}>Signout</button>
        </div>
      </nav>
    </>
  );
}
