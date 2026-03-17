import React, { useEffect, useState } from "react";
import axios from "axios";

const HeroSlider = () => {
  const [images, setImages] = useState([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const res = await axios.get("http://localhost:5000/hero-images");
        setImages(res.data);
      } catch (err) {
        console.error("Error fetching hero images:", err);
      }
    };
    fetchImages();
  }, []);

  // Auto-slide every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [images]);

  if (!images.length) return null;

  return (
    <div className="relative w-full h-64 sm:h-96 overflow-hidden rounded-lg shadow-lg">
      {images.map((img, idx) => (
        <div
          key={img._id}
          className={`absolute top-0 left-0 w-full h-full transition-opacity duration-1000 ${
            idx === current ? "opacity-100 z-10" : "opacity-0 z-0"
          }`}
          style={{
            backgroundImage: `url(${img.imageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {img.caption && (
            <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-4 py-2 rounded">
              {img.caption}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default HeroSlider;
