const nodemailer = require("nodemailer");

// ==========================================
// 1. EMAIL TRANSPORTER
// ==========================================

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

// ==========================================
// 2. VERIFY EMAIL CONNECTION
// ==========================================

const verifyEmailConnection = async () => {
  try {
    await transporter.verify();
    console.log("FRUITZ Email Service Connected Successfully!");
    return true;
  } catch (error) {
    console.error("FRUITZ Email Connection Error:", error.message);
    return false;
  }
};

// ==========================================
// 3. HELPER FUNCTIONS
// ==========================================

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

const formatMoney = (value) =>
  Number(value || 0).toFixed(2);

const safeHttpsUrl = (value = "") => {
  try {
    const url = new URL(value.trim());

    if (url.protocol !== "https:") return "";

    return url.toString();
  } catch {
    return "";
  }
};

// ==========================================
// 4. STATUS CONFIGURATION
// ==========================================

const templates = {
  Pending: {
    subject: "[FRUITZ] Order Confirmed",
    preheader: "We've received your order. Thank you!",
    title: "Thank you for your order!",
    message:
      "We've received your order and our team will process it shortly.",
    badge: "Order Received",
    symbol: "✓",
    badgeBackground: "#fff2d8",
    badgeColor: "#a45b00",
    iconBackground: "#fff0ce",
    iconColor: "#c47b16",
  },

  Processing: {
    subject: "[FRUITZ] Order Processing",
    preheader: "Your fresh fruit order is being prepared.",
    title: "Your order is being prepared!",
    message:
      "Our team is carefully preparing your fresh fruit order.",
    badge: "Processing",
    symbol: "↻",
    badgeBackground: "#eaf2ff",
    badgeColor: "#2563a8",
    iconBackground: "#eaf2ff",
    iconColor: "#2563a8",
  },

  Delivered: {
    subject: "[FRUITZ] Order Delivered",
    preheader: "Your fresh fruits have arrived!",
    title: "Your order has arrived!",
    message:
      "Great news! Your FRUITZ order has been delivered. We hope you enjoy your fresh fruits!",
    badge: "Delivered",
    symbol: "✓",
    badgeBackground: "#e5f7e9",
    badgeColor: "#16803c",
    iconBackground: "#e0f5e5",
    iconColor: "#16803c",
  },

  Completed: {
    subject: "[FRUITZ] Order Completed",
    preheader: "Thank you for shopping with FRUITZ.",
    title: "Your order is completed!",
    message:
      "Thank you for choosing FRUITZ. We hope to serve you again soon!",
    badge: "Completed",
    symbol: "✓",
    badgeBackground: "#e5f7e9",
    badgeColor: "#16803c",
    iconBackground: "#e0f5e5",
    iconColor: "#16803c",
  },

  Cancelled: {
    subject: "[FRUITZ] Order Cancelled",
    preheader: "Your order has been cancelled.",
    title: "Your order has been cancelled",
    message:
      "Your FRUITZ order has been cancelled. Please contact our support team if you need assistance.",
    badge: "Cancelled",
    symbol: "×",
    badgeBackground: "#ffe8e5",
    badgeColor: "#c43d35",
    iconBackground: "#ffe5e1",
    iconColor: "#d34238",
  },
};

// ==========================================
// 5. BUILD PROFESSIONAL EMAIL HTML
// ==========================================

