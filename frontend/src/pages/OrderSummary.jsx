// src/pages/Orders.jsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../utils/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    if (!user) return;
    try {
      const res = await API.get("/orders");
      setOrders(res.data);
    } catch (err) {
      console.error(
        "Error fetching orders:",
        err.response?.data || err.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  if (!user)
    return <p className="text-center mt-10">Please login to see your orders</p>;
  if (loading) return <p className="text-center mt-10">Loading orders...</p>;
  if (orders.length === 0)
    return <p className="text-center mt-10">You have no orders yet.</p>;

  // Helper: status color
  const statusColor = (status) => {
    switch (status) {
      case "Delivered":
        return "text-green-600 border-green-600";
      case "Shipped":
        return "text-orange-500 border-orange-500";
      case "Cancelled":
        return "text-red-600 border-red-600";
      case "Pending":
      default:
        return "text-gray-600 border-gray-600";
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold mb-4">Your Orders</h1>

        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className={`border-2 rounded p-4 flex flex-col gap-2 bg-gray-50 ${statusColor(
                order.status
              )}`}
            >
              <p className="font-semibold">Order ID: {order._id}</p>
              <p>
                Status:{" "}
                <span className={statusColor(order.status)}>
                  {order.status}
                </span>
              </p>
              <p>Total Amount: ${order.totalAmount}</p>
              <p>Shipping Address: {order.shippingAddress}</p>
              <p>Ordered Products:</p>
              <ul className="list-disc list-inside ml-4">
                {order.products.map((p) => (
                  <li key={p.productId?._id || p._id}>
                    {p.productId ? p.productId.name : "Product removed"} x{" "}
                    {p.quantity} ($
                    {p.productId ? p.productId.price * p.quantity : "N/A"})
                  </li>
                ))}
              </ul>
              <p className="text-gray-500 text-sm">
                Placed on: {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Orders;
