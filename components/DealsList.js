"use client";

import { useState } from "react";
import { deals } from "../data/deals";

const categories = ["All", "Quick eats", "Dine out", "Entertainment", "Activities"];

function showPrice(price) {
  if (price === 0) return "Free";
  if (Number.isInteger(price)) return `$${price}`;
  return `$${price.toFixed(2)}`;
}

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
          <h2>{deal.name}</h2>
          <p>{deal.deal}</p>
          <p>
            {showPrice(deal.price)} · {deal.miles} miles · {deal.category}
          </p>
        </div>
      ))}
    </>
  );
}