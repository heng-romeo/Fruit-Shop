
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// Generate URL-friendly slug
const generateSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

// GET ALL ACTIVE CATEGORIES (Customer Website)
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

// GET ALL CATEGORIES (ADMIN)
router.get("/admin/all", async (req, res) => {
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
      GROUP BY c.id
      ORDER BY c.id ASC
    `);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      categories: result.rows,
    });
  } catch (error) {
    console.error("Admin Fetch Categories Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch categories.",
    });
  }
});

// CREATE CATEGORY
router.post("/", async (req, res) => {
  try {
    const {
      name,
      slug,
      description,
      image_url,
      is_active = true,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    if (typeof is_active !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Invalid category status.",
      });
    }

    const categoryName = name.trim();
    const categorySlug = slug?.trim()
      ? generateSlug(slug)
      : generateSlug(categoryName);

    if (!categorySlug) {
      return res.status(400).json({
        success: false,
        message: "Invalid category slug.",
      });
    }

    // Check duplicate name or slug
    const duplicate = await pool.query(
      `SELECT id FROM categories
       WHERE LOWER(name) = LOWER($1)
          OR slug = $2
       LIMIT 1`,
      [categoryName, categorySlug]
    );

    if (duplicate.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Category name or slug already exists.",
      });
    }

    const result = await pool.query(
      `
        INSERT INTO categories (
          name,
          slug,
          description,
          image_url,
          is_active
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `,
      [
        categoryName,
        categorySlug,
        description?.trim() || null,
        image_url?.trim() || null,
        is_active,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category: {
        ...result.rows[0],
        product_count: 0,
      },
    });
  } catch (error) {
    console.error("Create Category Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to create category.",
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

// UPDATE CATEGORY
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      slug,
      description,
      image_url,
      is_active,
    } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    if (
      is_active !== undefined &&
      typeof is_active !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid category status.",
      });
    }

    const categoryName = name.trim();
    const categorySlug = slug?.trim()
      ? generateSlug(slug)
      : generateSlug(categoryName);

    if (!categorySlug) {
      return res.status(400).json({
        success: false,
        message: "Invalid category slug.",
      });
    }

    // Check category exists
    const existing = await pool.query(
      "SELECT id FROM categories WHERE id = $1",
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    // Check duplicate name or slug (exclude current category)
    const duplicate = await pool.query(
      `
        SELECT id FROM categories
        WHERE id != $1
          AND (
            LOWER(name) = LOWER($2)
            OR slug = $3
          )
        LIMIT 1
      `,
      [id, categoryName, categorySlug]
    );

    if (duplicate.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Category name or slug already exists.",
      });
    }

    const result = await pool.query(
      `
        UPDATE categories
        SET
          name = $1,
          slug = $2,
          description = $3,
          image_url = $4,
          is_active = COALESCE($5, is_active)
        WHERE id = $6
        RETURNING *
      `,
      [
        categoryName,
        categorySlug,
        description?.trim() || null,
        image_url?.trim() || null,
        is_active ?? null,
        id,
      ]
    );

    const category = await pool.query(
      `
        SELECT
          c.*,
          COUNT(p.id)::INTEGER AS product_count
        FROM categories c
        LEFT JOIN products p
          ON p.category_id = c.id
          AND p.is_active = TRUE
        WHERE c.id = $1
        GROUP BY c.id
      `,
      [id]
    );

    res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category: category.rows[0],
    });
  } catch (error) {
    console.error("Update Category Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update category.",
    });
  }
});

// SOFT DELETE CATEGORY
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const result = await pool.query(
      `
        UPDATE categories
        SET is_active = FALSE
        WHERE id = $1
          AND is_active = TRUE
        RETURNING *
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Active category not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Category deactivated successfully.",
      category: result.rows[0],
    });
  } catch (error) {
    console.error("Delete Category Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete category.",
    });
  }
});

// RESTORE CATEGORY
router.patch("/:id/restore", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const result = await pool.query(
      `
        UPDATE categories
        SET is_active = TRUE
        WHERE id = $1
          AND is_active = FALSE
        RETURNING *
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Inactive category not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Category restored successfully.",
      category: result.rows[0],
    });
  } catch (error) {
    console.error("Restore Category Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to restore category.",
    });
  }
});

module.exports = router;
