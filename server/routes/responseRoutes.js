const express  = require("express");
const router   = express.Router();
const Response = require("../models/Response");
const User     = require("../models/User");
const auth     = require("../middleware/authMiddleware");
const analyzeSpeech = require("../utils/analyzeSpeech");
const { getKeywordMatch, getRelevanceScore, getRelevanceFeedback } = require("../utils/answerRelevance");
const { computeNewBadges } = require("../utils/badges");
const Question = require("../models/Question");

// ── POST /api/responses/bulk ────────────────────────────────────────
router.post("/bulk", auth, async (req, res) => {
  try {
    const { answers, role } = req.body;
    if (!Array.isArray(answers) || !answers.length)
      return res.status(400).json({ error: "answers array is required" });

    const saved = [];
    for (const a of answers) {
      const { questionId, transcript, durationSeconds, questionText } = a;
      const safe = (transcript || "").trim() || "[No answer given]";
      const metrics = analyzeSpeech(safe, durationSeconds || 60);

      let relevanceScore = 0, relevanceFeedback = "";
      if (questionId) {
        const q = await Question.findById(questionId).catch(() => null);
        if (q?.keywords?.length) {
          const mc = getKeywordMatch(safe, q.keywords);
          relevanceScore    = getRelevanceScore(mc, q.keywords.length);
          relevanceFeedback = getRelevanceFeedback(relevanceScore);
        }
      }

      const doc = await new Response({
        userId: req.user.id, role,
        questionId: questionId || undefined,
        transcript: safe,
        score: metrics.score, wordCount: metrics.wordCount,
        fillerCount: metrics.fillerCount, speakingSpeed: metrics.speakingSpeed,
        fluency: metrics.fluency, confidence: metrics.confidence,
        relevanceScore, feedback: metrics.feedback, relevanceFeedback,
        durationSeconds: durationSeconds || 60,
      }).save();

      saved.push({ questionText, transcript: safe,
        metrics: { ...metrics, relevanceScore, relevanceFeedback } });
    }

    // ── Update streak + check badges ──────────────────────────────
    const user = await User.findById(req.user.id);
    const now  = new Date();
    const last = user.lastPracticed ? new Date(user.lastPracticed) : null;
    let streak = user.streak || 0;
    if (!last) { streak = 1; }
    else {
      const d = Math.floor((now - last) / 86400000);
      if (d === 0) { /* same day */ }
      else if (d === 1) { streak += 1; }
      else { streak = 1; }
    }
    user.streak = streak; user.lastPracticed = now;

    const allR = await Response.find({ userId: req.user.id });
    const stats = {
      totalSessions:  allR.length,
      avgScore:       Math.round(allR.reduce((s,r)=>s+(r.score||0),0)/Math.max(allR.length,1)),
      streak,
      hasPerfectScore: allR.some(r=>r.score>=100),
      maxFluency:      Math.max(0,...allR.map(r=>r.fluency||0)),
      uniqueRoles:     [...new Set(allR.map(r=>r.role))].length,
      maxWPM:          Math.max(0,...allR.map(r=>r.speakingSpeed||0)),
      totalWords:      allR.reduce((s,r)=>s+(r.wordCount||0),0),
    };
    const newBadges = computeNewBadges(stats, user.badges.map(b=>b.id));
    newBadges.forEach(b => user.badges.push({ id:b.id, name:b.name, icon:b.icon, earnedAt:new Date() }));
    await user.save();

    // ── Aggregate ─────────────────────────────────────────────────
    const avg = k => Math.round(saved.reduce((s,r)=>s+(r.metrics[k]||0),0)/saved.length);
    res.status(201).json({
      message: "Interview saved",
      streak, newBadges: newBadges.map(b=>({id:b.id,name:b.name,icon:b.icon})),
      aggregate: {
        totalQuestions: saved.length,
        avgScore:       avg("score"),    avgFluency:  avg("fluency"),
        avgConfidence:  avg("confidence"), avgRelevance: avg("relevanceScore"),
        totalWords:     saved.reduce((s,r)=>s+r.metrics.wordCount,0),
        totalFillers:   saved.reduce((s,r)=>s+r.metrics.fillerCount,0),
        avgWPM:         avg("speakingSpeed"),
        perQuestion:    saved,
      },
    });
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// ── GET /api/responses ──────────────────────────────────────────────
router.get("/", auth, async (req, res) => {
  try {
    const { role, limit=20, page=1 } = req.query;
    const filter = { userId: req.user.id };
    if (role) filter.role = role;
    const responses = await Response.find(filter)
      .populate("questionId","questionText")
      .sort({ createdAt: -1 })
      .limit(Number(limit)).skip((Number(page)-1)*Number(limit));
    const total = await Response.countDocuments(filter);
    res.json({ responses, total, page:Number(page), limit:Number(limit) });
  } catch (err) { res.status(500).json({ error: "Error fetching responses" }); }
});

// ── DELETE /api/responses/:id ───────────────────────────────────────
router.delete("/:id", auth, async (req, res) => {
  try {
    const r = await Response.findOne({ _id: req.params.id, userId: req.user.id });
    if (!r) return res.status(404).json({ error: "Not found" });
    await r.deleteOne();
    res.json({ message: "Deleted" });
  } catch (err) { res.status(500).json({ error: "Error deleting" }); }
});

module.exports = router;