const mongoose = require("mongoose");

const InterviewResultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  role: String,
  totalQuestions: Number,
  attempted: Number,
  averageScore: Number,
  metrics: {
    confidence: Number,
    fluency: Number,
    relevancy: Number
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("InterviewResult", InterviewResultSchema);