// Badge definitions — id, name, icon, description, check(stats) → bool
const BADGE_DEFS = [
  {
    id: "first_interview",
    name: "First Interview",
    icon: "🎙️",
    desc: "Completed your very first interview session",
    check: (s) => s.totalSessions >= 1,
  },
  {
    id: "perfect_score",
    name: "Perfect Score",
    icon: "💯",
    desc: "Scored 100 in any single question",
    check: (s) => s.hasPerfectScore,
  },
  {
    id: "on_fire",
    name: "On Fire",
    icon: "🔥",
    desc: "Maintained a 3-day practice streak",
    check: (s) => s.streak >= 3,
  },
  {
    id: "week_warrior",
    name: "Week Warrior",
    icon: "📅",
    desc: "Practiced 7 days in a row",
    check: (s) => s.streak >= 7,
  },
  {
    id: "fluent_speaker",
    name: "Fluent Speaker",
    icon: "🗣️",
    desc: "Achieved 90+ fluency score in a session",
    check: (s) => s.maxFluency >= 90,
  },
  {
    id: "sharp_mind",
    name: "Sharp Mind",
    icon: "🧠",
    desc: "Achieved 85+ average score across 5+ sessions",
    check: (s) => s.totalSessions >= 5 && s.avgScore >= 85,
  },
  {
    id: "all_rounder",
    name: "All-Rounder",
    icon: "🌟",
    desc: "Practiced in 5 or more different roles",
    check: (s) => s.uniqueRoles >= 5,
  },
  {
    id: "speed_demon",
    name: "Speed Demon",
    icon: "⚡",
    desc: "Spoke at 150+ WPM in a session",
    check: (s) => s.maxWPM >= 150,
  },
  {
    id: "wordsmith",
    name: "Wordsmith",
    icon: "📝",
    desc: "Spoken 5,000 total words across all sessions",
    check: (s) => s.totalWords >= 5000,
  },
  {
    id: "dedicated",
    name: "Dedicated",
    icon: "🏅",
    desc: "Completed 20 or more practice sessions",
    check: (s) => s.totalSessions >= 20,
  },
];

/**
 * Given user stats, return array of badge ids the user has NOW earned.
 * stats: { totalSessions, avgScore, streak, hasPerfectScore, maxFluency,
 *           uniqueRoles, maxWPM, totalWords }
 */
function computeNewBadges(stats, existingBadgeIds = []) {
  return BADGE_DEFS.filter(
    (b) => !existingBadgeIds.includes(b.id) && b.check(stats)
  );
}

module.exports = { BADGE_DEFS, computeNewBadges };