// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true); // ✅ loading for initial check
  const navigate = useNavigate();

  // Load user & token from localStorage on app start
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const storedToken = localStorage.getItem("token");

    if (storedUser && storedToken) {
      setUser(storedUser);
      setToken(storedToken);
      API.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
    }

    setLoading(false); // done checking
  }, []);

  // Signup function
  const signup = async (
    username,
    email,
    password,
    role = "user",
    adminId = ""
  ) => {
    try {
      const res = await API.post("/auth/signup", {
        name: username,
        email,
        password,
        role,
        adminId,
      });

      const newToken = res.data.token;
      const newUser = res.data.user;

      setUser(newUser);
      setToken(newToken);

      localStorage.setItem("user", JSON.stringify(newUser));
      localStorage.setItem("token", newToken);
      API.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;

      navigate(newUser.role === "admin" ? "/admin-dashboard" : "/home");
      return newUser;
    } catch (err) {
      console.error("Signup error:", err.response?.data || err.message);
      throw err.response?.data || err;
    }
  };

  // Login function
  const login = async (email, password, role = "user", adminId = "") => {
    try {
      const payload = { email, password, role };
      if (role === "admin") payload.adminId = adminId;

      const res = await API.post("/auth/login", payload);
      const newToken = res.data.token;
      if (!newToken) throw new Error("Login failed: token missing");

      const loggedInUser = res.data.user;

      setUser(loggedInUser);
      setToken(newToken);

      localStorage.setItem("user", JSON.stringify(loggedInUser));
      localStorage.setItem("token", newToken);
      API.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;

      navigate(loggedInUser.role === "admin" ? "/admin-dashboard" : "/home");
      return loggedInUser;
    } catch (err) {
      console.error("Login error:", err.response?.data || err.message);
      throw err.response?.data?.error || err.message || "Login failed";
    }
  };

  // Logout function
  const logout = () => {
    setUser(null);
    setToken("");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    delete API.defaults.headers.common["Authorization"];
    navigate("/login");
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, signup, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook to use auth context
export const useAuth = () => useContext(AuthContext);
