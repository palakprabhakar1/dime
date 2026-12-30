"use server";

// "use server" means this runs on the server, not in anyone's browser.
import { pickIdeas } from "../../lib/pickIdeas";
import { pickWinners, sampleRanking } from "../../lib/pickWinners";
import { MAX_IDEAS, MAX_SWAPS, getMaxPicks } from "../../lib/rankingRules";
import { sampleFriends } from "../../data/sampleFriends";
import { places } from "../../data/places";

// Today in Berkeley, like "2026-12-29". The server may be in another time zone.
function getBerkeleyDate() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
}

// Never trust what a browser sends: check it has the shape we expect.
function isValid(answers) {
  const isTime = (time) => Number.isFinite(time) && time >= 0 && time <= 26;
  const isTextList = (list) =>
    Array.isArray(list) &&
    list.length <= 20 &&
    list.every((item) => typeof item === "string");
  const isDay = (day) =>
    /^\d{4,6}-\d{2}-\d{2}$/.test(day?.date) &&
    Array.isArray(day.ranges) &&
    day.ranges.length <= 20 &&
    day.ranges.every((range) => isTime(range?.start) && isTime(range?.end));

  return (
    (answers?.budget === null ||
      (Number.isFinite(answers?.budget) && answers.budget >= 0)) &&
    Array.isArray(answers.days) &&
    answers.days.length <= 60 &&
    answers.days.every(isDay) &&
    isTextList(answers.areas) &&
    isTextList(answers.vibes)
  );
}

// "seenIds" are ideas the group has already seen, so they don't come back.
export async function findIdeas(answers, seenIds = []) {
  if (!isValid(answers)) throw new Error("Those answers don't look right.");
  if (!Array.isArray(seenIds) || seenIds.length > MAX_IDEAS * MAX_SWAPS) {
    throw new Error("Those ideas don't look right.");
  }
  return pickIdeas({
    answers,
    friends: sampleFriends,
    today: getBerkeleyDate(),
    ideas: places.filter((idea) => !seenIds.includes(idea.id)),
  });
}

// Takes your ranking (idea ids, favorite first) and every idea your group saw,
// then adds your friends' votes.
export async function findWinners(ranking, ideaIds) {
  const isIdList = (list, most) =>
    Array.isArray(list) &&
    list.length >= 1 &&
    list.length <= most &&
    new Set(list).size === list.length; // No repeats.

  const ideas = isIdList(ideaIds, MAX_IDEAS)
    ? places.filter((idea) => ideaIds.includes(idea.id))
    : [];
  const isValidRanking =
    ideas.length > 0 &&
    ideas.length === ideaIds.length && // Every id is a real idea.
    isIdList(ranking, getMaxPicks(ideas.length)) &&
    ranking.length === getMaxPicks(ideas.length) &&
    ranking.every((id) => ideaIds.includes(id));
  if (!isValidRanking) throw new Error("That ranking doesn't look right.");

  const friendRankings = sampleFriends.map((friend) =>
    sampleRanking(friend, ideas)
  );
  return pickWinners([ranking, ...friendRankings], ideaIds);
}
