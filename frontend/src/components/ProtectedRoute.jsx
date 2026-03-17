// inside App.jsx or a separate ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading) return <p className="text-center mt-10">Loading...</p>; // wait for auth check

  if (!user) return <Navigate to="/login" replace />;

  if (adminOnly && user.role !== "admin")
    return <Navigate to="/home" replace />;

  return children;
};

export default ProtectedRoute;
