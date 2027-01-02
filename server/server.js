
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./config/db");

// Routes
const uploadRoutes = require("./routes/uploadRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();
const {
  verifyEmailConnection,
} = require("./services/emailService");

verifyEmailConnection();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/upload", uploadRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);





// Home Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "FRUITZ API is running!",
  });
});

// Database Health Check
app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS current_time");

    res.json({
      success: true,
      message: "FRUITZ Database Connected Successfully!",
      database: "Neon PostgreSQL",
      time: result.rows[0].current_time,
    });
  } catch (error) {
    console.error("Database health check failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`FRUITZ API running at http://localhost:${PORT}`);
});
