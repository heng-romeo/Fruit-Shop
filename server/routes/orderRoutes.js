
const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const crypto = require("crypto");

const { sendOrderEmail } = require("../services/emailService");

// =========================
// ALLOWED ORDER STATUSES
// =========================

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Shipping",
  "Delivered",
  "Cancelled",
];

// Only these statuses trigger customer emails
const EMAIL_NOTIFICATION_STATUSES = [
  "Pending",
  "Delivered",
  "Cancelled",
];

// =========================
// EMAIL NOTIFICATION HELPER
// =========================

const sendOrderNotification = async (order, status) => {
  if (!EMAIL_NOTIFICATION_STATUSES.includes(status)) {
    return;
  }

  if (!order.customer_email) {
    console.log(
      `Email skipped: ${order.order_number} - No customer email`
    );
    return;
  }

  let notificationId;

  try {
    // Create notification record to prevent duplicates
    const claim = await pool.query(
      `
      INSERT INTO order_email_notifications (
        order_id,
        notification_status,
        recipient_email,
        email_status
      )
      VALUES ($1, $2, $3, 'Pending')
      ON CONFLICT (order_id, notification_status)
      DO NOTHING
      RETURNING id
      `,
      [
        order.id,
        status,
        order.customer_email,
      ]
    );

    if (claim.rows.length > 0) {
      notificationId = claim.rows[0].id;
    } else {
      // Retry only if previous attempt failed
      const retry = await pool.query(
        `
        UPDATE order_email_notifications
        SET
          email_status = 'Pending',
          recipient_email = $3,
          error_message = NULL,
          message_id = NULL,
          sent_at = NULL
        WHERE order_id = $1
          AND notification_status = $2
          AND email_status = 'Failed'
        RETURNING id
        `,
        [
          order.id,
          status,
          order.customer_email,
        ]
      );

      if (retry.rows.length === 0) {
        console.log(
          `Email already processed: ${order.order_number} (${status})`
        );
        return;
      }

      notificationId = retry.rows[0].id;
    }

    // =========================
    // SEND CUSTOMER EMAIL
    // =========================

    const emailResult = await sendOrderEmail(order, status);

    console.log("========== EMAIL RESULT ==========");
    console.log(JSON.stringify(emailResult, null, 2));

    if (!emailResult?.messageId) {
      throw new Error(
        "Email sent but Nodemailer Message ID is missing."
      );
    }

    if (
      emailResult.rejected &&
      emailResult.rejected.length > 0
    ) {
      throw new Error(
        `Email rejected: ${emailResult.rejected.join(", ")}`
      );
    }

    // =========================
    // SAVE EMAIL RESULT
    // =========================

    const updateResult = await pool.query(
      `
      UPDATE order_email_notifications
      SET
        email_status = 'Sent',
        message_id = $2,
        sent_at = CURRENT_TIMESTAMP,
        error_message = NULL
      WHERE id = $1
      RETURNING
        id,
        order_id,
        notification_status,
        recipient_email,
        email_status,
        message_id,
        sent_at
      `,
      [
        notificationId,
        emailResult.messageId,
      ]
    );

    console.log("DATABASE EMAIL UPDATE:");
    console.log(
      JSON.stringify(updateResult.rows[0], null, 2)
    );

    console.log(
      `FRUITZ Email Sent: ${order.order_number} (${status})`
    );

    console.log(
      `Email Message ID: ${emailResult.messageId}`
    );

    console.log("==================================");

  } catch (error) {
    console.error(
      "========== FRUITZ EMAIL ERROR =========="
    );
    console.error(error.message);
    console.error("========================================");

    // Record failed notification
    if (notificationId) {
      try {
        await pool.query(
          `
          UPDATE order_email_notifications
          SET
            email_status = 'Failed',
            error_message = $2
          WHERE id = $1
          `,
          [
            notificationId,
            error.message,
          ]
        );
      } catch (dbError) {
        console.error(
          "Failed to update email notification history:",
          dbError.message
        );
      }
    }
  }
};

// =========================
// CREATE CUSTOMER ORDER
// POST /api/orders
// =========================

