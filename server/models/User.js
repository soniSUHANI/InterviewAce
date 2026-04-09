const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, unique: true, lowercase: true, trim: true },
  password: { type: String },
  avatar:   { type: String, default: "" },
  // streak
  streak:         { type: Number, default: 0 },
  lastPracticed:  { type: Date, default: null },
  // badges array — each { id, name, icon, earnedAt }
  badges: [
    {
      id:       String,
      name:     String,
      icon:     String,
      earnedAt: { type: Date, default: Date.now }
    }
  ],
  // settings
  preferredLanguage: { type: String, default: "en-US" },
  timerDuration:     { type: Number, default: 120 }, // seconds
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);