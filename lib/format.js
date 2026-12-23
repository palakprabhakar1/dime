// Turns stored values into words people can read. Any page can use these.

// Times are counted in hours from midnight, so 13.5 means 1:30 PM.
// Going past 24 means after midnight: 26 is 2 AM the next morning.
export function showTime(time) {
  const hour = Math.floor(time) % 24;
  const minutes = time % 1 === 0 ? "00" : "30";
  return `${hour % 12 || 12}:${minutes} ${hour < 12 ? "AM" : "PM"}`;
}

// Turns "2026-12-26" into "Sat, Dec 26".
export function showDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function showPrice(price) {
  if (price === 0) return "Free";
  if (Number.isInteger(price)) return `$${price}`;
  return `$${price.toFixed(2)}`;
}
