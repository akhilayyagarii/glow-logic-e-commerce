// src/components/ProductCard.jsx
import React from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const ProductCard = ({ product, onAddToCart, onEdit, onDelete }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCategoryClick = () => {
    if (product.category) {
      navigate(`/category/${encodeURIComponent(product.category)}`);
    }
  };

  return (
    <div className="border rounded-xl overflow-hidden shadow hover:shadow-lg transition relative">
      <img
        src={product.image || "/placeholder.png"}
        alt={product.name}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <h3 className="text-lg font-semibold">{product.name}</h3>

        {/* Category - clickable */}
        <p
          onClick={handleCategoryClick}
          className="text-gray-600 mt-1 cursor-pointer hover:underline"
        >
          {product.category || "Uncategorized"}
        </p>

        <p className="text-indigo-600 font-bold mt-2">${product.price}</p>

        {/* Tags */}
        <div className="flex gap-2 mt-2">
          {product.tags?.includes("top-offered") && (
            <span className="text-xs bg-green-200 text-green-800 px-2 py-0.5 rounded-full">
              Offer
            </span>
          )}
          {product.tags?.includes("top-selling") && (
            <span className="text-xs bg-yellow-200 text-yellow-800 px-2 py-0.5 rounded-full">
              Best Seller
            </span>
          )}
        </div>

        {/* Actions */}
        {user?.role === "user" && onAddToCart && (
          <button
            onClick={() => onAddToCart(product)}
            className="mt-3 w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            Add to Cart
          </button>
        )}

        {user?.role === "admin" && (
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => onEdit?.(product)}
              className="flex-1 bg-yellow-500 text-white py-2 rounded-lg hover:bg-yellow-600 transition"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete?.(product)}
              className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
