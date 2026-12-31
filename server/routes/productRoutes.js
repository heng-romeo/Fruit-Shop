
const express = require("express");
const router = express.Router();

const pool = require("../config/db");

// GET all active products
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.*,
        c.name AS category_name,
        c.slug AS category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = TRUE
      ORDER BY p.id ASC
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

// CREATE new product
router.post("/", async (req, res) => {
  try {
    const {
      name,
      category_id,
      price,
      original_price,
      unit,
      stock,
      image_url,
      emoji,
      description,
      badge,
      is_active = true,
    } = req.body;

    // Validate required fields
    if (
      !name ||
      typeof name !== "string" ||
      !name.trim() ||
      category_id === undefined ||
      price === undefined ||
      price === null ||
      stock === undefined ||
      stock === null
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, category, price and stock are required",
      });
    }

    const parsedCategoryId = Number(category_id);
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (
      !Number.isInteger(parsedCategoryId) ||
      parsedCategoryId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid category",
      });
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be greater than zero",
      });
    }

    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative integer",
      });
    }

    let parsedOriginalPrice = null;

    if (
      original_price !== undefined &&
      original_price !== null &&
      original_price !== ""
    ) {
      parsedOriginalPrice = Number(original_price);

      if (
        !Number.isFinite(parsedOriginalPrice) ||
        parsedOriginalPrice < parsedPrice
      ) {
        return res.status(400).json({
          success: false,
          message: "Original price must be greater than or equal to price",
        });
      }
    }

    if (typeof is_active !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Invalid product status",
      });
    }

    if (
      image_url &&
      (
        typeof image_url !== "string" ||
        !/^https:\/\/res\.cloudinary\.com\//.test(image_url)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid Cloudinary image URL",
      });
    }

    // Check category
    const categoryResult = await pool.query(
      `
        SELECT id, name
        FROM categories
        WHERE id = $1 AND is_active = TRUE
      `,
      [parsedCategoryId]
    );

    if (categoryResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const categoryName = categoryResult.rows[0].name;

    // Insert product
    const insertResult = await pool.query(
      `
        INSERT INTO products (
          name,
          category,
          category_id,
          price,
          original_price,
          unit,
          stock,
          image_url,
          emoji,
          description,
          badge,
          is_active
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING id
      `,
      [
        name.trim(),
        categoryName,
        parsedCategoryId,
        parsedPrice,
        parsedOriginalPrice,
        unit || null,
        parsedStock,
        image_url || null,
        emoji || null,
        description || null,
        badge || null,
        is_active,
      ]
    );

    // Return created product with category details
    const result = await pool.query(
      `
        SELECT
          p.*,
          c.name AS category_name,
          c.slug AS category_slug
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = $1
      `,
      [insertResult.rows[0].id]
    );

    res.status(201).json({
      success: true,
      message: "Product created successfully!",
      product: result.rows[0],
    });
  } catch (error) {
    console.error("Create Product Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to create product",
    });
  }
});

