require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const Cart = require("./models/Cart");

const app = express();
app.use(express.json());

// CORS - set your frontend origin here or use env var
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    credentials: true,
  })
);

/* --------------------
   MONGODB CONNECT
   -------------------- */
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

/* --------------------
   MODELS
   -------------------- */

// USER
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    adminId: { type: String },
  },
  { timestamps: true }
);
const User = mongoose.model("User", userSchema);

// PRODUCT
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
    description: String,
    category: { type: String, required: true },
    images: [String],
    stock: { type: Number, default: 0 },
    discount: { type: Number, default: 0 }, // percent
  },
  { timestamps: true }
);
const Product = mongoose.model("Product", productSchema);

// HERO IMAGES
const heroImageSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, required: true },
    caption: String,
  },
  { timestamps: true }
);
const HeroImage = mongoose.model("HeroImage", heroImageSchema);


// ORDER
const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    products: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: { type: Number, required: true },
      },
    ],
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Pending", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },
    shippingAddress: String,
  },
  { timestamps: true }
);
const Order = mongoose.model("Order", orderSchema);

// REVIEW
const reviewSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: String,
  },
  { timestamps: true }
);
const Review = mongoose.model("Review", reviewSchema);

/* --------------------
   MIDDLEWARES
   -------------------- */

function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Invalid token format" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ Make sure id exists
    if (!decoded.id)
      return res.status(401).json({ error: "Token missing user ID" });

    req.user = decoded; // { id, email, role }
    next();
  } catch (err) {
    console.error("JWT error:", err);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

function adminMiddleware(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Not authenticated" });
  if (req.user.role !== "admin")
    return res.status(403).json({ error: "Admin access required" });
  next();
}

function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

/* --------------------
   AUTH ROUTES
   -------------------- */

app.post("/auth/signup", async (req, res) => {
  try {
    const { name, email, password, role, adminId } = req.body;
    if (!name || !email || !password)
      return res
        .status(400)
        .json({ error: "Name, email and password are required" });

    if (role === "admin") {
      if (!process.env.ADMIN_ID || adminId !== process.env.ADMIN_ID)
        return res.status(403).json({ error: "Invalid Admin ID" });
    }

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ error: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      email,
      password: hashed,
      role: role || "user",
      adminId: role === "admin" ? adminId : undefined,
    });
    await user.save();

    const token = signToken(user);
    res.json({
      message: "Signup successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Email and password required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: "Invalid credentials" });

    const token = signToken(user);
    res.json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* --------------------
   PRODUCT ROUTES
   -------------------- */

// Get products (all or by category/search)
app.get("/products", async (req, res) => {
  try {
    const { q, category } = req.query;
    const filter = {};
    if (q) filter.name = { $regex: q, $options: "i" };
    if (category) filter.category = new RegExp(`^${category}$`, "i");

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    console.error("Fetch products error:", err);
    res.status(500).json({ error: "Error fetching products" });
  }
});

// Get single product with reviews
app.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });

    const reviews = await Review.find({ productId: product._id }).populate(
      "userId",
      "name email"
    );

    res.json({
      ...product.toObject(),
      reviews: reviews.map((r) => ({
        id: r._id,
        user: r.userId.name,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
      })),
    });
  } catch (err) {
    console.error("Fetch product error:", err);
    res.status(500).json({ error: "Error fetching product" });
  }
});

// Create product (admin only)
app.post("/products", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, price, description, category, images, stock, discount } =
      req.body;
    if (!name || !price || !category)
      return res
        .status(400)
        .json({ error: "Name, price and category required" });

    const product = new Product({
      name,
      price,
      description,
      category,
      images,
      stock,
      discount,
    });
    await product.save();
    res.status(201).json({ message: "Product added", product });
  } catch (err) {
    console.error("Add product error:", err);
    res.status(500).json({ error: "Error adding product" });
  }
});

// Update product (admin only)
app.put("/products/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Product not found" });
    res.json({ message: "Product updated", product: updated });
  } catch (err) {
    console.error("Update product error:", err);
    res.status(500).json({ error: "Error updating product" });
  }
});

// Delete product (admin only)
app.delete(
  "/products/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const deleted = await Product.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ error: "Product not found" });
      res.json({ message: "Product deleted" });
    } catch (err) {
      console.error("Delete product error:", err);
      res.status(500).json({ error: "Error deleting product" });
    }
  }
);

/* --------------------
   HERO IMAGE ROUTES
   -------------------- */

app.get("/hero-images", async (req, res) => {
  try {
    const images = await HeroImage.find().sort({ createdAt: -1 });
    res.json(images);
  } catch (err) {
    console.error("Fetch hero images error:", err);
    res.status(500).json({ error: "Error fetching hero images" });
  }
});

app.post("/hero-images", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { imageUrl, caption } = req.body;
    if (!imageUrl) return res.status(400).json({ error: "Image URL required" });
    const hero = new HeroImage({ imageUrl, caption });
    await hero.save();
    res.json({ message: "Hero image added", hero });
  } catch (err) {
    console.error("Add hero image error:", err);
    res.status(500).json({ error: "Error adding hero image" });
  }
});

