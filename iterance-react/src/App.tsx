// App.tsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SettingsPage from "./pages/settings";
import LoginPage from "./pages/login";
import HomePage from "./pages/home";
import NavBar from "./components/Navbar";
import QuestPage from "./pages/quest";
import SignupPage from "./pages/signup";
import { supabase } from "./supabase-client";

import { useEffect, useState } from 'react';


function App() {

  const [session, setSession] = useState<any>(null)

  const fetchSession = async () => {
    const currentSession = await supabase.auth.getSession()
    console.log(currentSession)
    setSession(currentSession.data);
  }

  useEffect(() => {
    fetchSession()

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => {
      authListener.subscription.unsubscribe();
    }
  }, []);


return (
    <Router>
      <div className="app-container">
        {/* Navbar stays at the top */}
        <NavBar />

        <Routes>
          {/* Use the session to decide what shows on the root path "/" */}
          <Route 
            path="/" 
            element={<HomePage />} 
          />
          
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/quest" element={<QuestPage />} />
        </Routes>
      </div>
    </Router>
  );
}
export default App;
