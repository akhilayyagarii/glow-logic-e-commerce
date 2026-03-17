import React, { useEffect, useState } from "react";
import { FaPlus, FaMinus } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getCart, addToCart, removeFromCart, placeOrder } from "../utils/api";

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [shippingAddress, setShippingAddress] = useState("");

  const fetchCart = async () => {
    try {
      const res = await getCart();
      setCartItems(res.data.items || []);
    } catch (err) {
      console.error("Error fetching cart:", err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 1) return; // prevent zero or negative
    try {
      await addToCart(productId, newQuantity); // backend handles update
      fetchCart();
    } catch (err) {
      console.error(
        "Error updating quantity:",
        err.response?.data || err.message
      );
    }
  };

  const handlePlaceOrder = async () => {
    if (!shippingAddress) return alert("Enter shipping address");
    setLoading(true);
    try {
      await placeOrder(shippingAddress);
      alert("Order placed successfully!");
      setCartItems([]);
      setShippingAddress("");
    } catch (err) {
      console.error("Error placing order:", err.response?.data || err.message);
      alert("Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />

      <main className="flex-grow max-w-6xl mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">Your Cart</h2>

        {cartItems.length === 0 ? (
          <p className="text-gray-500 text-lg">Your cart is empty</p>
        ) : (
          <div className="overflow-x-auto shadow-md rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-gray-700">Product</th>
                  <th className="px-4 py-3 text-gray-700">Price</th>
                  <th className="px-4 py-3 text-gray-700">Quantity</th>
                  <th className="px-4 py-3 text-gray-700">Total</th>
                </tr>
              </thead>
              <tbody>
                {cartItems.map((item, idx) => (
                  <tr
                    key={item.productId}
                    className={`${
                      idx % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 transition`}
                  >
                    <td className="px-4 py-3 flex items-center gap-3">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-md border"
                        />
                      )}
                      <span>{item.name}</span>
                    </td>
                    <td className="px-4 py-3">₹{item.price}</td>
                    <td className="px-4 py-3 flex items-center gap-2">
                      <button
                        onClick={() =>
                          handleQuantityChange(
                            item.productId,
                            item.quantity - 1
                          )
                        }
                        className="p-1 bg-gray-200 hover:bg-gray-300 rounded"
                      >
                        <FaMinus size={12} />
                      </button>
                      <span className="w-10 text-center">{item.quantity}</span>
                      <button
                        onClick={() =>
                          handleQuantityChange(
                            item.productId,
                            item.quantity + 1
                          )
                        }
                        className="p-1 bg-gray-200 hover:bg-gray-300 rounded"
                      >
                        <FaPlus size={12} />
                      </button>
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      ₹{item.price * item.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h3 className="text-xl font-bold text-gray-800">
            Total: ₹{totalAmount}
          </h3>

          <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
            <input
              type="text"
              placeholder="Shipping Address"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              className="px-3 py-2 border rounded-md w-full md:w-80 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handlePlaceOrder}
              disabled={loading || cartItems.length === 0}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-semibold disabled:opacity-50 transition"
            >
              {loading ? "Placing Order..." : "Place Order"}
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Cart;
