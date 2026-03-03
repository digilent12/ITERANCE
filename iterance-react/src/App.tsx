// App.tsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SettingsPage from "./pages/settings";
import LoginPage from "./pages/login";
import HomePage from "./pages/home";
import NavBar from "./components/Navbar";
import QuestPage from "./pages/quest";
import SignupPage from "./pages/signup";
// import { supabase } from "./supabase-client";
import { AuthProvider } from "./services/authContext";
import { useAuth } from "./services/authContext";

import ProtectedRoute from "./services/protectedRoute";
function AppContent() {
  const { profile, loading } = useAuth();

  // This is the "Bouncer" that stops the 1-second flicker
  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-black text-white">
        {/* You can put a logo or a spinner here */}
        <p className="animate-pulse">Synchronizing...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      <NavBar />
      <Routes>
        <Route
          path="/"
          element={profile?.admin_access ? <HomePage /> : <LoginPage />}
        />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/quest" element={<QuestPage />} />
        </Route>
      </Routes>
    </div>
  );
}
// Your main App component just sets up the Provider
function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