const buildEmailHtml = ({
  order,
  status,
  template,
  website,
  contactEmail,
  contactPhone,
}) => {
  const name = escapeHtml(order.customer_name || "Customer");
  const orderNumber = escapeHtml(order.order_number || "");
  const total = formatMoney(order.total);

  const websiteButton = website
    ? `
      <tr>
        <td align="center" style="padding:28px 24px 32px;">
          <a
            href="${escapeHtml(website)}"
            target="_blank"
            style="
              display:inline-block;
              background:#168a45;
              color:#ffffff;
              font-family:Arial,sans-serif;
              font-size:15px;
              font-weight:bold;
              text-decoration:none;
              padding:16px 34px;
              border-radius:40px;
            "
          >
            Visit FRUITZ Store &nbsp; →
          </a>
        </td>
      </tr>
    `
    : "";

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">

  <title>${escapeHtml(template.subject)}</title>

  <style>
    body {
      margin: 0;
      padding: 0;
      background: #eef5ee;
      font-family: Arial, Helvetica, sans-serif;
      -webkit-text-size-adjust: 100%;
    }

    table {
      border-collapse: collapse;
      border-spacing: 0;
    }

    @media only screen and (max-width: 600px) {
      .email-outer {
        padding: 12px !important;
      }

      .email-wrapper {
        width: 100% !important;
      }

      .email-content {
        padding: 28px 20px !important;
      }

      .email-logo {
        font-size: 34px !important;
      }

      .email-title {
        font-size: 25px !important;
      }

      .order-number {
        word-break: break-word !important;
      }

      .support-content {
        padding-left: 20px !important;
        padding-right: 20px !important;
      }
    }
  </style>
</head>

<body>

  <!-- PREHEADER -->
  <div style="
    display:none!important;
    visibility:hidden;
    opacity:0;
    color:transparent;
    height:0;
    width:0;
    max-height:0;
    max-width:0;
    overflow:hidden;
    mso-hide:all;
    font-size:1px;
    line-height:1px;
  ">
    ${escapeHtml(template.preheader)}
    &nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;
  </div>

  <table
    role="presentation"
    width="100%"
    bgcolor="#eef5ee"
    style="width:100%;background:#eef5ee;"
  >
    <tr>
      <td
        align="center"
        class="email-outer"
        style="padding:32px 15px;"
      >

        <table
          role="presentation"
          width="600"
          class="email-wrapper"
          bgcolor="#ffffff"
          style="
            width:100%;
            max-width:600px;
            background:#ffffff;
            border-radius:16px;
            overflow:hidden;
          "
        >

          <!-- BRAND HEADER -->
          <tr>
            <td
              align="center"
              bgcolor="#073f24"
              style="padding:30px 20px 27px;"
            >
              <div
                class="email-logo"
                style="
                  color:#48b878;
                  font-size:42px;
                  font-weight:800;
                  letter-spacing:-1.5px;
                  line-height:1.2;
                "
              >
                FRUITZ<span style="color:#ffffff;">.</span>
              </div>

              <p style="
                margin:10px 0 0;
                color:#d3e8d8;
                font-size:12px;
                letter-spacing:2px;
                text-transform:uppercase;
              ">
                Fresh Fruits Online Store
              </p>
            </td>
          </tr>

          <!-- MAIN CONTENT -->
          <tr>
            <td
              class="email-content"
              style="padding:36px 42px 20px;"
            >

              <!-- STATUS ICON -->
              <table
                role="presentation"
                align="center"
                style="margin:0 auto 16px;"
              >
                <tr>
                  <td
                    align="center"
                    valign="middle"
                    width="68"
                    height="68"
                    bgcolor="${template.iconBackground}"
                    style="
                      width:68px;
                      height:68px;
                      border-radius:50%;
                      background:${template.iconBackground};
                      color:${template.iconColor};
                      font-size:38px;
                      font-weight:bold;
                    "
                  >
                    ${template.symbol}
                  </td>
                </tr>
              </table>

              <!-- STATUS BADGE -->
              <div style="text-align:center;margin-bottom:18px;">
                <span style="
                  display:inline-block;
                  padding:9px 20px;
                  border-radius:30px;
                  background:${template.badgeBackground};
                  color:${template.badgeColor};
                  font-size:13px;
                  font-weight:bold;
                ">
                  ${escapeHtml(template.badge)}
                </span>
              </div>

              <!-- TITLE -->
              <h1
                class="email-title"
                style="
                  margin:0 0 18px;
                  color:#183c27;
                  font-size:29px;
                  line-height:1.35;
                  text-align:center;
                "
              >
                ${escapeHtml(template.title)}
              </h1>

              <p style="
                margin:0 0 12px;
                color:#405448;
                font-size:16px;
                line-height:1.7;
              ">
                Hello ${name},
              </p>

              <p style="
                margin:0 0 28px;
                color:#647368;
                font-size:15px;
                line-height:1.8;
              ">
                ${escapeHtml(template.message)}
              </p>

              <!-- ORDER SUMMARY -->
              <table
                role="presentation"
                width="100%"
                bgcolor="#f6faf6"
                style="
                  width:100%;
                  background:#f6faf6;
                  border:1px solid #e1ebe1;
                  border-radius:12px;
                "
              >
                <tr>
                  <td style="padding:18px 20px;">

                    <!-- SUMMARY TITLE -->
                    <table role="presentation" width="100%">
                      <tr>
                        <td style="
                          padding-bottom:17px;
                          color:#174b2a;
                          font-size:17px;
                          font-weight:bold;
                        ">
                          ◇ &nbsp; Order Summary
                        </td>
                      </tr>
                    </table>

                    <!-- ORDER NUMBER -->
                    <table role="presentation" width="100%">
                      <tr>
                        <td style="
                          padding:10px 0;
                          color:#758278;
                          font-size:14px;
                          width:38%;
                        ">
                          Order Number
                        </td>

                        <td
                          align="right"
                          class="order-number"
                          style="
                            padding:10px 0;
                            color:#168a45;
                            font-size:14px;
                            font-weight:bold;
                            word-break:break-word;
                          "
                        >
                          ${orderNumber}
                        </td>
                      </tr>
                    </table>

                    <div style="
                      border-top:1px solid #e5ece5;
                      font-size:1px;
                      line-height:1px;
                    ">
                      &nbsp;
                    </div>

                    <!-- ORDER STATUS -->
                    <table role="presentation" width="100%">
                      <tr>
                        <td style="
                          padding:12px 0;
                          color:#758278;
                          font-size:14px;
                        ">
                          Order Status
                        </td>

                        <td align="right" style="padding:12px 0;">
                          <span style="
                            display:inline-block;
                            padding:6px 13px;
                            background:${template.badgeBackground};
                            color:${template.badgeColor};
                            border-radius:20px;
                            font-size:12px;
                            font-weight:bold;
                          ">
                            ${escapeHtml(status)}
                          </span>
                        </td>
                      </tr>
                    </table>

                    <div style="
                      border-top:1px solid #e5ece5;
                      font-size:1px;
                      line-height:1px;
                    ">
                      &nbsp;
                    </div>

                    <!-- TOTAL -->
                    <table role="presentation" width="100%">
                      <tr>
                        <td style="
                          padding:17px 0 5px;
                          color:#173c25;
                          font-size:15px;
                          font-weight:bold;
                        ">
                          Total Amount
                        </td>

                        <td
                          align="right"
                          style="
                            padding:17px 0 5px;
                            color:#168a45;
                            font-size:25px;
                            font-weight:bold;
                          "
                        >
                          $${total}
                        </td>
                      </tr>
                    </table>

                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- WEBSITE BUTTON -->
          ${websiteButton}

          <!-- SUPPORT -->
          <tr>
            <td
              class="support-content"
              style="padding:0 42px 30px;"
            >

              <div style="
                border-top:1px solid #e7eee7;
                padding-top:25px;
              ">

                <h3 style="
                  margin:0 0 12px;
                  color:#21482e;
                  font-size:16px;
                ">
                  Need Help?
                </h3>

                <p style="
                  margin:0 0 12px;
                  color:#829087;
                  font-size:14px;
                  line-height:1.7;
                ">
                  Our support team is here to help you.
                </p>

                ${
                  contactEmail
                    ? `
                      <p style="
                        margin:6px 0;
                        color:#647368;
                        font-size:14px;
                      ">
                        Email:
                        <a
                          href="mailto:${escapeHtml(contactEmail)}"
                          style="
                            color:#168a45;
                            text-decoration:none;
                          "
                        >
                          ${escapeHtml(contactEmail)}
                        </a>
                      </p>
                    `
                    : ""
                }

                ${
                  contactPhone
                    ? `
                      <p style="
                        margin:6px 0;
                        color:#647368;
                        font-size:14px;
                      ">
                        Phone: ${escapeHtml(contactPhone)}
                      </p>
                    `
                    : ""
                }

              </div>

            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td
              align="center"
              bgcolor="#eaf5e9"
              style="padding:25px 20px;"
            >

              <p style="
                margin:0 0 8px;
                color:#07502b;
                font-size:25px;
                font-weight:800;
                letter-spacing:-0.5px;
              ">
                FRUITZ.
              </p>

              <p style="
                margin:0 0 15px;
                color:#728477;
                font-size:13px;
              ">
                Fresh Fruits, Fresh Life.
              </p>

              <p style="
                margin:0;
                color:#87958b;
                font-size:11px;
                line-height:1.8;
              ">
                You received this email because you placed an order
                with FRUITZ.
                <br>
                © ${new Date().getFullYear()} FRUITZ. All rights reserved.
              </p>

            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;
};

