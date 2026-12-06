const express = require("express");
const rateLimit = require("express-rate-limit");
const { protect } = require("../middlewares/authMiddleware");
const { genererBrouillon, resumerArticle, TONES } = require("../services/geminiService");

const router = express.Router();

// Challenge 2 - Quota protection: max 10 Gemini draft requests per minute per IP
const draftLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many AI requests, please retry in a minute." },
});

// 1. POST /api/ai/draft (JWT required + rate limited)
router.post("/draft", draftLimiter, protect, async (req, res) => {
  const { titre, ton = "Academic" } = req.body;

  if (!titre || titre.trim().length < 3) {
    return res.status(400).json({ message: "Title required (min 3 chars)." });
  }
  if (!TONES[ton]) {
    return res.status(400).json({ message: `Unknown tone. Use: ${Object.keys(TONES).join(", ")}` });
  }

  try {
    const brouillon = await genererBrouillon(titre.trim(), ton);
    res.status(200).json({ brouillon });
  } catch (err) {
    console.error("Gemini draft error:", err.message);
    res.status(502).json({ message: "Gemini generation failed." });
  }
});

// 2. POST /api/ai/summarize (3-point structured JSON used by ArticleDetail.jsx)
router.post("/summarize", async (req, res) => {
  const { titre, contenu } = req.body;

  if (!contenu || contenu.trim().length < 30) {
    return res.status(400).json({ message: "Content too short to summarize." });
  }

  try {
    const synthese = await resumerArticle(titre || "MERN Article", contenu.trim());
    res.status(200).json(synthese);
  } catch (err) {
    console.error("Gemini summary error:", err.message);
    res.status(502).json({ message: "Gemini summary failed." });
  }
});

module.exports = router;
