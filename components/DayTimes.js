"use client";

import { useState } from "react";

// Times are counted in hours from midnight, so 13.5 means 1:30 PM.
// Going past 24 means after midnight: 26 is 2 AM the next morning.
const FIRST_TIME = 8;
const LAST_TIME = 26;

// Every half hour from FIRST_TIME to LAST_TIME.
const times = [];
for (let time = FIRST_TIME; time <= LAST_TIME; time += 0.5) times.push(time);

function showTime(time) {
  const hour = Math.floor(time) % 24;
  const minutes = time % 1 === 0 ? "00" : "30";
  return `${hour % 12 || 12}:${minutes} ${hour < 12 ? "AM" : "PM"}`;
}

// Turns "2026-12-26" into "Sat, Dec 26".
function showDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

// Today's date in the same "2026-12-26" style the date picker uses.
function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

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
  const [pickedDate, setPickedDate] = useState("");
  const [message, setMessage] = useState("");

  function addDay() {
    if (!pickedDate) return setMessage("Pick a day first.");
    if (pickedDate < getToday()) return setMessage("Pick today or a later day.");
    if (days.some((day) => day.date === pickedDate)) {
      return setMessage(`${showDate(pickedDate)} is already on your list.`);
    }

    const newDay = { date: pickedDate, ranges: [{ id: 1, start: 12, end: 17 }] };
    // Keeps the days in calendar order.
    setDays([...days, newDay].sort((a, b) => a.date.localeCompare(b.date)));
    setMessage(`Added ${showDate(pickedDate)}.`);
    setPickedDate("");
  }

  function removeDay(date) {
    setDays(days.filter((day) => day.date !== date));
    setMessage(`Removed ${showDate(date)}.`);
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
      <p>Add each day that works, then the times you can make it.</p>

      <div className="add-day">
        <label htmlFor="day">Day</label>
        <input
          id="day"
          type="date"
          value={pickedDate}
          onChange={(event) => setPickedDate(event.target.value)}
        />
        <button type="button" className="small-button" onClick={addDay}>
          Add day
        </button>
      </div>
      <p role="status">{message}</p>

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
