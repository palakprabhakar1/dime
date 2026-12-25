"use server";

// "use server" means this runs on the server, not in anyone's browser.
import { pickIdeas } from "../../lib/pickIdeas";
import { pickWinners, sampleRanking } from "../../lib/pickWinners";
import { sampleFriends } from "../../data/sampleFriends";
import { sampleIdeas } from "../../data/sampleIdeas";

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

export async function findIdeas(answers) {
  if (!isValid(answers)) throw new Error("Those answers don't look right.");
  return pickIdeas({ answers, friends: sampleFriends, ideas: sampleIdeas });
}

// Takes your ranking (idea ids, favorite first) and adds your friends' votes.
export async function findWinners(ranking) {
  const isRanking =
    Array.isArray(ranking) && ranking.length >= 1 && ranking.length <= 3;
  const ideas = isRanking
    ? sampleIdeas.filter((idea) => ranking.includes(idea.id))
    : [];
  // This also catches repeated ids and ids that don't exist.
  if (!isRanking || ideas.length !== ranking.length) {
    throw new Error("That ranking doesn't look right.");
  }

  const friendRankings = sampleFriends.map((friend) =>
    sampleRanking(friend, ideas)
  );
  return pickWinners([ranking, ...friendRankings]);
}
