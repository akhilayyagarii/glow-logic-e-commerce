// src/pages/Home.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";

// Replace these URLs with your own category icons/images
const categoriesData = [
  { name: "groceries", img: "/images/icons/groceries.png" },
  { name: "beauty", img: "/images/icons/beauty.png" },
  { name: "homeneeds", img: "/images/icons/homeneeds.png" },
  { name: "electronics", img: "/images/icons/electronics.png" },
  { name: "jewellary", img: "/images/icons/jewellary.png" },
];

const Home = () => {
  const [search, setSearch] = useState("");
  const [heroImages, setHeroImages] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  // Fetch hero images from backend
  useEffect(() => {
    const fetchHeroImages = async () => {
      try {
        const res = await axios.get("http://localhost:5000/hero-images");
        setHeroImages(res.data);
      } catch (err) {
        console.error("Error fetching hero images:", err);
      }
    };
    fetchHeroImages();
  }, []);

  // Hero slider automatic slide
  useEffect(() => {
    if (!heroImages.length) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 4000); // 4 seconds per slide
    return () => clearInterval(interval);
  }, [heroImages]);

  // Search handler
  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/products?q=${search}`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-6">
        {/* Hero Slider */}
        <section className="relative w-full h-64 sm:h-96 mb-8 overflow-hidden rounded-lg">
          {heroImages.length > 0 ? (
            heroImages.map((img, index) => (
              <img
                key={img._id}
                src={img.imageUrl}
                alt={img.caption || `Slide ${index + 1}`}
                className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
                style={{ opacity: index === currentSlide ? 1 : 0 }}
              />
            ))
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <p className="text-gray-500">No Hero Images</p>
            </div>
          )}
        </section>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="my-6 flex justify-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="px-4 py-2 border rounded-l w-2/3 sm:w-1/2"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-r hover:bg-indigo-700"
          >
            Search
          </button>
        </form>

        {/* Categories */}
        <section className="categories-section my-8">
          <h2 className="text-2xl font-bold mb-4 text-center">
            Shop by Category
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 justify-items-center">
            {categoriesData.map((cat) => (
              <div
                key={cat.name}
                onClick={() => navigate(`/category/${cat.name}`)}
                className="cursor-pointer flex flex-col items-center bg-gray-100 p-4 rounded-full hover:shadow-lg transition"
              >
                <img
                  src={cat.img}
                  alt={cat.name}
                  className="w-16 h-16 object-contain mb-2"
                />
                <p className="capitalize font-medium">{cat.name}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;
