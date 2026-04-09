const mongoose = require("mongoose");

const QuestionSchema = new mongoose.Schema({
  role: {
    type: String,
    required: true
  },
  questionText: {
    type: String,
    required: true
  },
  keywords: [
    {
      type: String
    }
  ],
  difficulty: {
    type: String,
    default: "medium"
  }
});

module.exports = mongoose.model("Question", QuestionSchema);
