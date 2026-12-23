import { deals } from "../../data/deals";

export const metadata = { title: "Deals | Dime" };

export default function DealsPage() {
  return (
    <div className="stack">
      <h1>Deals near campus</h1>
      <p className="note">These are sample deals, not real offers.</p>

      {deals.map((deal) => (
        <div className="card" key={deal.id}>
          <h2>{deal.name}</h2>
          <p>{deal.deal}</p>
          <p>
            {deal.price === 0 ? "Free" : `$${deal.price}`} · {deal.miles} miles
            · {deal.category}
          </p>
        </div>
      ))}
    </div>
  );
}