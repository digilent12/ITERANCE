import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../services/authContext";

const ProtectedRoute = () => {
  const { profile, loading } = useAuth(); // Call the hook inside the component
  const location = useLocation();

  // 1. Handle Loading State
  // If your auth context fetches the profile asynchronously,
  // you need to wait before redirecting.
  if (loading) {
    return <div>Loading...</div>;
  }

  // 2. Check Authorization
  const isAuth = profile?.beta_access; // Note: fixed 'acess' typo to 'access'

  // 3. Render logic
  // If not auth, we pass 'location' to state so we can redirect back after login
  return isAuth ? (
    <Outlet />
  ) : (
    <Navigate to="/beta" state={{ from: location }} replace />
  );
};

export default ProtectedRoute;
