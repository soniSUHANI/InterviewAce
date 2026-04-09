function cleanText(text) {
  if (!text) return "";
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
}

function getKeywordMatch(transcript, keywords = []) {
  const text = cleanText(transcript);
  let matchCount = 0;
  keywords.forEach(keyword => {
    if (text.includes(keyword.toLowerCase())) matchCount++;
  });
  return matchCount;
}

function getRelevanceScore(matchCount, totalKeywords) {
  if (!totalKeywords) return 0;
  return Math.round((matchCount / totalKeywords) * 100);
}

function getRelevanceFeedback(score) {
  if (score >= 80) return "Excellent answer relevance — you covered the key points.";
  if (score >= 60) return "Good answer but could be more targeted to the question.";
  if (score >= 40) return "Partially relevant. Try to address the core of the question.";
  return "Answer seems off-topic. Make sure you're addressing the question directly.";
}

module.exports = { getKeywordMatch, getRelevanceScore, getRelevanceFeedback };