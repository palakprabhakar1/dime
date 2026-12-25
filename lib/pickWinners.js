// Adds up everyone's rankings. Budgets are never part of this.

// A made-up vote for a sample friend: ideas with vibes they like come first.
// Real friends would send in their own ranking instead.
export function sampleRanking(friend, ideas) {
  const likes = (idea) => (friend.vibes.includes(idea.vibe) ? 1 : 0);
  return [...ideas]
    .sort((a, b) => likes(b) - likes(a) || a.id - b.id)
    .map((idea) => idea.id);
}

// Each ranking is a list of idea ids, favorite first.
// With three ideas, 1st place gets 3 points, 2nd gets 2, and 3rd gets 1.
export function pickWinners(rankings) {
  const scores = rankings[0].map((id) => ({
    id,
    points: rankings.reduce(
      (total, ranking) => total + ranking.length - ranking.indexOf(id),
      0
    ),
    firsts: rankings.filter((ranking) => ranking[0] === id).length,
  }));

  // Most points wins. If points are tied, more first places wins.
  scores.sort((a, b) => b.points - a.points || b.firsts - a.firsts);

  // Still tied after that? Then they all win.
  const winners = scores
    .filter(
      (score) =>
        score.points === scores[0].points && score.firsts === scores[0].firsts
    )
    .map((score) => score.id);

  return { winners, scores: scores.map(({ id, points }) => ({ id, points })) };
}
