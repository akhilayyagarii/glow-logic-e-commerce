import axios from "axios";

// Base URL for your backend
const API = axios.create({
  baseURL: "http://localhost:5000", // change if your backend runs on a different port
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token if user is logged in
API.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* --------------------
   AUTH APIs
   -------------------- */
export const signup = (name, email, password, role = "user", adminId = "") => {
  return API.post("/auth/signup", { name, email, password, role, adminId });
};

export const login = (email, password, role = "user", adminId = "") => {
  return API.post("/auth/login", { email, password, role, adminId });
};

/* --------------------
   PRODUCT APIs
   -------------------- */
export const getProducts = (query = "") => API.get(`/products${query}`);
export const getProductById = (id) => API.get(`/products/${id}`);
export const addProduct = (productData) => API.post("/products", productData); // admin only
export const updateProduct = (id, updatedData) =>
  API.put(`/products/${id}`, updatedData); // admin only
export const deleteProduct = (id) => API.delete(`/products/${id}`); // admin only

/* --------------------
   REVIEW APIs
   -------------------- */
export const addReview = (productId, rating, comment = "") =>
  API.post(`/products/${productId}/reviews`, { rating, comment });
export const getReviews = (productId) =>
  API.get(`/products/${productId}/reviews`);

/* --------------------
   CART APIs
   -------------------- */
// Get cart
/* --------------------
   CART APIs
   -------------------- */
// Get cart items
export const getCart = () => API.get("/carteditem"); // updated

// Add/update item in cart
export const addToCart = (productId, quantity = 1) =>
  API.post("/cart", { productId, quantity });

// Remove item from cart (make sure backend route exists)
export const removeFromCart = (productId) => API.delete(`/cart/${productId}`);


/* --------------------
   ORDER APIs
   -------------------- */
// Place order from cart
export const placeOrder = (shippingAddress = "") =>
  API.post("/orders", { shippingAddress });

// Get logged-in user's orders
export const getOrders = () => API.get("/orders");

// Admin: get all orders
export const getAllOrders = () => API.get("/admin/orders");

// Admin: update order status
export const updateOrderStatus = (orderId, status) =>
  API.patch(`/admin/orders/${orderId}`, { status });

export default API;
