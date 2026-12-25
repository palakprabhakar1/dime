"use client";

import { useState } from "react";
import { deals } from "../data/deals";
import PriceCoin from "./PriceCoin";

const categories = ["All", "Quick eats", "Dine out", "Entertainment", "Activities"];

export default function DealsList() {
  // Remembers which button was clicked. It starts on "All".
  const [selected, setSelected] = useState("All");

  // Keeps only the deals that match the selected button.
  const visibleDeals = deals.filter(
    (deal) => selected === "All" || deal.category === selected
  );

  return (
    <>
      <div className="filters" role="group" aria-label="Filter by category">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={selected === category}
            onClick={() => setSelected(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {visibleDeals.map((deal) => (
        <div className="card" key={deal.id}>
          <div className="place-row">
            <div>
              <h2 className="place">{deal.name}</h2>
              <p className="tags">{deal.category}</p>
              <p>{deal.deal}</p>
              <p>{deal.miles} miles away</p>
            </div>
            <PriceCoin price={deal.price} />
          </div>
        </div>
      ))}
    </>
  );
}