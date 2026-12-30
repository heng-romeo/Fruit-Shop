
const express = require("express");
const router = express.Router();

const pool = require("../config/db");

// GET all active products
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM products
      WHERE is_active = TRUE
      ORDER BY id ASC
    `);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      products: result.rows,
    });
  } catch (error) {
    console.error("Get Products Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
});

// GET product by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const result = await pool.query(
      `SELECT * FROM products WHERE id = $1 AND is_active = TRUE`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product: result.rows[0],
    });
  } catch (error) {
    console.error("Get Product Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
});

// UPDATE product image URL
router.put("/:id/image", async (req, res) => {
  try {
    const { id } = req.params;
    const { image_url } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    if (!image_url || typeof image_url !== "string") {
      return res.status(400).json({
        success: false,
        message: "Image URL is required",
      });
    }

    if (!/^https:\/\/res\.cloudinary\.com\//.test(image_url)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Cloudinary image URL",
      });
    }

    const result = await pool.query(
      `UPDATE products
       SET image_url = $1, updated_at = NOW()
       WHERE id = $2 AND is_active = TRUE
       RETURNING *`,
      [image_url, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product image updated successfully!",
      product: result.rows[0],
    });
  } catch (error) {
    console.error("Update Product Image Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update product image",
    });
  }
});

module.exports = router;
