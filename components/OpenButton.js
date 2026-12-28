import { showDate, showRange } from "../lib/format";

// The short version of a plan. Tap it to show or hide the details, which are
// in the element whose id is "controls".
export default function OpenButton({ plan, isOpen, controls, onClick }) {
  return (
    <button
      type="button"
      className="rank-open"
      aria-expanded={isOpen}
      aria-controls={controls}
      onClick={onClick}
    >
      <span className="rank-words">
        <span className="place">{plan.name}</span>
        <span className="when">
          {plan.area}
          <span className="comma">, </span>
          <span className="time">
            {showDate(plan.date)}, {showRange(plan.start, plan.end)}
          </span>
        </span>
      </span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
  );
}
