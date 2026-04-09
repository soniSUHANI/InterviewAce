const express = require("express");
const router = express.Router();
const Response = require("../models/Response");
const auth = require("../middleware/authMiddleware");

router.get("/", auth, async (req, res) => {
  try {
    const responses = await Response.find({ userId: req.user.id }).sort({ createdAt: 1 });

    if (!responses.length) {
      return res.json({
        totalAttempts: 0,
        totalResponses: 0,
        avgScore: 0,
        avgRelevance: 0,
        avgFluency: 0,
        avgConfidence: 0,
        bestScore: 0,
        totalWords: 0,
        scoreTrend: [],
        lastAttempt: null
      });
    }

    const total = responses.length;
    const avg = (key) =>
      Math.round(responses.reduce((sum, r) => sum + (r[key] || 0), 0) / total);

    const bestScore = Math.max(...responses.map(r => r.score || 0));
    const totalWords = responses.reduce((sum, r) => sum + (r.wordCount || 0), 0);

    const scoreTrend = responses.map(r => ({
      date: new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      score: r.score || 0
    }));

    const lastAttempt = responses[responses.length - 1]?.createdAt;

    res.json({
      totalAttempts: total,
      totalResponses: total,
      avgScore: avg("score"),
      avgRelevance: avg("relevanceScore"),
      avgFluency: avg("fluency"),
      avgConfidence: avg("confidence"),
      bestScore,
      totalWords,
      scoreTrend,
      lastAttempt
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;