router.post("/", async (req, res) => {
  let client;

  try {
    client = await pool.connect();

    const {
      customer_name,
      customer_phone,
      customer_email,
      province,
      delivery_address,
      delivery_notes,
      delivery_method,
      payment_method,
      items,
    } = req.body;

    // Validate customer information
    if (
      !customer_name?.trim() ||
      !customer_phone?.trim() ||
      !province?.trim() ||
      !delivery_address?.trim() ||
      !delivery_method?.trim() ||
      !payment_method?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required checkout information.",
      });
    }

    // Validate cart items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    const allowedPayments = [
      "Cash on Delivery",
      "ABA KHQR",
      "ACLEDA KHQR",
    ];

    const allowedDeliveries = [
      "NICE Delivery",
      "VET Express",
      "J&T Express",
    ];

    if (!allowedPayments.includes(payment_method)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    if (!allowedDeliveries.includes(delivery_method)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery method.",
      });
    }

    // Validate item IDs and quantities
    for (const item of items) {
      if (
        !/^\d+$/.test(String(item.id)) ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity.",
        });
      }
    }

    await client.query("BEGIN");

    let subtotal = 0;
    const orderItems = [];

    // Read product prices and validate stock
    for (const item of items) {
      const productResult = await client.query(
        `
        SELECT id, name, price, stock, unit
        FROM products
        WHERE id = $1
          AND is_active = true
        FOR UPDATE
        `,
        [item.id]
      );

      if (productResult.rows.length === 0) {
        throw new Error(
          `Product ${item.id} is unavailable.`
        );
      }

      const product = productResult.rows[0];
      const quantity = Number(item.quantity);

      if (Number(product.stock) < quantity) {
        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${product.stock}.`
        );
      }

      const price = Number(product.price);
      const lineTotal = price * quantity;

      subtotal += lineTotal;

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        product_price: price,
        quantity,
        unit: product.unit,
        line_total: lineTotal,
      });

      // Reserve product stock
      await client.query(
        `
        UPDATE products
        SET
          stock = stock - $1,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        `,
        [quantity, product.id]
      );
    }

    // Delivery fee
    const deliveryFee = 0;
    const total = subtotal + deliveryFee;

// Generate temporary unique order number
const orderNumber =
  `FRZ-TEMP-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;

    // Create order
    const orderResult = await client.query(
      `
      INSERT INTO orders (
        order_number,
        customer_name,
        customer_phone,
        customer_email,
        province,
        delivery_address,
        delivery_notes,
        delivery_method,
        payment_method,
        subtotal,
        delivery_fee,
        total,
        status
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12, 'Pending'
      )
      RETURNING *
      `,
      [
        orderNumber,
        customer_name.trim(),
        customer_phone.trim(),
        customer_email?.trim() || null,
        province.trim(),
        delivery_address.trim(),
        delivery_notes?.trim() || null,
        delivery_method,
        payment_method,
        subtotal,
        deliveryFee,
        total,
      ]
    );

    let order = orderResult.rows[0];

// Generate sequential FRUITZ order number from database ID
const orderId = Number(order.id);

if (
  !Number.isSafeInteger(orderId) ||
  orderId < 1 ||
  orderId > 999999999
) {
  throw new Error("FRUITZ order number limit reached.");
}

const finalOrderNumber = `FRZ-${String(orderId).padStart(9, "0")}`;

// Update order number
const updatedOrderResult = await client.query(
  `
    UPDATE orders
    SET order_number = $1
    WHERE id = $2
    RETURNING *
  `,
  [finalOrderNumber, order.id]
);

order = updatedOrderResult.rows[0];

console.log("New FRUITZ Order Number:", order.order_number);

    // Insert order items
    for (const item of orderItems) {
      await client.query(
        `
        INSERT INTO order_items (
          order_id,
          product_id,
          product_name,
          product_price,
          quantity,
          unit,
          line_total
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        `,
        [
          order.id,
          item.product_id,
          item.product_name,
          item.product_price,
          item.quantity,
          item.unit,
          item.line_total,
        ]
      );
    }

    // Create payment record
    await client.query(
      `
      INSERT INTO payments (
        order_id,
        payment_method,
        amount,
        payment_status
      )
      VALUES ($1, $2, $3, 'Pending')
      `,
      [
        order.id,
        payment_method,
        total,
      ]
    );

    // Commit order transaction
    await client.query("COMMIT");

    // Send Pending email after successful commit
    // Email errors do not cancel the order
    await sendOrderNotification(order, "Pending");

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order: {
        id: order.id,
        order_number: order.order_number,
        subtotal: order.subtotal,
        delivery_fee: order.delivery_fee,
        total: order.total,
        status: order.status,
      },
    });

  } catch (error) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Order Rollback Error:",
          rollbackError.message
        );
      }
    }

    console.error(
      "Create Order Error:",
      error.message
    );

    return res.status(400).json({
      success: false,
      message:
        error.message || "Unable to place your order.",
    });

  } finally {
    if (client) {
      client.release();
    }
  }
});

// =========================
// GET ALL ORDERS (ADMIN)
// GET /api/orders
// =========================

