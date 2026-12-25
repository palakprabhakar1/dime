import { showDate, showTime } from "../lib/format";
import PriceCoin from "./PriceCoin";

// One hangout plan. Anything between the tags goes at the bottom of the card.
export default function PlanCard({ plan, className = "card boxed", children }) {
  return (
    <div className={className}>
      <div className="place-row">
        <div>
          <h2 className="place">{plan.name}</h2>
          <p className="tags">
            {plan.vibe} in {plan.area}
          </p>
          <p>{plan.about}</p>
        </div>
        <PriceCoin price={plan.price} each />
      </div>
      <dl className="plan-details">
        <dt>Day</dt>
        <dd>{showDate(plan.date)}</dd>
        <dt>Time</dt>
        <dd>
          {showTime(plan.start)} to {showTime(plan.end)}
        </dd>
      </dl>
      {children}
    </div>
  );
}
