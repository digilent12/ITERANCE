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
import ProtectedRoute from "./services/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          {/* Navbar stays at the top */}
          <NavBar />
          <Routes>
            {/* Use the session to decide what shows on the root path "/" */}
            <Route path="/" element={<LoginPage />} />

            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/home" element={<HomePage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/quest" element={<QuestPage />} />
            </Route>
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}
export default App;