router.get("/", async (req, res) => {
  try {
    const {
      search = "",
      status = "All",
      payment_method = "All",
      page = 1,
      limit = 10,
    } = req.query;

    const pageNumber = Math.max(
      parseInt(page, 10) || 1,
      1
    );

    const limitNumber = Math.min(
      Math.max(parseInt(limit, 10) || 10, 1),
      100
    );

    const offset = (pageNumber - 1) * limitNumber;

    const conditions = [];
    const values = [];

    if (search.trim()) {
      values.push(`%${search.trim()}%`);

      conditions.push(`
        (
          o.order_number ILIKE $${values.length}
          OR o.customer_name ILIKE $${values.length}
          OR o.customer_phone ILIKE $${values.length}
          OR o.customer_email ILIKE $${values.length}
        )
      `);
    }

    if (status && status !== "All") {
      values.push(status);
      conditions.push(`o.status = $${values.length}`);
    }

    if (payment_method && payment_method !== "All") {
      values.push(payment_method);
      conditions.push(`o.payment_method = $${values.length}`);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    // Get total matching orders
    const countResult = await pool.query(
      `
      SELECT COUNT(*)::INTEGER AS total
      FROM orders o
      ${whereClause}
      `,
      values
    );

    const totalOrders = countResult.rows[0].total;

    // Get orders with item count
    const ordersResult = await pool.query(
      `
      SELECT
        o.id,
        o.order_number,
        o.customer_id,
        o.customer_name,
        o.customer_phone,
        o.customer_email,
        o.province,
        o.delivery_address,
        o.delivery_notes,
        o.delivery_method,
        o.payment_method,
        o.subtotal,
        o.delivery_fee,
        o.total,
        o.status,
        o.created_at,
        o.updated_at,
        COUNT(oi.id)::INTEGER AS item_count
      FROM orders o
      LEFT JOIN order_items oi
        ON oi.order_id = o.id
      ${whereClause}
      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
      `,
      [...values, limitNumber, offset]
    );

    return res.status(200).json({
      success: true,
      total: totalOrders,
      page: pageNumber,
      limit: limitNumber,
      total_pages: Math.ceil(
        totalOrders / limitNumber
      ),
      orders: ordersResult.rows,
    });

  } catch (error) {
    console.error(
      "Fetch Orders Error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
});

// =========================
// GET ORDER STATISTICS
// GET /api/orders/stats
// =========================

router.get("/stats", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*)::INTEGER AS total_orders,

        COUNT(*) FILTER (
          WHERE status = 'Pending'
        )::INTEGER AS pending_orders,

        COUNT(*) FILTER (
          WHERE status = 'Confirmed'
        )::INTEGER AS confirmed_orders,

        COUNT(*) FILTER (
          WHERE status = 'Preparing'
        )::INTEGER AS preparing_orders,

        COUNT(*) FILTER (
          WHERE status = 'Shipping'
        )::INTEGER AS shipping_orders,

        COUNT(*) FILTER (
          WHERE status = 'Delivered'
        )::INTEGER AS delivered_orders,

        COUNT(*) FILTER (
          WHERE status = 'Cancelled'
        )::INTEGER AS cancelled_orders,

        COALESCE(
          SUM(total) FILTER (
            WHERE status = 'Delivered'
          ),
          0
        ) AS completed_revenue

      FROM orders
    `);

    return res.status(200).json({
      success: true,
      stats: result.rows[0],
    });

  } catch (error) {
    console.error(
      "Fetch Order Stats Error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order statistics.",
    });
  }
});

// =========================
// GET ORDER DETAILS
// GET /api/orders/:id
// =========================

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const orderResult = await pool.query(
      `
      SELECT *
      FROM orders
      WHERE id = $1
      LIMIT 1
      `,
      [id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const itemsResult = await pool.query(
      `
      SELECT
        id,
        order_id,
        product_id,
        product_name,
        product_price,
        quantity,
        unit,
        line_total,
        created_at
      FROM order_items
      WHERE order_id = $1
      ORDER BY id ASC
      `,
      [id]
    );

    const paymentsResult = await pool.query(
      `
      SELECT
        id,
        order_id,
        payment_method,
        amount,
        payment_status,
        transaction_reference,
        paid_at,
        created_at
      FROM payments
      WHERE order_id = $1
      ORDER BY created_at DESC
      `,
      [id]
    );

    return res.status(200).json({
      success: true,
      order: {
        ...orderResult.rows[0],
        items: itemsResult.rows,
        payments: paymentsResult.rows,
      },
    });

  } catch (error) {
    console.error(
      "Fetch Order Details Error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order details.",
    });
  }
});

// =========================
// UPDATE ORDER STATUS
// PATCH /api/orders/:id/status
// =========================

router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
        allowed_statuses: ORDER_STATUSES,
      });
    }

    // Update only when the status actually changes
    const result = await pool.query(
      `
      UPDATE orders
      SET
        status = $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
        AND status IS DISTINCT FROM $1
      RETURNING *
      `,
      [status, id]
    );

    if (result.rows.length === 0) {
      const existing = await pool.query(
        `
        SELECT *
        FROM orders
        WHERE id = $1
        `,
        [id]
      );

      if (existing.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Order not found.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Order status is already unchanged.",
        order: existing.rows[0],
      });
    }

    const updatedOrder = result.rows[0];

    // Send email only for Pending, Delivered and Cancelled
    await sendOrderNotification(
      updatedOrder,
      status
    );

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order: updatedOrder,
    });

  } catch (error) {
    console.error(
      "========== UPDATE ORDER STATUS ERROR =========="
    );
    console.error(error);
    console.error("Error Message:", error.message);
    console.error(
      "================================================"
    );

    return res.status(500).json({
      success: false,
      message:
        error.message || "Unable to update order status.",
    });
  }
});

module.exports = router;
