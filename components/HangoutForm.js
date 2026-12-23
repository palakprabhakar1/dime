"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { findIdeas } from "../app/hangout/actions";
import DayTimes from "./DayTimes";
import IdeaList from "./IdeaList";
import PickMany from "./PickMany";

// Change this one number to raise or lower the biggest budget allowed.
const MAX_BUDGET = 100;

// To add an area or a vibe, add it to its list.
const areas = ["Northside", "Southside", "Downtown", "Elmwood"];
const vibes = ["Quick eats", "Outdoors", "Entertainment", "Dine out", "Activities"];

export default function HangoutForm() {
  // The real budget: always a whole number from 0 to MAX_BUDGET.
  const [budget, setBudget] = useState(20);
  // What is in the typing box right now. It can be blank while someone types.
  const [typed, setTyped] = useState("20");
  // True when any price is fine, so this person never lowers the group's limit.
  const [noPreference, setNoPreference] = useState(false);

  // The days you are free, each with its own list of time ranges.
  const [days, setDays] = useState([]);

  // The areas and vibes you picked. They start empty, so nothing is chosen for you.
  const [pickedAreas, setPickedAreas] = useState([]);
  const [pickedVibes, setPickedVibes] = useState([]);

  // The ideas that came back, plus the answers they were made for.
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const resultArea = useRef(null);
  // Points at the "Almost there" pop-up, so we can open and close it.
  const popup = useRef(null);

  const answers = {
    budget: noPreference ? null : budget,
    days,
    areas: pickedAreas,
    vibes: pickedVibes,
  };
  // Old ideas disappear when you change an answer, so they never look current.
  const answersKey = JSON.stringify(answers);
  const showIdeas = result?.answersKey === answersKey;

  // Everything still needed. Budget isn't here because it always has a value.
  const missing = [];
  if (days.length === 0) missing.push("Add at least one day you're free.");
  if (pickedAreas.length === 0) missing.push("Pick at least one area.");
  if (pickedVibes.length === 0) missing.push("Pick at least one vibe.");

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

  // Pressing Enter in the budget box finishes typing.
  function handleBudgetKey(event) {
    if (event.key === "Enter") finishTyping();
  }

  async function handleCreate() {
    if (missing.length > 0) {
      popup.current.showModal();
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const ideas = await findIdeas(answers);
      // flushSync shows the ideas right away, so we can then scroll to them.
      flushSync(() => setResult({ ideas, answersKey }));
      resultArea.current.scrollIntoView({ block: "start" });
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setIsLoading(false);
  }

  return (
    <form className="stack" onSubmit={(event) => event.preventDefault()}>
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
                onKeyDown={handleBudgetKey}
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

      <PickMany
        title="Where do you want to go?"
        options={areas}
        picked={pickedAreas}
        setPicked={setPickedAreas}
      />
      <PickMany
        title="What's the vibe?"
        options={vibes}
        picked={pickedVibes}
        setPicked={setPickedVibes}
      />

      <div>
        <div role="status" className="form-status">
          {error && <p className="note">{error}</p>}
        </div>
        <button
          type="button"
          className="button"
          disabled={isLoading}
          onClick={handleCreate}
        >
          {isLoading ? "Finding ideas..." : "Create hangout"}
        </button>
      </div>

      <div className="stack ideas" ref={resultArea} aria-live="polite">
        {showIdeas && <IdeaList ideas={result.ideas} />}
      </div>

      <dialog ref={popup} className="popup" aria-labelledby="popup-title">
        <div className="popup-top">
          <h2 id="popup-title">Almost there</h2>
          <button
            type="button"
            className="text-button"
            aria-label="Close"
            onClick={() => popup.current.close()}
          >
            ✕
          </button>
        </div>
        <ul>
          {missing.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </dialog>
    </form>
  );
}
