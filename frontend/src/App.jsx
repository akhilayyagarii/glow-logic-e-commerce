import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAuth, AuthProvider } from "./context/AuthContext";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/home";
import CategoryPage from "./pages/CategoryPage"; // ✅ import this
import Cart from "./pages/Cart";
import ProductDetails from "./pages/ProductDetails"; // ✅ add this
import OrderSummary from "./pages/OrderSummary";
import AdminDashboard from "./pages/AdminDashboard";
import ErrorBoundary from "./components/ErrorBoundary";

// ProtectedRoute component
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== "admin")
    return <Navigate to="/home" replace />;

  return children;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/signup" element={<Signup />} />

    <Route
      path="/home"
      element={
        <ProtectedRoute>
          <Home />
        </ProtectedRoute>
      }
    />
    <Route
      path="/category/:categoryName"
      element={
        <ProtectedRoute>
          <CategoryPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/cart"
      element={
        <ProtectedRoute>
          <Cart />
        </ProtectedRoute>
      }
    />
    <Route
      path="/order-summary"
      element={
        <ProtectedRoute>
          <OrderSummary />
        </ProtectedRoute>
      }
    />
    <Route
      path="/product/:productId"
      element={
        <ProtectedRoute>
          <ProductDetails />
        </ProtectedRoute>
      }
    />

    <Route
      path="/admin-dashboard"
      element={
        <ProtectedRoute adminOnly>
          <AdminDashboard />
        </ProtectedRoute>
      }
    />

    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>
);

const App = () => (
  <ErrorBoundary>
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  </ErrorBoundary>
);

export default App;
