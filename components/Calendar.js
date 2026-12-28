"use client";

import { startTransition, useEffect, useState } from "react";
import { showDate, toDateText } from "../lib/format";

// How many weeks ahead people can plan.
const WEEKS = 8;
const LOADING = Array(7).fill(null);

// The seven days of one week. Week 0 starts today.
function getWeek(today, week) {
  return LOADING.map((_, index) => {
    const date = new Date(today);
    date.setDate(date.getDate() + week * 7 + index);
    return date;
  });
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m9.5 6 6 6-6 6" />
    </svg>
  );
}

// One week of days to tap on and off. "picked" is a list of dates like
// "2026-12-26", and onToggle gets the date someone tapped.
export default function Calendar({ picked, onToggle }) {
  // null means the page is still loading: only your browser knows your date.
  const [today, setToday] = useState(null);
  const [week, setWeek] = useState(0);

  useEffect(() => {
    startTransition(() => setToday(new Date()));
  }, []);

  // While loading, empty days hold the space so nothing jumps.
  const days = today ? getWeek(today, week) : LOADING;
  const show = (date, options) => date.toLocaleDateString("en-US", options);
  const monthAndDay = { month: "short", day: "numeric" };

  return (
    <div className="calendar">
      <div className="week">
        <button
          type="button"
          className="back"
          aria-label="Earlier week"
          disabled={!today || week === 0}
          onClick={() => setWeek(week - 1)}
        >
          <Arrow />
        </button>
        <span role="status">
          {today && `${show(days[0], monthAndDay)} to ${show(days[6], monthAndDay)}`}
        </span>
        <button
          type="button"
          aria-label="Later week"
          disabled={!today || week === WEEKS - 1}
          onClick={() => setWeek(week + 1)}
        >
          <Arrow />
        </button>
      </div>

      <div className="week-days" role="group" aria-label="Days you're free">
        {days.map((day, index) => {
          if (!day) {
            return (
              <button key={index} type="button" disabled>
                <span>&nbsp;</span>
                <b />
              </button>
            );
          }
          const date = toDateText(day);
          return (
            <button
              key={date}
              type="button"
              aria-label={showDate(date)}
              aria-pressed={picked.includes(date)}
              onClick={() => onToggle(date)}
            >
              <span>{show(day, { weekday: "short" })}</span>
              <b>{day.getDate()}</b>
            </button>
          );
        })}
      </div>
    </div>
  );
}
