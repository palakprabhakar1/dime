// The matching rules. This only runs on the server, and it hands back ideas
// only: never a budget, the group's limit, or how many ideas cost too much.

import { MAX_IDEAS } from "./rankingRules";
import { likesVibe } from "./vibes";

const SHORTEST_HANGOUT = 1; // hours

function isWeekend(date) {
  const [year, month, day] = date.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return weekday === 0 || weekday === 6;
}

// Finds the first time everyone is free while the place is open.
function findTime(idea, days, friends) {
  for (const { date, ranges } of days) {
    const friendTimes = friends.map((friend) =>
      isWeekend(date) ? friend.weekend : friend.weekday
    );
    const inOrder = [...ranges].sort((a, b) => a.start - b.start);

    for (const range of inOrder) {
      const start = Math.max(range.start, idea.opens, ...friendTimes.map((t) => t.start));
      const end = Math.min(range.end, idea.closes, ...friendTimes.map((t) => t.end));
      if (end - start >= SHORTEST_HANGOUT) return { date, start, end };
    }
  }
  return null;
}

export function pickIdeas({ answers, friends, ideas }) {
  // The lowest budget in the group. "No preference" (null) is skipped.
  const budgets = [answers.budget, ...friends.map((friend) => friend.budget)];
  const limit = Math.min(...budgets.filter((budget) => budget !== null));

  // Everyone counts the same, including the person planning.
  const people = [answers, ...friends];
  const countVibe = (idea) =>
    people.filter((person) => likesVibe(person, idea)).length;
  const countArea = (idea) =>
    people.filter((person) => person.areas.includes(idea.area)).length;
  const countLikes = (idea) => countVibe(idea) + countArea(idea);

  return ideas
    .filter((idea) => idea.price <= limit)
    // Someone has to want the area, and someone has to want the vibe.
    .filter((idea) => countArea(idea) > 0 && countVibe(idea) > 0)
    .map((idea) => ({ idea, time: findTime(idea, answers.days, friends) }))
    .filter(({ time }) => time !== null)
    .sort((a, b) => countLikes(b.idea) - countLikes(a.idea))
    .slice(0, MAX_IDEAS)
    .map(({ idea, time }) => ({
      id: idea.id,
      name: idea.name,
      about: idea.about,
      vibe: idea.vibe,
      alsoVibes: idea.alsoVibes,
      area: idea.area,
      price: idea.price,
      ...time,
    }));
}
