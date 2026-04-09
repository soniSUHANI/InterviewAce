const FILLER_WORDS = [
  "um", "uh", "like", "you know", "basically",
  "actually", "so", "okay", "right", "literally", "kind of", "sort of"
];

function getWordCount(text) {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).length;
}

function countFillerWords(text) {
  if (!text) return 0;
  const lower = text.toLowerCase();
  let count = 0;
  FILLER_WORDS.forEach(word => {
    const matches = lower.match(new RegExp(`\\b${word}\\b`, "g"));
    if (matches) count += matches.length;
  });
  return count;
}

function getSpeakingSpeed(wordCount, durationSeconds = 60) {
  if (!wordCount || !durationSeconds) return 0;
  return Math.round((wordCount / durationSeconds) * 60);
}

function getSentenceCount(text) {
  if (!text) return 0;
  return (text.match(/[.!?]+/g) || []).length || 1;
}

function getAvgSentenceLength(text) {
  const words = getWordCount(text);
  const sentences = getSentenceCount(text);
  return Math.round(words / sentences);
}

function generateScore(wordCount, fillerCount, speed) {
  let score = 100;
  if (wordCount < 40) score -= 20;
  else if (wordCount > 200) score -= 5;

  if (fillerCount > 10) score -= 20;
  else if (fillerCount > 5) score -= fillerCount * 2;
  else if (fillerCount > 3) score -= 8;

  if (speed < 90) score -= 10;
  else if (speed > 180) score -= 10;

  return Math.max(score, 30);
}

function generateFeedback(wordCount, fillerCount, speed) {
  const parts = [];

  if (wordCount < 40) {
    parts.push("Try to elaborate more — aim for at least 40-50 words in your answer.");
  } else if (wordCount > 200) {
    parts.push("Good depth! Make sure you stay focused and concise.");
  } else {
    parts.push("Good answer length.");
  }

  if (fillerCount === 0) {
    parts.push("Excellent fluency — no filler words detected.");
  } else if (fillerCount <= 3) {
    parts.push(`Minor filler word usage (${fillerCount} detected). Keep practicing to reduce further.`);
  } else {
    parts.push(`${fillerCount} filler words detected. Practice pausing instead of using fillers.`);
  }

  if (speed < 90) {
    parts.push("You're speaking a bit slowly. Try to maintain a natural pace.");
  } else if (speed > 180) {
    parts.push("You're speaking too fast. Slow down to improve clarity.");
  } else {
    parts.push("Your speaking pace is good.");
  }

  return parts.join(" ");
}

function analyzeSpeech(transcript, durationSeconds = 60) {
  const wordCount = getWordCount(transcript);
  const fillerCount = countFillerWords(transcript);
  const speakingSpeed = getSpeakingSpeed(wordCount, durationSeconds);
  const avgSentenceLength = getAvgSentenceLength(transcript);
  const score = generateScore(wordCount, fillerCount, speakingSpeed);
  const feedback = generateFeedback(wordCount, fillerCount, speakingSpeed);

  // Fluency: inverse of filler ratio
  const fillerRatio = wordCount > 0 ? fillerCount / wordCount : 0;
  const fluency = Math.max(0, Math.round(100 - fillerRatio * 200));

  // Confidence proxy: longer sentences + good speed = confident
  const confidence = Math.min(
    100,
    Math.round(
      (avgSentenceLength > 8 ? 70 : avgSentenceLength * 8) +
      (speakingSpeed >= 90 && speakingSpeed <= 180 ? 30 : 15)
    )
  );

  return {
    wordCount,
    fillerCount,
    speakingSpeed,
    avgSentenceLength,
    score,
    feedback,
    fluency,
    confidence
  };
}

module.exports = analyzeSpeech;