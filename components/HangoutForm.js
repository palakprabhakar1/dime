"use client";

import { useState } from "react";
import DayTimes from "./DayTimes";

// Change this one number to raise or lower the biggest budget allowed.
const MAX_BUDGET = 100;

// To add an area, add it to this list.
const areas = ["Northside", "Southside", "Downtown", "Elmwood"];

export default function HangoutForm() {
  // The real budget: always a whole number from 0 to MAX_BUDGET.
  const [budget, setBudget] = useState(20);
  // What is in the typing box right now. It can be blank while someone types.
  const [typed, setTyped] = useState("20");
  // True when any price is fine, so this person never lowers the group's limit.
  const [noPreference, setNoPreference] = useState(false);

  // The days you are free, each with its own list of time ranges.
  const [days, setDays] = useState([]);

  // The areas you picked. It starts empty, so nothing is chosen for you.
  const [pickedAreas, setPickedAreas] = useState([]);

  const tooHigh = Number(typed) > MAX_BUDGET;

  function handleSlide(event) {
    setBudget(Number(event.target.value));
    setTyped(event.target.value);
  }

  function handleType(event) {
    const text = event.target.value.replace("$", "").trim();
    // Ignore anything that isn't a number, like letters or a minus sign.
    if (!/^\d*\.?\d*$/.test(text)) return;

    setTyped(text);
    // Cents are rounded down, so Dime never goes over what was typed.
    if (/\d/.test(text)) {
      setBudget(Math.min(Math.floor(Number(text)), MAX_BUDGET));
    }
  }

  // When typing is finished, show the budget Dime will actually use.
  function finishTyping() {
    setTyped(String(budget));
  }

  // Clicking an area adds it to your list. Clicking it again takes it off.
  function toggleArea(name) {
    setPickedAreas(
      pickedAreas.includes(name)
        ? pickedAreas.filter((picked) => picked !== name)
        : [...pickedAreas, name]
    );
  }

  function handleSubmit(event) {
    // Stops Enter from reloading the page. "Create hangout" comes in step 5.
    event.preventDefault();
    finishTyping();
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <div className="card">
        <div className="budget-top">
          <h2>
            {noPreference ? (
              "Your max budget"
            ) : (
              <label htmlFor="budget">Your max budget</label>
            )}
          </h2>
          <span className="badge">Only you see this</span>
        </div>

        {/* The dollar amount is hidden when there is no preference. */}
        {!noPreference && (
          <>
            <div className="budget-amount">
              <span aria-hidden="true">$</span>
              <input
                id="budget"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={typed}
                aria-describedby="budget-hint budget-privacy"
                onChange={handleType}
                onBlur={finishTyping}
              />
            </div>
            <p id="budget-hint" role="status">
              {tooHigh
                ? `The most you can set is $${MAX_BUDGET}.`
                : "Type an amount or use the slider."}
            </p>

            <input
              className="slider"
              type="range"
              min="0"
              max={MAX_BUDGET}
              value={budget}
              aria-label="Max budget slider"
              aria-valuetext={`$${budget}`}
              onChange={handleSlide}
            />
            <div className="slider-ends" aria-hidden="true">
              <span>$0</span>
              <span>${MAX_BUDGET}</span>
            </div>
          </>
        )}

        <label className="check">
          <input
            type="checkbox"
            checked={noPreference}
            onChange={(event) => setNoPreference(event.target.checked)}
          />
          No budget preference
        </label>
        {noPreference && <p>Any price works for you.</p>}

        <p className="note" id="budget-privacy">
          Dime never shows anyone&apos;s budget or the group&apos;s limit.
        </p>
      </div>

      <DayTimes days={days} setDays={setDays} />

      <div className="card">
        <h2 id="area-title">Where do you want to go?</h2>
        <p>Pick any that work.</p>
        <div className="filters" role="group" aria-labelledby="area-title">
          {areas.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={pickedAreas.includes(name)}
              onClick={() => toggleArea(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
