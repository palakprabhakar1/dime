// Reads opening hours written like "Mon-Thu 10am-2am; Sat noon-4pm, 5pm-8pm; Sun closed".
// Times come back as hours from midnight, so 13.5 is 1:30 PM and 26 is 2 AM the
// next morning, the same as everywhere else in Dime.

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function readTime(text) {
  if (text === "noon") return 12;
  if (text === "midnight") return 24;
  const [, hour, minutes = "0", half] = text.match(/^(\d+)(?::(\d+))?(am|pm)$/);
  return (hour % 12) + (half === "pm" ? 12 : 0) + minutes / 60;
}

// "Fri-Mon" means Friday through Monday, so it can go past the end of the week.
function includesDay(days, weekday) {
  if (days === "Daily") return true;
  return days.split(", ").some((part) => {
    const [first, last = first] = part
      .split("-")
      .map((name) => dayNames.indexOf(name));
    return (weekday - first + 7) % 7 <= (last - first + 7) % 7;
  });
}

// Splits the text into rows like { days: "Mon-Thu", times: "10am-2am" }.
function readRows(text) {
  return text.split("; ").map((row) => {
    const [, days, times] = row.match(/^((?:[A-Z][a-z]+[-, ]*)+) (.+)$/);
    return { days, times };
  });
}

// The hours that apply on a date like "2027-01-19", or null if we don't know.
function getHours(place, date) {
  const { hours, laterHours } = place;
  return laterHours && date >= laterHours.from ? laterHours.hours : hours;
}

// When a place is open on a date, like [{ start: 12, end: 16 }]. It's empty if
// the place is closed or we don't know. Rounded to half hours, so Dime never
// suggests a time when the place is shut.
export function getOpenTimes(place, date) {
  const hours = getHours(place, date);
  const { closed } = place;
  if (!hours || (closed && date >= closed.from && date <= closed.to)) return [];

  const [year, month, day] = date.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const row = readRows(hours).find(({ days }) => includesDay(days, weekday));
  if (!row || row.times === "closed") return [];

  return row.times.split(", ").map((range) => {
    const [start, end] = range.split("-").map(readTime);
    const lastTime = end <= start ? end + 24 : end; // Open past midnight.
    return { start: Math.ceil(start * 2) / 2, end: Math.floor(lastTime * 2) / 2 };
  });
}

// The hours as rows people can read, like ["Mon-Thu", "10 AM to 2 AM"].
export function showHours(place, date) {
  const hours = getHours(place, date);
  if (!hours) return [];
  return readRows(hours).map(({ days, times }) => [
    days === "Daily" ? "Every day" : days.replace("-", " to "),
    times === "closed"
      ? "Closed"
      : times
          .replaceAll("-", " to ")
          .replaceAll(", ", " and ")
          .replace(/(\d)(am|pm)/g, (match, digit, half) => `${digit} ${half.toUpperCase()}`),
  ]);
}
