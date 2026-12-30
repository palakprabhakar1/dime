import { showDealLine } from "../lib/deals";
import { showDate, showRange } from "../lib/format";
import PlaceButton from "./PlaceButton";
import PriceCoin from "./PriceCoin";

// The winning plan, drawn as a ticket. Anything between the tags goes on the
// tear-off end, next to the price.
export default function Ticket({ plan, children }) {
  const facts = [
    ["Day", showDate(plan.date)],
    ["Time", showRange(plan.start, plan.end)],
    ["Where", plan.address ?? plan.area],
    ["Vibe", plan.vibe],
  ];

  return (
    <div className="ticket">
      <div className="ticket-main">
        <h2 className="place">{plan.name}</h2>
        <p>{plan.about}</p>
        {plan.deal && <p className="deal-line">{showDealLine(plan.deal)}</p>}
        <dl>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <PlaceButton plan={plan} />
      </div>
      <div className="ticket-end">
        <PriceCoin price={plan.price} browse={plan.browse} size={88} each />
        {children}
      </div>
    </div>
  );
}
