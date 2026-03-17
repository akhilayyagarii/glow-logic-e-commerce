import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  FaShoppingCart,
  FaBoxOpen,
  FaUser,
  FaSignOutAlt,
  FaSignInAlt,
  FaUserPlus,
} from "react-icons/fa";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login"); // ensures proper redirection
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center py-3 px-6">
        {/* Logo */}
        <Link to="/home" className="text-2xl font-bold text-indigo-600">
          🛍️ E-Shop
        </Link>

        {/* Links */}
        <div className="flex items-center space-x-6">
          <NavLink
            to="/home"
            className={({ isActive }) =>
              `font-medium transition ${
                isActive
                  ? "text-indigo-600"
                  : "text-gray-700 hover:text-indigo-600"
              }`
            }
          >
            Home
          </NavLink>

          {/* User links */}
          {user && user.role === "user" && (
            <>
              <NavLink
                to="/cart"
                className="flex items-center gap-1 text-gray-700 hover:text-indigo-600 transition"
              >
                <FaShoppingCart /> Cart
              </NavLink>
              <NavLink
                to="/order-summary"
                className="flex items-center gap-1 text-gray-700 hover:text-indigo-600 transition"
              >
                <FaBoxOpen /> Orders
              </NavLink>
            </>
          )}

          {/* Admin links */}
          {user && user.role === "admin" && (
            <NavLink
              to="/admin-dashboard"
              className="flex items-center gap-1 text-gray-700 hover:text-indigo-600 transition"
            >
              <FaUser /> Admin Dashboard
            </NavLink>
          )}

          {/* Auth links */}
          {!user ? (
            <>
              <Link
                to="/login"
                className="flex items-center gap-1 text-gray-700 hover:text-indigo-600 transition"
              >
                <FaSignInAlt /> Login
              </Link>
              <Link
                to="/signup"
                className="flex items-center gap-1 text-gray-700 hover:text-indigo-600 transition"
              >
                <FaUserPlus /> Signup
              </Link>
            </>
          ) : (
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-red-600 hover:text-red-800 transition"
            >
              <FaSignOutAlt /> Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
