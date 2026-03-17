// src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaBox, FaClipboardList, FaImage } from "react-icons/fa";

const categories = [
  "groceries",
  "beauty",
  "homeneeds",
  "electronics",
  "jewellary",
];
const orderStatuses = ["Pending", "Processing", "Shipped", "Delivered"];
const statusColors = {
  Pending: "bg-yellow-100 text-yellow-800",
  Processing: "bg-blue-100 text-blue-800",
  Shipped: "bg-orange-100 text-orange-800",
  Delivered: "bg-green-100 text-green-800",
};

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [heroImages, setHeroImages] = useState([]);
  const [discounts, setDiscounts] = useState({});
  const [activeTab, setActiveTab] = useState("products");

  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    category: categories[0],
    image1: "",
    image2: "",
    description: "",
  });
  const [newHero, setNewHero] = useState({ imageUrl: "", caption: "" });
  const token = localStorage.getItem("token");

  // Fetch all data
  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/products", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchHeroImages = async () => {
    try {
      const res = await axios.get("http://localhost:5000/hero-images");
      setHeroImages(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();
    fetchHeroImages();
    const interval = setInterval(fetchOrders, 5000); // auto-refresh orders every 5 sec
    return () => clearInterval(interval);
  }, []);

  // Product handlers
  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/products", newProduct, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNewProduct({
        name: "",
        price: "",
        category: categories[0],
        image1: "",
        image2: "",
        description: "",
      });
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.error || "Error adding product");
    }
  };

  const handleRemoveProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to remove this product?"))
      return;
    try {
      await axios.delete(`http://localhost:5000/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchProducts();
    } catch (err) {
      alert("Error removing product");
    }
  };

  const handleDiscountChange = (id, value) =>
    setDiscounts((prev) => ({ ...prev, [id]: value }));

  const applyDiscount = async (product) => {
    try {
      const discountedPrice =
        product.price - (product.price * (discounts[product._id] || 0)) / 100;
      await axios.put(
        `http://localhost:5000/products/${product._id}`,
        { price: discountedPrice },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchProducts();
    } catch (err) {
      alert("Error applying discount");
    }
  };

  // Hero handlers
  const handleAddHero = async () => {
    if (!newHero.imageUrl) return alert("Image URL required");
    try {
      await axios.post("http://localhost:5000/hero-images", newHero, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNewHero({ imageUrl: "", caption: "" });
      fetchHeroImages();
    } catch (err) {
      alert("Error adding hero image");
    }
  };

  const handleDeleteHero = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/hero-images/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchHeroImages();
    } catch (err) {
      alert("Error deleting hero image");
    }
  };

  // Order handler
  const handleStatusChange = async (orderId, status) => {
    try {
      await axios.put(
        `http://localhost:5000/admin/orders/${orderId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchOrders();
    } catch (err) {
      alert("Error updating order status");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  // Group orders by status
  const ordersByStatus = orderStatuses.reduce(
    (acc, status) => ({
      ...acc,
      [status]: orders.filter((o) => o.status === status),
    }),
    {}
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-md p-6 flex flex-col">
        <h2 className="text-2xl font-bold mb-8">Admin</h2>
        <button
          onClick={() => setActiveTab("products")}
          className={`flex items-center gap-2 mb-4 px-3 py-2 rounded ${
            activeTab === "products"
              ? "bg-indigo-600 text-white"
              : "hover:bg-gray-200"
          } transition`}
        >
          <FaBox /> Products
        </button>
        <button
          onClick={() => setActiveTab("orders")}
          className={`flex items-center gap-2 mb-4 px-3 py-2 rounded ${
            activeTab === "orders"
              ? "bg-indigo-600 text-white"
              : "hover:bg-gray-200"
          } transition`}
        >
          <FaClipboardList /> Orders
        </button>
        <button
          onClick={() => setActiveTab("hero")}
          className={`flex items-center gap-2 mb-4 px-3 py-2 rounded ${
            activeTab === "hero"
              ? "bg-indigo-600 text-white"
              : "hover:bg-gray-200"
          } transition`}
        >
          <FaImage /> Hero Images
        </button>
        <button
          onClick={handleLogout}
          className="mt-auto bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
        >
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        {/* Products Tab */}
        {activeTab === "products" && (
          <section>
            <h2 className="text-2xl font-bold mb-4">Products</h2>
            <form
              className="bg-white p-4 rounded shadow mb-6 flex flex-wrap gap-3 items-end"
              onSubmit={handleAddProduct}
            >
              <input
                type="text"
                placeholder="Name"
                className="border px-3 py-2 rounded flex-1"
                value={newProduct.name}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, name: e.target.value })
                }
                required
              />
              <input
                type="number"
                placeholder="Price"
                className="border px-3 py-2 rounded"
                value={newProduct.price}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, price: e.target.value })
                }
                required
              />
              <select
                className="border px-3 py-2 rounded"
                value={newProduct.category}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, category: e.target.value })
                }
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Image 1 URL"
                className="border px-3 py-2 rounded"
                value={newProduct.image1}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, image1: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Image 2 URL"
                className="border px-3 py-2 rounded"
                value={newProduct.image2}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, image2: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Description"
                className="border px-3 py-2 rounded flex-1"
                value={newProduct.description}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, description: e.target.value })
                }
              />
              <button className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition">
                Add
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p) => (
                <div
                  key={p._id}
                  className="bg-white p-4 rounded shadow hover:shadow-lg transition flex flex-col justify-between"
                >
                  <h3 className="text-lg font-semibold">{p.name}</h3>
                  <p className="text-gray-600">
                    ₹{p.price} - {p.category}
                  </p>
                  <p className="text-gray-500 text-sm">{p.description}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <input
                      type="number"
                      placeholder="%"
                      className="border px-2 py-1 w-16 rounded"
                      value={discounts[p._id] || ""}
                      onChange={(e) =>
                        handleDiscountChange(p._id, e.target.value)
                      }
                    />
                    <button
                      className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition"
                      onClick={() => applyDiscount(p)}
                    >
                      Discount
                    </button>
                    <button
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition"
                      onClick={() => handleRemoveProduct(p._id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <section>
            <h2 className="text-2xl font-bold mb-4">Orders</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {orderStatuses.map((status) => (
                <div key={status} className="bg-white p-4 rounded shadow">
                  <h3 className="text-xl font-semibold mb-3">{status}</h3>
                  <div className="space-y-3">
                    {ordersByStatus[status]?.map((o) => (
                      <div
                        key={o._id}
                        className="p-3 border rounded flex flex-col md:flex-row justify-between items-start md:items-center gap-3 hover:shadow-sm transition"
                      >
                        <div>
                          <p className="font-semibold">Order ID: {o._id}</p>
                          <p className="text-gray-600">
                            User: {o.userId.name} ({o.userId.email})
                          </p>
                        </div>
                        <select
                          value={o.status}
                          onChange={(e) =>
                            handleStatusChange(o._id, e.target.value)
                          }
                          className={`px-3 py-1 rounded border ${
                            statusColors[o.status] || "border-gray-300"
                          }`}
                        >
                          {orderStatuses.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Hero Images Tab */}
        {activeTab === "hero" && (
          <section>
            <h2 className="text-2xl font-bold mb-4">Hero Images</h2>
            <div className="flex gap-3 mb-4">
              <input
                type="text"
                placeholder="Image URL"
                className="border px-3 py-2 rounded flex-1"
                value={newHero.imageUrl}
                onChange={(e) =>
                  setNewHero({ ...newHero, imageUrl: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Caption (optional)"
                className="border px-3 py-2 rounded flex-1"
                value={newHero.caption}
                onChange={(e) =>
                  setNewHero({ ...newHero, caption: e.target.value })
                }
              />
              <button
                onClick={handleAddHero}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
              >
                Add
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {heroImages.map((img) => (
                <div
                  key={img._id}
                  className="relative rounded overflow-hidden shadow hover:shadow-lg transition"
                >
                  <img
                    src={img.imageUrl}
                    alt=""
                    className="w-full h-40 object-cover"
                  />
                  {img.caption && (
                    <div className="absolute bottom-2 left-2 bg-black bg-opacity-60 text-white px-2 py-1 rounded">
                      {img.caption}
                    </div>
                  )}
                  <button
                    onClick={() => handleDeleteHero(img._id)}
                    className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700 transition"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
