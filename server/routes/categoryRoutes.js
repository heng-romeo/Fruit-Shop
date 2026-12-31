
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET ALL ACTIVE CATEGORIES
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        c.id,
        c.name,
        c.slug,
        c.description,
        c.image_url,
        c.is_active,
        c.created_at,
        COUNT(p.id)::INTEGER AS product_count
      FROM categories c
      LEFT JOIN products p
        ON p.category_id = c.id
        AND p.is_active = TRUE
      WHERE c.is_active = TRUE
      GROUP BY c.id
      ORDER BY c.id ASC
    `);

    res.status(200).json({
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
          c.id,
          c.name,
          c.slug,
          c.description,
          c.image_url,
          c.is_active,
          c.created_at,
          COUNT(p.id)::INTEGER AS product_count
        FROM categories c
        LEFT JOIN products p
          ON p.category_id = c.id
          AND p.is_active = TRUE
        WHERE c.slug = $1
          AND c.is_active = TRUE
        GROUP BY c.id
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

    res.status(200).json({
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
