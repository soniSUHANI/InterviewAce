const express = require("express");
const router = express.Router();
const Question = require("../models/Question");
const auth = require("../middleware/authMiddleware");

// POST /api/questions/add — add a new question (admin use)
router.post("/add", async (req, res) => {
  try {
    const { role, questionText, keywords, difficulty } = req.body;

    if (!role || !questionText) {
      return res.status(400).json({ error: "Role and questionText are required" });
    }

    const question = new Question({
      role: role.toLowerCase(),
      questionText,
      keywords: keywords || [],
      difficulty: difficulty || "medium"
    });

    await question.save();
    res.status(201).json({ message: "Question added successfully", question });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/questions/:role — get questions for a role
router.get("/:role", async (req, res) => {
  try {
    const role = req.params.role.toLowerCase();
    const { difficulty, limit = 10 } = req.query;

    const filter = { role };
    if (difficulty) filter.difficulty = difficulty;

    const questions = await Question.find(filter)
      .limit(Number(limit))
      .select("-__v");

    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;