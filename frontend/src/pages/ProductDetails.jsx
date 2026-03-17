// src/pages/ProductDetails.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import API from "../utils/api"; // ✅ use your configured axios instance

const ProductDetails = () => {
  const { productId } = useParams();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState("");
  const [fade, setFade] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);

  // Review form
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });

  // Fetch product & reviews
  useEffect(() => {
    const fetchProductAndReviews = async () => {
      try {
        const productRes = await API.get(`/products/${productId}`);
        setProduct(productRes.data);
        setSelectedImage(productRes.data.images?.[0] || productRes.data.image);

        const reviewsRes = await API.get(`/products/${productId}/reviews`);
        setReviews(reviewsRes.data);

        setLoading(false);
      } catch (err) {
        console.error("Error fetching product or reviews:", err);
        setLoading(false);
      }
    };
    fetchProductAndReviews();
  }, [productId]);

  // Change main image
  const handleImageClick = (img) => {
    setFade(true);
    setTimeout(() => {
      setSelectedImage(img);
      setFade(false);
    }, 200);
  };

  // Add to cart
const handleAddToCart = async () => {
  if (!user) return alert("Please login to add to cart!");

  try {
    const res = await API.post("/cart", { productId, quantity: 1 });
    console.log('google',res.data);

    alert("Product successfully added to cart!");
    // ✅ Stay on the same page, no redirect
  } catch (err) {
    console.error("Add to cart error:", err.response?.data || err.message);
    alert(err.response?.data?.error || "Failed to add to cart");
  }
};


  // Submit review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) return alert("Please login to submit a review");
    try {
      const res = await API.post(`/products/${productId}/reviews`, newReview);
      setReviews([...reviews, res.data.review]);
      setNewReview({ rating: 5, comment: "" });
    } catch (err) {
      console.error("Review submit error:", err.response?.data || err.message);
      alert(err.response?.data?.error || "Failed to submit review");
    }
  };

  if (loading) return <p className="text-center mt-10">Loading product...</p>;
  if (!product) return <p className="text-center mt-10">Product not found.</p>;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Image gallery */}
          <div className="md:w-1/2 flex flex-col gap-4">
            <img
              src={selectedImage}
              alt={product.name}
              className={`w-full h-96 object-cover rounded transition-opacity duration-300 ${
                fade ? "opacity-0" : "opacity-100"
              }`}
            />
            <div className="flex gap-2 mt-2 overflow-x-auto scrollbar-hide">
              {product.images?.map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`${product.name}-${idx}`}
                  className={`w-20 h-20 object-cover rounded cursor-pointer border flex-shrink-0 ${
                    selectedImage === img
                      ? "border-blue-600"
                      : "border-gray-300"
                  }`}
                  onClick={() => handleImageClick(img)}
                />
              ))}
            </div>
          </div>

          {/* Product details */}
          <div className="md:w-1/2 flex flex-col gap-4">
            <h1 className="text-3xl font-bold">{product.name}</h1>
            <p className="text-xl text-gray-800">${product.price}</p>
            <p className="text-gray-700">{product.description}</p>

            <button
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
              onClick={handleAddToCart}
            >
              Add to Cart
            </button>

            {/* Reviews */}
            <div className="mt-6">
              <h2 className="text-xl font-semibold mb-2">Reviews</h2>

              {/* Review form */}
              {user && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="mb-4 flex flex-col gap-2"
                >
                  <label>
                    Rating:
                    <select
                      value={newReview.rating}
                      onChange={(e) =>
                        setNewReview({
                          ...newReview,
                          rating: Number(e.target.value),
                        })
                      }
                      className="ml-2 border rounded px-2 py-1"
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </label>
                  <textarea
                    placeholder="Write your review..."
                    value={newReview.comment}
                    onChange={(e) =>
                      setNewReview({ ...newReview, comment: e.target.value })
                    }
                    className="border rounded px-2 py-1"
                    required
                  />
                  <button
                    type="submit"
                    className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition"
                  >
                    Submit Review
                  </button>
                </form>
              )}

              {/* Reviews list */}
              {reviews.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {reviews.map((rev) => (
                    <div
                      key={rev._id}
                      className="border rounded p-2 bg-gray-50"
                    >
                      <p className="font-semibold">{rev.userId.name}</p>
                      <p>Rating: {rev.rating} / 5</p>
                      <p>{rev.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No reviews yet.</p>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetails;
