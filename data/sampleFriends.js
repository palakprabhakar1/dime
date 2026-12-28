// Made-up sample friends, not real people.
// "server-only" stops these budgets from ever being sent to a browser.
import "server-only";

// A budget of null means no budget preference.
// finishesFirst means they are done ranking before you are.
// Times are hours from midnight, so 23 is 11 PM and 26 is 2 AM the next morning.
export const sampleFriends = [
  {
    name: "User 1",
    budget: 15,
    weekday: { start: 15, end: 23 },
    weekend: { start: 10, end: 24 },
    areas: ["Southside", "Downtown"],
    vibes: ["Quick eats", "Outdoors"],
    finishesFirst: true,
  },
  {
    name: "User 2",
    budget: 30,
    weekday: { start: 12, end: 24 },
    weekend: { start: 11, end: 26 },
    areas: ["Downtown", "Elmwood"],
    vibes: ["Entertainment", "Outdoors", "Activities"],
    finishesFirst: false,
  },
];
