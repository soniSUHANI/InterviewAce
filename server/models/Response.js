const mongoose = require("mongoose");

const ResponseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    role: {
      type: String,
      required: true
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question"
    },
    transcript: {
      type: String,
      required: true
    },
    durationSeconds: Number,
    score: { type: Number, default: 0 },
    wordCount: { type: Number, default: 0 },
    fillerCount: { type: Number, default: 0 },
    speakingSpeed: { type: Number, default: 0 },
    fluency: { type: Number, default: 0 },
    confidence: { type: Number, default: 0 },
    relevanceScore: { type: Number, default: 0 },
    feedback: String,
    relevanceFeedback: String
  },
  { timestamps: true }
);

module.exports = mongoose.model("Response", ResponseSchema);
