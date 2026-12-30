// Turns stored values into words people can read. Any page can use these.

// Times are counted in hours from midnight, so 13.5 means 1:30 PM.
// Going past 24 means after midnight: 26 is 2 AM the next morning.
export function showTime(time) {
  const hour = Math.floor(time) % 24;
  const minutes = time % 1 === 0 ? "00" : "30";
  return `${hour % 12 || 12}:${minutes} ${hour < 12 ? "AM" : "PM"}`;
}

// A shorter way to show a time range, like "5 to 10 PM" or "11:30 AM to 2 PM".
export function showRange(start, end) {
  const from = showTime(start).replace(":00", "");
  const to = showTime(end).replace(":00", "");
  // Say AM or PM once when both are the same.
  const isSame = from.slice(-2) === to.slice(-2);
  return `${isSame ? from.slice(0, -3) : from} to ${to}`;
}

// Turns a date into text like "2026-12-26", which is how Dime stores days.
export function toDateText(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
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
  if (typeof price === "string") return price; // A range, like "$15 to $17".
  if (price === 0) return "Free";
  if (Number.isInteger(price)) return `$${price}`;
  return `$${price.toFixed(2)}`;
}