// ==========================================
// 6. BUILD PLAIN TEXT EMAIL
// ==========================================

const buildEmailText = ({
  order,
  status,
  template,
  website,
  contactEmail,
  contactPhone,
}) => {
  return `
FRUITZ.
Fresh Fruits Online Store

${template.title}

Hello ${order.customer_name || "Customer"},

${template.message}

ORDER SUMMARY
--------------------------------
Order Number: ${order.order_number}
Order Status: ${status}
Total Amount: $${formatMoney(order.total)}

${website ? `Visit FRUITZ: ${website}` : ""}

NEED HELP?
${contactEmail ? `Email: ${contactEmail}` : ""}
${contactPhone ? `Phone: ${contactPhone}` : ""}

FRUITZ.
Fresh Fruits, Fresh Life.

© ${new Date().getFullYear()} FRUITZ. All rights reserved.
  `.trim();
};

// ==========================================
// 7. SEND ORDER EMAIL
// ==========================================

const sendOrderEmail = async (order, status) => {
  try {
    if (!order || !order.customer_email) {
      console.log("Customer email not provided. Email skipped.");
      return null;
    }

    const template = templates[status];

    if (!template) {
      console.log(`No email template for status: ${status}`);
      return null;
    }

    const website = safeHttpsUrl(
      process.env.FRUITZ_WEBSITE_URL || ""
    );

    const contactEmail =
      process.env.FRUITZ_CONTACT_EMAIL ||
      process.env.EMAIL_USER ||
      "";

    const contactPhone =
      process.env.FRUITZ_CONTACT_PHONE || "";

    const html = buildEmailHtml({
      order,
      status,
      template,
      website,
      contactEmail,
      contactPhone,
    });

    const text = buildEmailText({
      order,
      status,
      template,
      website,
      contactEmail,
      contactPhone,
    });

    const result = await transporter.sendMail({
      from: `"FRUITZ Store" <${process.env.EMAIL_USER}>`,
      to: order.customer_email,
      replyTo: contactEmail || process.env.EMAIL_USER,
      subject: template.subject,
      text,
      html,
    });

    console.log("========== FRUITZ EMAIL RESULT ==========");

    console.log({
      orderNumber: order.order_number,
      status,
      messageId: result.messageId,
      accepted: result.accepted,
      rejected: result.rejected,
    });

    console.log("=========================================");

    return {
      messageId: result.messageId,
      accepted: result.accepted,
      rejected: result.rejected,
    };
  } catch (error) {
    console.error("FRUITZ Order Email Error:", error.message);

    return {
      messageId: null,
      accepted: [],
      rejected: [order?.customer_email || "Unknown"],
      error: error.message,
    };
  }
};

