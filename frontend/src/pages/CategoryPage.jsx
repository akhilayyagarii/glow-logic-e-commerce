// src/pages/CategoryPage.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const CategoryPage = () => {
  const { categoryName } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/products?category=${categoryName}`
        );
        setProducts(res.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching category products:", err);
        setLoading(false);
      }
    };

    fetchCategoryProducts();
  }, [categoryName]);

  const handleProductClick = (id) => {
    navigate(`/product/${id}`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold mb-6 capitalize">
          {categoryName} Products
        </h1>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {products.map((product) => (
              <div
                key={product._id}
                onClick={() => handleProductClick(product._id)}
                className="cursor-pointer border rounded-lg p-3 hover:shadow-lg transition transform hover:scale-105 flex flex-col justify-between"
                style={{ height: "300px" }} // Fixed card height
              >
                <div className="flex-1 flex flex-col justify-center">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-36 object-cover mb-2 rounded"
                  />
                  <h2 className="text-sm font-semibold truncate">
                    {product.name}
                  </h2>
                </div>
                <p className="text-sm text-gray-600 mt-2">${product.price}</p>
              </div>
            ))}
          </div>
        ) : (
          <p>No products found in this category.</p>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default CategoryPage;
