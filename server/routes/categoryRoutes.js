
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET ALL CATEGORIES
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        name,
        slug,
        description,
        image_url,
        is_active,
        created_at
      FROM categories
      WHERE is_active = TRUE
      ORDER BY id ASC
    `);

    res.json({
      success: true,
      count: result.rows.length,
      categories: result.rows,
    });
  } catch (error) {
    console.error("Fetch Categories Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch categories.",
    });
  }
});

// GET CATEGORY BY SLUG
router.get("/:slug", async (req, res) => {
  try {
    const { slug } = req.params;

    const result = await pool.query(
      `
        SELECT
          id,
          name,
          slug,
          description,
          image_url,
          is_active,
          created_at
        FROM categories
        WHERE slug = $1
          AND is_active = TRUE
        LIMIT 1
      `,
      [slug]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    res.json({
      success: true,
      category: result.rows[0],
    });
  } catch (error) {
    console.error("Fetch Category Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch category.",
    });
  }
});

module.exports = router;
