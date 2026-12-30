"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { findIdeas } from "../app/hangout/actions";
import { areas } from "../lib/areas";
import DayTimes from "./DayTimes";
import { useIdeas } from "./IdeasContext";
import PickMany from "./PickMany";
import VibeList, { vibeNames } from "./VibeList";
import YourPicks from "./YourPicks";

// Change this one number to raise or lower the biggest budget allowed.
const MAX_BUDGET = 100;

// There's nothing to ask when Dime only has one area. Areas are in lib/areas.js.
const asksArea = areas.length > 1;

export default function HangoutForm() {
  // The real budget: always a whole number from 0 to MAX_BUDGET.
  const [budget, setBudget] = useState(20);
  // What is in the typing box right now. It can be blank while someone types.
  const [typed, setTyped] = useState("20");
  // True when any price is fine, so this person never lowers the group's limit.
  const [noPreference, setNoPreference] = useState(false);

  // The days you are free, each with its own list of time ranges.
  const [days, setDays] = useState([]);

  // The areas and vibes you picked. They start empty, so nothing is chosen for you,
  // unless there is only one area.
  const [pickedAreas, setPickedAreas] = useState(asksArea ? [] : areas);
  const [pickedVibes, setPickedVibes] = useState([]);

  // Hands the ideas to the next screen, and takes you there.
  const { startRanking } = useIdeas();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  // Points at the "Almost there" pop-up, so we can open and close it.
  const popup = useRef(null);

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
      const answers = {
        budget: noPreference ? null : budget,
        days,
        areas: pickedAreas,
        vibes: pickedVibes,
      };
      startRanking(await findIdeas(answers), answers);
      router.push("/hangout/ideas");
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setIsLoading(false);
  }

  return (
    <form className="hangout-form" onSubmit={(event) => event.preventDefault()}>
      <div className="cards">
        <div className="card">
          <div className="budget-top">
            <h2>Your max budget</h2>
            <span className="badge">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
                <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
              </svg>
              Only you see this
            </span>
          </div>
          <p id="budget-hint">
            Everything you&apos;d pay there, with tax. Tip and getting
            there aren&apos;t included.
          </p>

          {/* The dollar amount is hidden when there is no preference. */}
          {!noPreference && (
            <>
              {/* A label, so tapping anywhere in the box starts typing. */}
              <label className="budget-amount">
                <span aria-hidden="true">$</span>
                <input
                  id="budget"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={typed}
                  aria-label="Your max budget"
                  aria-describedby="budget-hint budget-privacy"
                  onChange={handleType}
                  onBlur={finishTyping}
                  onKeyDown={handleBudgetKey}
                />
              </label>
              <p role="status">
                {tooHigh && `The most you can set is $${MAX_BUDGET}.`}
              </p>

              <input
                className="slider"
                type="range"
                min="0"
                max={MAX_BUDGET}
                value={budget}
                // Tells the CSS how much of the line to color in, from 0 to 1.
                style={{ "--filled": budget / MAX_BUDGET }}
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
        </div>

        <DayTimes days={days} setDays={setDays} />

        {asksArea && (
          <PickMany
            title="Where do you want to go?"
            options={areas}
            picked={pickedAreas}
            setPicked={setPickedAreas}
          />
        )}
        <VibeList picked={pickedVibes} setPicked={setPickedVibes} />
      </div>

      {/* Lists always show in the same order, not the order you tapped them. */}
      <YourPicks
        budget={noPreference ? null : budget}
        days={days}
        areas={asksArea ? areas.filter((area) => pickedAreas.includes(area)) : null}
        vibes={vibeNames.filter((vibe) => pickedVibes.includes(vibe))}
      >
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
      </YourPicks>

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