// UPDATE product
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const {
      name,
      category_id,
      price,
      original_price,
      unit,
      stock,
      image_url,
      emoji,
      description,
      badge,
      is_active = true,
    } = req.body;

    // Validate required fields
    if (
      !name ||
      typeof name !== "string" ||
      !name.trim() ||
      category_id === undefined ||
      price === undefined ||
      price === null ||
      stock === undefined ||
      stock === null
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, category, price and stock are required",
      });
    }

    const parsedCategoryId = Number(category_id);
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    // Validate category ID
    if (
      !Number.isInteger(parsedCategoryId) ||
      parsedCategoryId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid category",
      });
    }

    // Validate price
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be greater than zero",
      });
    }

    // Validate stock
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative integer",
      });
    }

    // Validate original price
    let parsedOriginalPrice = null;

    if (
      original_price !== undefined &&
      original_price !== null &&
      original_price !== ""
    ) {
      parsedOriginalPrice = Number(original_price);

      if (
        !Number.isFinite(parsedOriginalPrice) ||
        parsedOriginalPrice < parsedPrice
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Original price must be greater than or equal to price",
        });
      }
    }

    // Validate product status
    if (typeof is_active !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Invalid product status",
      });
    }

    // Validate Cloudinary image URL
    if (
      image_url &&
      (
        typeof image_url !== "string" ||
        !/^https:\/\/res\.cloudinary\.com\//.test(image_url)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid Cloudinary image URL",
      });
    }

    // Check category
    const categoryResult = await pool.query(
      `
        SELECT id, name
        FROM categories
        WHERE id = $1 AND is_active = TRUE
      `,
      [parsedCategoryId]
    );

    if (categoryResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const categoryName = categoryResult.rows[0].name;

    // Update product
    const updateResult = await pool.query(
      `
        UPDATE products
        SET
          name = $1,
          category = $2,
          category_id = $3,
          price = $4,
          original_price = $5,
          unit = $6,
          stock = $7,
          image_url = $8,
          emoji = $9,
          description = $10,
          badge = $11,
          is_active = $12,
          updated_at = NOW()
        WHERE id = $13
        RETURNING id
      `,
      [
        name.trim(),
        categoryName,
        parsedCategoryId,
        parsedPrice,
        parsedOriginalPrice,
        unit || null,
        parsedStock,
        image_url || null,
        emoji || null,
        description || null,
        badge || null,
        is_active,
        id,
      ]
    );

    if (updateResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Return updated product
    const result = await pool.query(
      `
        SELECT
          p.*,
          c.name AS category_name,
          c.slug AS category_slug
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = $1
      `,
      [id]
    );

    return res.status(200).json({
      success: true,
      message: "Product updated successfully!",
      product: result.rows[0],
    });

  } catch (error) {
    console.error("Update Product Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
});

// SOFT DELETE product
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    // Check product exists
    const productResult = await pool.query(
      `
        SELECT id, name, is_active
        FROM products
        WHERE id = $1
      `,
      [id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (!productResult.rows[0].is_active) {
      return res.status(400).json({
        success: false,
        message: "Product is already inactive",
      });
    }

    // Soft delete
    const result = await pool.query(
      `
        UPDATE products
        SET
          is_active = FALSE,
          updated_at = NOW()
        WHERE id = $1
        RETURNING id, name, is_active, updated_at
      `,
      [id]
    );

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully!",
      product: result.rows[0],
    });

  } catch (error) {
    console.error("Delete Product Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
});

 // ADMIN - RESTORE INACTIVE PRODUCT
router.patch("/:id/restore", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const result = await pool.query(
      `
        UPDATE products
        SET
          is_active = TRUE,
          updated_at = NOW()
        WHERE id = $1
          AND is_active = FALSE
        RETURNING *
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Inactive product not found",
      });
    }

    const productResult = await pool.query(
      `
        SELECT
          p.*,
          c.name AS category_name,
          c.slug AS category_slug
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = $1
      `,
      [id]
    );

    return res.status(200).json({
      success: true,
      message: "Product restored successfully!",
      product: productResult.rows[0],
    });

  } catch (error) {
    console.error("Restore Product Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to restore product",
    });
  }
});


 // ADMIN - GET ALL PRODUCTS (Active + Inactive)
router.get("/admin/all", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.*,
        c.name AS category_name,
        c.slug AS category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.id ASC
    `);

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      products: result.rows,
    });
  } catch (error) {
    console.error("Admin Get Products Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch all products",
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
      `
        SELECT
          p.*,
          c.name AS category_name,
          c.slug AS category_slug
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = $1 AND p.is_active = TRUE
      `,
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

    if (
      !image_url ||
      typeof image_url !== "string" ||
      !/^https:\/\/res\.cloudinary\.com\//.test(image_url)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid Cloudinary image URL is required",
      });
    }

    const updateResult = await pool.query(
      `
        UPDATE products
        SET image_url = $1,
            updated_at = NOW()
        WHERE id = $2 AND is_active = TRUE
        RETURNING id
      `,
      [image_url, id]
    );

    if (updateResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const result = await pool.query(
      `
        SELECT
          p.*,
          c.name AS category_name,
          c.slug AS category_slug
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = $1
      `,
      [id]
    );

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
