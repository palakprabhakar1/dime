"use client";

import { showDate, showTime } from "../lib/format";
import Calendar from "./Calendar";

// Times are counted in hours from midnight, so 13.5 means 1:30 PM.
// Going past 24 means after midnight: 26 is 2 AM the next morning.
const FIRST_TIME = 8;
const LAST_TIME = 26;

// Every half hour from FIRST_TIME to LAST_TIME.
const times = [];
for (let time = FIRST_TIME; time <= LAST_TIME; time += 0.5) times.push(time);

// Finds an empty hour for a new range: later in the day first, then earlier.
function findFreeHour(ranges) {
  const latestEnd = Math.max(...ranges.map((range) => range.end));
  const starts = times.filter((time) => time + 1 <= LAST_TIME);
  const isFree = (start) =>
    ranges.every((range) => start + 1 <= range.start || start >= range.end);

  return (
    starts.find((start) => start >= latestEnd + 1 && isFree(start)) ??
    starts.find(isFree)
  );
}

export default function DayTimes({ days, setDays }) {
  // Tapping a day adds it. Tapping it again takes it off, along with its times.
  function toggleDay(date) {
    if (days.some((day) => day.date === date)) return removeDay(date);

    const newDay = { date, ranges: [{ id: 1, start: 12, end: 17 }] };
    // Keeps the days in calendar order.
    setDays([...days, newDay].sort((a, b) => a.date.localeCompare(b.date)));
  }

  function removeDay(date) {
    setDays(days.filter((day) => day.date !== date));
  }

  // Swaps in a new list of ranges for one day and leaves the others alone.
  function setRanges(date, ranges) {
    setDays(days.map((day) => (day.date === date ? { ...day, ranges } : day)));
  }

  function addRange(day) {
    const start = findFreeHour(day.ranges);
    const id = Math.max(...day.ranges.map((range) => range.id)) + 1;
    setRanges(day.date, [...day.ranges, { id, start, end: start + 1 }]);
  }

  function changeRange(day, id, change) {
    setRanges(
      day.date,
      day.ranges.map((range) => {
        if (range.id !== id) return range;
        const next = { ...range, ...change };
        // If the start moves past the end, push the end later too.
        if (next.end <= next.start) {
          next.end = Math.min(next.start + 1, LAST_TIME);
        }
        return next;
      })
    );
  }

  return (
    <div className="card">
      <h2>When are you free?</h2>
      <p>Tap each day that works, then pick the times you can make it.</p>

      <Calendar picked={days.map((day) => day.date)} onToggle={toggleDay} />

      {days.map((day) => {
        const name = showDate(day.date);
        return (
          <section className="day" key={day.date} aria-label={name}>
            <div className="day-top">
              <h3>{name}</h3>
              <button
                type="button"
                className="text-button"
                aria-label={`Remove ${name}`}
                onClick={() => removeDay(day.date)}
              >
                Remove day
              </button>
            </div>

            {day.ranges.map((range, index) => (
              <div className="range" key={range.id}>
                <select
                  aria-label={`${name}, time ${index + 1}, from`}
                  value={range.start}
                  onChange={(event) =>
                    changeRange(day, range.id, { start: Number(event.target.value) })
                  }
                >
                  {times
                    .filter((time) => time < LAST_TIME)
                    .map((time) => (
                      <option key={time} value={time}>
                        {showTime(time)}
                      </option>
                    ))}
                </select>
                <span>to</span>
                <select
                  aria-label={`${name}, time ${index + 1}, to`}
                  value={range.end}
                  onChange={(event) =>
                    changeRange(day, range.id, { end: Number(event.target.value) })
                  }
                >
                  {times
                    .filter((time) => time > range.start)
                    .map((time) => (
                      <option key={time} value={time}>
                        {showTime(time)}
                      </option>
                    ))}
                </select>
                {day.ranges.length > 1 && (
                  <button
                    type="button"
                    className="text-button"
                    aria-label={`Remove ${name}, time ${index + 1}`}
                    onClick={() =>
                      setRanges(
                        day.date,
                        day.ranges.filter((other) => other.id !== range.id)
                      )
                    }
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}

            {findFreeHour(day.ranges) !== undefined && (
              <button
                type="button"
                className="text-button"
                aria-label={`Add another time on ${name}`}
                onClick={() => addRange(day)}
              >
                + Add another time
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
}
