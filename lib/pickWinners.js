// Adds up everyone's rankings. Budgets are never part of this.

import { getMaxPicks } from "./rankingRules";
import { likesVibe } from "./vibes";

// A made-up vote for a sample friend: ideas with areas and vibes they like
// come first.
// Real friends would send in their own ranking instead.
export function sampleRanking(friend, ideas) {
  const likes = (idea) =>
    Number(likesVibe(friend, idea)) +
    Number(friend.areas.includes(idea.area));
  return [...ideas]
    .sort((a, b) => likes(b) - likes(a) || a.id - b.id)
    .slice(0, getMaxPicks(ideas.length))
    .map((idea) => idea.id);
}

// Each ranking is a list of idea ids, favorite first.
// When people rank five, 1st place gets 5 points, then 4, 3, 2 and 1.
// When they rank three, it's 3, 2 and 1. Ideas someone left out get 0.
export function pickWinners(rankings, ideaIds) {
  const mostPoints = getMaxPicks(ideaIds.length);
  const getPoints = (ranking, id) =>
    ranking.includes(id) ? mostPoints - ranking.indexOf(id) : 0;

  const scores = ideaIds.map((id) => ({
    id,
    points: rankings.reduce(
      (total, ranking) => total + getPoints(ranking, id),
      0
    ),
    firsts: rankings.filter((ranking) => ranking[0] === id).length,
  }));

  // Most points wins. If points are tied, more first places wins.
  scores.sort((a, b) => b.points - a.points || b.firsts - a.firsts);

  // Ideas that are still tied after that share a place, so they can both win.
  const isTied = (a, b) => a.points === b.points && a.firsts === b.firsts;

  // Points stay on the server, because they could hint at who voted for what.
  // Ideas nobody picked are left out, so no one sees that theirs got nothing.
  return scores
    .filter((score) => score.points > 0)
    .map((score) => ({
      id: score.id,
      place: scores.findIndex((other) => isTied(other, score)) + 1,
    }));
}
