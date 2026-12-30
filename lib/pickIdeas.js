// The matching rules. This only runs on the server, and it hands back ideas
// only: never a budget, the group's limit, or how many ideas cost too much.

import { areas } from "./areas";
import { getGroupPrices, isOn } from "./deals";
import { getOpenTimes } from "./hours";
import { MAX_IDEAS } from "./rankingRules";
import { getVibes, likesVibe } from "./vibes";

const SHORTEST_HANGOUT = 1; // hours

function isWeekend(date) {
  const [year, month, day] = date.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return weekday === 0 || weekday === 6;
}

// Finds the first time everyone is free while the place is open, and not before
// "from".
function findTime(idea, days, friends, from = 0) {
  for (const { date, ranges } of days) {
    const friendTimes = friends.map((friend) =>
      isWeekend(date) ? friend.weekend : friend.weekday
    );
    const inOrder = [...ranges].sort((a, b) => a.start - b.start);

    for (const range of inOrder) {
      const free = {
        start: Math.max(range.start, ...friendTimes.map((t) => t.start)),
        end: Math.min(range.end, ...friendTimes.map((t) => t.end)),
      };
      for (const open of getOpenTimes(idea, date)) {
        const start = Math.max(free.start, open.start, from);
        const end = Math.min(free.end, open.end);
        if (end - start < SHORTEST_HANGOUT) continue;
        // True when the place's own hours don't cut your time short.
        const isOpenThroughout = start === free.start && end === free.end;
        return { date, start, end, isOpenThroughout };
      }
    }
  }
  return null;
}

// Finds the lowest price that works for the whole group on a day they're all
// free. This looks at every price before anyone's budget comes into it, so the
// day Dime picks never hints at what someone can spend.
function findPriceAndTime(idea, days, friends, today) {
  for (const { price, deal } of getGroupPrices(idea, today)) {
    const daysItsOn = deal ? days.filter(({ date }) => isOn(deal, date)) : days;
    const time = findTime(idea, daysItsOn, friends, deal?.from);
    if (time) return { price, deal, time };
  }
  return null; // Closed, or we don't know the price.
}

// Puts a list in a random order, so the same places don't always come first.
function shuffle(list) {
  return list
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}

// Takes the most popular matches, but each time a vibe is used, its next place
// drops back one spot. That way one popular vibe can't fill the whole list.
function pickMix(matches, countLikes) {
  const picked = [];
  const left = shuffle(matches);
  const getScore = ({ idea }) =>
    countLikes(idea) - picked.filter((other) => other.idea.vibe === idea.vibe).length;

  while (picked.length < MAX_IDEAS && left.length > 0) {
    const best = left.reduce((a, b) => (getScore(b) > getScore(a) ? b : a));
    picked.push(best);
    left.splice(left.indexOf(best), 1);
  }
  // The most popular still come first.
  return picked.sort((a, b) => countLikes(b.idea) - countLikes(a.idea));
}

// One line on why an idea is in the list. Never mention price or budgets here,
// not even as a hint.
function getReason(idea, people, isOpenThroughout) {
  const isMost = (count) => count * 2 > people.length;
  const say = (count, word) =>
    count === people.length
      ? `Everyone picked ${word}`
      : `${count} of ${people.length} picked ${word}`;

  // The place's most popular vibe in this group.
  const [vibe, vibeCount] = getVibes(idea)
    .map((name) => [
      name,
      people.filter((person) => person.vibes.includes(name)).length,
    ])
    .sort((a, b) => b[1] - a[1])[0];
  const areaCount = people.filter((person) =>
    person.areas.includes(idea.area)
  ).length;

  if (isMost(vibeCount)) return say(vibeCount, vibe);
  // With only one area, everyone "picked" it, so it says nothing.
  if (areas.length > 1 && isMost(areaCount)) return say(areaCount, idea.area);
  if (isOpenThroughout) return "Open the whole time you're all free";
  return `Someone picked ${vibe}`;
}

export function pickIdeas({ answers, friends, ideas, today }) {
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

  const matches = ideas
    // Someone has to want the area, and someone has to want the vibe.
    .filter((idea) => countArea(idea) > 0 && countVibe(idea) > 0)
    .map((idea) => ({ idea, ...findPriceAndTime(idea, answers.days, friends, today) }))
    .filter(({ time, price }) => time && price <= limit);

  return pickMix(matches, countLikes)
    .map(({ idea, price, deal, time: { isOpenThroughout, ...time } }) => ({
      id: idea.id,
      name: idea.name,
      about: idea.about,
      vibe: idea.vibe,
      alsoVibes: idea.alsoVibes,
      area: idea.area,
      address: idea.address,
      price,
      deal: deal && { usual: idea.price, until: deal.ends },
      browse: idea.browse,
      reason: getReason(idea, people, isOpenThroughout),
      ...time,
    }));
}
