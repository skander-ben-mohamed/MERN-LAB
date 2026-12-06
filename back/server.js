require("dotenv").config(); // Session 9: loads GEMINI_API_KEY, MONGODB_URI, JWT_SECRET from .env

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

const articleRoutes = require("./routes/articleRouter");
const userRoutes = require("./routes/userRouter");
const aiRoutes = require("./routes/aiRouter");

const app = express();
const PORT = process.env.PORT || 5000;

// Session 9 - Dynamic CORS whitelist: localhost in dev, Vercel domain in production
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(null, false); // refuse the origin: browser blocks it, no server error
    },
  }),
);
app.use(express.json());

// Routers (mounted under /api)
app.use("/api/articles", articleRoutes);
app.use("/api/users", userRoutes);
app.use("/api/ai", aiRoutes);

// Session 9 - Readiness probe checked by Render on every deployment
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    database: process.env.MONGODB_URI
      ? mongoose.connection.readyState === 1
        ? "connected"
        : "connecting"
      : "memory-demo",
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

app.get("/", (req, res) => {
  res.json({ message: "Hello , I am the blog API" });
});

app.get("/about", (req, res) => {
  res.json({
    name: "Blog API",
    student: "Skander Ben Mohamed",
    version: "1.0.0",
  });
});

app.post("/contact", (req, res) => {
  const { email, message } = req.body;

  if (!email || !message) {
    return res.status(400).json({ error: "Email and message are required" });
  }

  res.json({ message: "Thank you, your message has been received" });
});

(async () => {
  try {
    await connectDB(process.env.MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`MERN server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Critical server startup error :", err.message);
    process.exit(1);
  }
})();
