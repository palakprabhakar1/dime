import { showDate, showPrice, showTime } from "../lib/format";

// One hangout plan. Anything between the tags goes at the bottom of the card.
export default function PlanCard({ plan, className = "card", children }) {
  return (
    <div className={className}>
      <h2>{plan.name}</h2>
      <p>{plan.about}</p>
      <dl className="plan-details">
        <dt>Day</dt>
        <dd>{showDate(plan.date)}</dd>
        <dt>Time</dt>
        <dd>
          {showTime(plan.start)} to {showTime(plan.end)}
        </dd>
        <dt>Area</dt>
        <dd>{plan.area}</dd>
        <dt>Vibe</dt>
        <dd>{plan.vibe}</dd>
        <dt>Per person</dt>
        <dd>{showPrice(plan.price)}</dd>
      </dl>
      {children}
    </div>
  );
}
