// ─────────────────────────────────────────────────────────────
//  server.js  —  Portfolio contact form backend
//  Uses Nodemailer + Gmail App Password (from .env)
//  Serves the static portfolio HTML on the same port
// ─────────────────────────────────────────────────────────────

require("dotenv").config();

const express    = require("express");
const nodemailer = require("nodemailer");
const cors       = require("cors");
const path       = require("path");

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve the portfolio HTML + any static assets (images, PDF, etc.)
app.use(express.static(path.join(__dirname, "public")));

// ── Nodemailer transporter (Gmail SMTP) ────────────────────
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,  // athithyanadhi00@gmail.com
    pass: process.env.GMAIL_PASS,  // 16-char Gmail App Password
  },
});

// Verify SMTP connection on startup
transporter.verify((err) => {
  if (err) {
    console.error("❌  Gmail SMTP connection failed:", err.message);
    console.error("    → Check GMAIL_USER and GMAIL_PASS in your .env file");
  } else {
    console.log("✅  Gmail SMTP ready — emails will be sent to", process.env.GMAIL_USER);
  }
});

// ── POST /send-email ────────────────────────────────────────
app.post("/send-email", async (req, res) => {
  const { name, email, subject, message } = req.body;

  // Basic validation
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: "Name, email and message are required." });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, error: "Invalid email address." });
  }

  const mailSubject = subject
    ? `Portfolio Contact: ${subject}`
    : "Portfolio Contact Form Submission";

  // ── Email that lands in YOUR Gmail inbox ──────────────────
  const toOwner = {
    from:     `"Portfolio Contact" <${process.env.GMAIL_USER}>`,
    to:       process.env.GMAIL_USER,        // → athithyanadhi00@gmail.com
    replyTo:  email,                          // reply goes directly to sender
    subject:  mailSubject,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px;">
        <h2 style="margin:0 0 20px;color:#0d0d0d;border-bottom:2px solid #c8410a;padding-bottom:10px;">
          📬 New Portfolio Message
        </h2>
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:8px 0;color:#6b6560;font-size:13px;width:90px;vertical-align:top;">FROM</td>
            <td style="padding:8px 0;color:#0d0d0d;font-weight:600;">${name}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6b6560;font-size:13px;vertical-align:top;">EMAIL</td>
            <td style="padding:8px 0;"><a href="mailto:${email}" style="color:#c8410a;">${email}</a></td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6b6560;font-size:13px;vertical-align:top;">SUBJECT</td>
            <td style="padding:8px 0;color:#0d0d0d;">${subject || "—"}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6b6560;font-size:13px;vertical-align:top;">MESSAGE</td>
            <td style="padding:8px 0;color:#0d0d0d;line-height:1.7;white-space:pre-wrap;">${message}</td>
          </tr>
        </table>
        <p style="margin:24px 0 0;font-size:12px;color:#9ca3af;">
          Sent from your portfolio contact form • Hit reply to respond directly to ${name}
        </p>
      </div>
    `,
  };

  // ── Auto-reply to the person who filled the form ──────────
  const toSender = {
    from:    `"Athithyan P" <${process.env.GMAIL_USER}>`,
    to:      email,
    subject: "Thanks for reaching out — I'll get back to you soon!",
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px;">
        <h2 style="margin:0 0 20px;color:#0d0d0d;border-bottom:2px solid #c8410a;padding-bottom:10px;">
          Hey ${name}! 👋
        </h2>
        <p style="color:#6b6560;line-height:1.75;">
          Thanks for getting in touch! I've received your message and will reply within 24 hours.
        </p>
        <div style="background:#f7f3ed;border-left:3px solid #c8410a;padding:16px 20px;margin:20px 0;border-radius:0 6px 6px 0;">
          <p style="margin:0;color:#0d0d0d;font-style:italic;white-space:pre-wrap;">"${message}"</p>
        </div>
        <p style="color:#6b6560;line-height:1.75;">
          In the meantime, feel free to check out my work or connect with me:
        </p>
        <p style="margin:20px 0 0;color:#9ca3af;font-size:12px;">
          — Athithyan P &nbsp;|&nbsp; AI & Full-Stack Developer &nbsp;|&nbsp; Tiruppur, Tamil Nadu
        </p>
      </div>
    `,
  };

  try {
    // Send both emails in parallel
    await Promise.all([
      transporter.sendMail(toOwner),
      transporter.sendMail(toSender),
    ]);

    console.log(`📧  Email received from ${name} <${email}>`);
    res.json({ success: true });
  } catch (err) {
    console.error("❌  sendMail error:", err.message);
    res.status(500).json({ success: false, error: "Failed to send email. Please try again." });
  }
});

// ── Fallback: serve index.html for any unmatched route ─────
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ── Start server ───────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀  Portfolio running at http://localhost:${PORT}`);
});
