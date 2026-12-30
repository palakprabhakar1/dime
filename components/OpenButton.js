import { showDealLine } from "../lib/deals";
import { showDate, showRange } from "../lib/format";
import { VibeIcon } from "./VibeList";

// The short version of a plan. On Profile it shows or hides the details, which
// are in the element whose id is "controls". Without "controls", it opens the
// place's page instead.
export default function OpenButton({ plan, isOpen, controls, onClick }) {
  return (
    <button
      type="button"
      className="rank-open"
      aria-expanded={controls ? isOpen : undefined}
      aria-controls={controls}
      aria-haspopup={controls ? undefined : "dialog"}
      onClick={onClick}
    >
      <VibeIcon name={plan.vibe} />
      <span className="rank-words">
        <span className="place">{plan.name}</span>
        <span className="when">
          {plan.vibe}
          <span className="comma">, </span>
          <span className="time">
            {showDate(plan.date)}, {showRange(plan.start, plan.end)}
          </span>
        </span>
        {plan.deal && <span className="deal-line">{showDealLine(plan.deal)}</span>}
        {!controls && plan.reason && <span className="reason">{plan.reason}</span>}
      </span>
      {controls && (
        <svg className="chevron" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      )}
    </button>
  );
}
