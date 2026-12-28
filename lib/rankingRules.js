// The numbers behind ranking. The browser and the server both use these.

// The most ideas a group sees at once.
export const MAX_IDEAS = 8;

// How many favorites each person ranks: 5 from a long list,
// 3 from a short one, or everything when there are only 1 or 2.
export function getMaxPicks(ideaCount) {
  return ideaCount > 5 ? 5 : Math.min(3, ideaCount);
}
