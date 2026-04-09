const express  = require("express");
const router   = express.Router();
const auth     = require("../middleware/authMiddleware");
const User     = require("../models/User");
const Response = require("../models/Response");
const { BADGE_DEFS, computeNewBadges } = require("../utils/badges");

// GET /api/user/profile
router.get("/profile", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PUT /api/user/settings  — update timerDuration, preferredLanguage, name
router.put("/settings", auth, async (req, res) => {
  try {
    const { timerDuration, preferredLanguage, name } = req.body;
    const update = {};
    if (timerDuration)      update.timerDuration      = Number(timerDuration);
    if (preferredLanguage)  update.preferredLanguage  = preferredLanguage;
    if (name)               update.name               = name.trim();
    const user = await User.findByIdAndUpdate(req.user.id, update, { new: true }).select("-password");
    res.json(user);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/user/update-streak  — called after each completed session
router.post("/update-streak", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const now  = new Date();
    const last = user.lastPracticed ? new Date(user.lastPracticed) : null;

    let streak = user.streak || 0;
    if (!last) {
      streak = 1;
    } else {
      const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));
      if (diffDays === 0) {
        // same day, no change
      } else if (diffDays === 1) {
        streak += 1;          // consecutive day
      } else {
        streak = 1;           // streak broken
      }
    }

    user.streak        = streak;
    user.lastPracticed = now;

    // Check for new badges
    const responses = await Response.find({ userId: req.user.id });
    const roles     = [...new Set(responses.map(r => r.role))];
    const stats = {
      totalSessions:  responses.length,
      avgScore:       Math.round(responses.reduce((s,r) => s+(r.score||0), 0) / Math.max(responses.length,1)),
      streak,
      hasPerfectScore: responses.some(r => r.score >= 100),
      maxFluency:      Math.max(0, ...responses.map(r => r.fluency || 0)),
      uniqueRoles:     roles.length,
      maxWPM:          Math.max(0, ...responses.map(r => r.speakingSpeed || 0)),
      totalWords:      responses.reduce((s,r) => s+(r.wordCount||0), 0),
    };

    const existingIds = user.badges.map(b => b.id);
    const newBadges   = computeNewBadges(stats, existingIds);
    newBadges.forEach(b => user.badges.push({ id: b.id, name: b.name, icon: b.icon, earnedAt: new Date() }));

    await user.save();
    res.json({ streak, newBadges: newBadges.map(b => ({ id:b.id, name:b.name, icon:b.icon })) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/user/badges
router.get("/badges", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("badges streak lastPracticed");
    // Merge with definitions for full info
    const all = BADGE_DEFS.map(def => {
      const earned = user.badges.find(b => b.id === def.id);
      return { ...def, earned: !!earned, earnedAt: earned?.earnedAt || null };
    });
    res.json({ badges: all, streak: user.streak, lastPracticed: user.lastPracticed });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;