// ==========================================
// 8. SEND TEST EMAIL
// ==========================================

const sendTestEmail = async (to) => {
  try {
    if (!to) {
      throw new Error("Test recipient email is required.");
    }

    const result = await transporter.sendMail({
      from: `"FRUITZ Store" <${process.env.EMAIL_USER}>`,
      to,
      replyTo:
        process.env.FRUITZ_CONTACT_EMAIL ||
        process.env.EMAIL_USER,

      subject: "[FRUITZ] Email Service Test",

      text: `
FRUITZ.
Fresh Fruits Online Store

Your FRUITZ Email Service is working correctly.

Thank you!
      `.trim(),

      html: `
        <div style="
          font-family:Arial,sans-serif;
          max-width:500px;
          margin:30px auto;
          background:#f6faf6;
          padding:35px 25px;
          text-align:center;
          border-radius:14px;
        ">
          <h1 style="color:#168a45;font-size:36px;">
            FRUITZ.
          </h1>

          <h2 style="color:#183c27;">
            Email Service Test
          </h2>

          <p style="
            color:#647368;
            font-size:15px;
            line-height:1.7;
          ">
            Your FRUITZ Email Service is working correctly.
          </p>
        </div>
      `,
    });

    console.log("FRUITZ Test Email Sent:", result.messageId);

    return {
      success: true,
      messageId: result.messageId,
      accepted: result.accepted,
      rejected: result.rejected,
    };
  } catch (error) {
    console.error("FRUITZ Test Email Error:", error.message);

    return {
      success: false,
      error: error.message,
    };
  }
};

// ==========================================
// 9. EXPORTS
// ==========================================

module.exports = {
  sendOrderEmail,
  verifyEmailConnection,
  sendTestEmail,
};