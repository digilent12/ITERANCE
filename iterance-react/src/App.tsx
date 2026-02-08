// App.tsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SettingsPage from "./pages/SettingsPage";
import LoginPage from "./pages/login";
import HomePage from "./pages/home";
import NavBar from "./components/Navbar";
import QuestPage from "./pages/quest";
import SignupPage from "./pages/signup";

function App() {
  return (
    <Router>
      <div className="app-container">
        {/* Navbar stays at the top of every page */}
        <NavBar />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/" element={<HomePage />} />
          <Route path="/quest" element={<QuestPage />} />
          {/* Add more routes here as you build */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
