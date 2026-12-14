import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import { Resend } from "resend";
import rateLimit from "express-rate-limit";
import {
  categories,
  isProjectCategory,
  classifyContact,
} from "./contactClassification.js";

dotenv.config();

const app = express();

// Helps express-rate-limit identify the visitor's IP
app.set("trust proxy", 1);

const resend = new Resend(process.env.RESEND_API_KEY);

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

app.use(cors());
app.use(bodyParser.json());

app.post("/contact", contactLimiter, async (req, res) => {
  console.log("📩 Contact form received");

  // --------------------------------------------------
  // REQUEST BODY VALIDATION
  // --------------------------------------------------

  if (
    !req.body ||
    typeof req.body !== "object" ||
    Array.isArray(req.body)
  ) {
    return res.status(400).json({
      success: false,
      error: "Invalid request",
    });
  }

  const {
    name,
    email,
    message,
    website,
    category = "general",
  } = req.body;

  // --------------------------------------------------
  // HONEYPOT
  // --------------------------------------------------

  if (typeof website === "string" && website.trim() !== "") {
    console.log("🤖 Honeypot triggered - likely a bot");

    return res.status(200).json({
      success: true,
    });
  }

  // --------------------------------------------------
  // REQUIRED FIELDS + TYPE VALIDATION
  // --------------------------------------------------

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !message.trim()
  ) {
    console.log("❌ Invalid or missing contact form fields");

    return res.status(400).json({
      success: false,
      error: "Invalid or missing fields",
    });
  }

  // --------------------------------------------------
  // EMAIL VALIDATION
  // --------------------------------------------------

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email.trim())) {
    console.log("❌ Invalid email address");

    return res.status(400).json({
      success: false,
      error: "Invalid email address",
    });
  }

  // --------------------------------------------------
  // MESSAGE VALIDATION
  // --------------------------------------------------

  if (message.trim().length < 10 || message.length > 5000) {
    console.log("❌ Invalid message length");

    return res.status(400).json({
      success: false,
      error: "Invalid message",
    });
  }

  // --------------------------------------------------
  // CATEGORY + CONTACT VALIDATION
  // --------------------------------------------------

  if (
    !isProjectCategory(category) ||
    name.trim().length > 120 ||
    email.trim().length > 254 ||
    /[\r\n]/.test(name) ||
    /[\r\n]/.test(email)
  ) {
    return res.status(400).json({
      success: false,
      error: "Invalid contact information",
    });
  }

  // --------------------------------------------------
  // CLASSIFY INQUIRY
  // --------------------------------------------------

  const classification = classifyContact(category, message);

  console.log("Inquiry classification:", classification.type);
  console.log("Classification reason:", classification.reason);

  // --------------------------------------------------
  // SEND EMAIL WITH RESEND
  // --------------------------------------------------

  try {
    console.log("Attempting to send email with Resend...");

    const { data, error } = await resend.emails.send({
      from: "MMC Website <website@mmcprintpackaging.com>",
      to: ["matt@mmcprintpackaging.com"],
      reply_to: email.trim(),

      subject: classification.subject,

      text: [
        `Name: ${name.trim()}`,
        `Email: ${email.trim()}`,
        `Category: ${categories[category]}`,
        `Classification: ${classification.type}`,
        `Review reason: ${classification.reason}`,
        "",
        "Message:",
        message.trim(),
      ].join("\n"),
    });

    // Handle Resend API errors
    if (error) {
      console.error("❌ Resend error:", error);

      return res.status(502).json({
        success: false,
        error: "Failed to send email",
      });
    }

    console.log("✅ Email sent successfully:", data?.id);

    return res.status(200).json({
      success: true,
      message: "Email sent successfully",
      id: data?.id,
    });

  } catch (err) {
    console.error("❌ Contact route exception:", err);

    return res.status(500).json({
      success: false,
      error: "Failed to send email",
    });
  }
});

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