app.delete(
  "/hero-images/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const deleted = await HeroImage.findByIdAndDelete(req.params.id);
      if (!deleted)
        return res.status(404).json({ error: "Hero image not found" });
      res.json({ message: "Hero image deleted" });
    } catch (err) {
      console.error("Delete hero image error:", err);
      res.status(500).json({ error: "Error deleting hero image" });
    }
  }
);

/* --------------------
   REVIEW ROUTES
   -------------------- */

// Add review
app.post("/products/:id/reviews", authMiddleware, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating) return res.status(400).json({ error: "Rating required" });

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });

    const review = new Review({
      productId: req.params.id,
      userId: req.user.id,
      rating,
      comment,
    });
    await review.save();
    res.json({ message: "Review added", review });
  } catch (err) {
    console.error("Add review error:", err);
    res.status(500).json({ error: "Error adding review" });
  }
});

// Get reviews for product
app.get("/products/:id/reviews", async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.id }).populate(
      "userId",
      "name email"
    );
    res.json(reviews);
  } catch (err) {
    console.error("Fetch reviews error:", err);
    res.status(500).json({ error: "Error fetching reviews" });
  }
});




/* --------------------
   CART ROUTES
   -------------------- */

// Get current user's cart
// Add product to cart (improved error logging)
app.post("/cart", authMiddleware, async (req, res) => {
  try {
    console.log(req.body);
    const { productId, quantity } = req.body;
    console.log(productId,quantity)
    if (!productId || !quantity || quantity <= 0)
      return res
        .status(400)
        .json({ error: "Product ID and valid quantity required" });

    // Make sure userId is valid
    if (!req.user?.id) return res.status(400).json({ error: "Invalid user" });

    // Check product exists
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: "Product not found" });

    // Find or create cart
let cart = await Cart.findOne({ userId: req.user.id });
if (!cart) {
  cart = new Cart({ userId: req.user.id, products: [] });
}


    // Update quantity if product already in cart
    const existing = cart.products.find(
      (p) => p.productId.toString() === productId
    );
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.products.push({ productId, quantity });
    }

    await cart.save();
    const populatedCart = await Cart.findById(cart._id).populate(
      "products.productId"
    );

    res.json({ message: "Product added to cart", cart: populatedCart });
  } catch (err) {
    console.error("Add to cart error:", err);
    res.status(500).json({
      error: "Error adding product to cart",
      details: err.message,
      stack: err.stack,
    });
  }
});

/* --------------------
   CARTED ITEM ROUTING
   -------------------- */

// Get all items in a user's cart
app.get("/carteditem", authMiddleware, async (req, res) => {
  try {
    // Find the cart belonging to this logged-in user
const cart = await Cart.findOne({ userId: req.user.id }).populate(
  "products.productId",
  "name price images category"
);



    if (!cart || cart.products.length === 0) {
      return res.status(200).json({ message: "Cart is empty", items: [] });
    }

    res.json({
      message: "Cart items fetched successfully",
      items: cart.products.map((item) => ({
        productId: item.productId._id,
        name: item.productId.name,
        price: item.productId.price,
        images: item.productId.images,
        category: item.productId.category,
        quantity: item.quantity,
        total: item.quantity * item.productId.price,
      })),
    });
  } catch (err) {
    console.error("Error fetching carted items:", err);
    res.status(500).json({ error: "Failed to fetch cart items" });
  }
});



/* --------------------
   ORDER ROUTES
   -------------------- */

// Place an order from cart
app.post("/orders", authMiddleware, async (req, res) => {
  try {
    const { shippingAddress } = req.body;
    const cart = await Cart.findOne({ userId: req.user.id }).populate(
      "products.productId"
    );
    if (!cart || cart.products.length === 0)
      return res.status(400).json({ error: "Cart is empty" });

    // calculate total
    let totalAmount = 0;
    cart.products.forEach((item) => {
      const price = item.productId.price || 0;
      const discount = item.productId.discount || 0;
      const finalPrice = price - (price * discount) / 100;
      totalAmount += finalPrice * item.quantity;
    });

    const order = new Order({
      userId: req.user.id,
      products: cart.products.map((p) => ({
        productId: p.productId._id,
        quantity: p.quantity,
      })),
      totalAmount,
      shippingAddress,
    });

    await order.save();
    // clear cart
    cart.products = [];
    await cart.save();

    res.status(201).json({ message: "Order placed successfully", order });
  } catch (err) {
    console.error("Order error:", err);
    res.status(500).json({ error: "Error placing order" });
  }
});

// Get current user's orders
app.get("/orders", authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id })
      .populate("products.productId")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error("Fetch orders error:", err);
    res.status(500).json({ error: "Error fetching orders" });
  }
});

// Admin: get all orders
app.get("/admin/orders", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "name email")
      .populate("products.productId")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error("Admin fetch orders error:", err);
    res.status(500).json({ error: "Error fetching all orders" });
  }
});

// Admin: update order status
app.put(
  "/admin/orders/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { status } = req.body;
      const updated = await Order.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true }
      ).populate("products.productId");
      if (!updated) return res.status(404).json({ error: "Order not found" });
      res.json({ message: "Order status updated", order: updated });
    } catch (err) {
      console.error("Update order error:", err);
      res.status(500).json({ error: "Error updating order" });
    }
  }
);

/* --------------------
   HEALTH CHECK & START
   -------------------- */
app.get("/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
