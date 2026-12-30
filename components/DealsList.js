"use client";

import { useState } from "react";
import { deals } from "../data/deals";
import NavIcon from "./NavIcon";
import PriceCoin from "./PriceCoin";
import { VibeIcon } from "./VibeList";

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

      <ul className="place-list">
        {visibleDeals.map((deal) => (
          <li className="place-card" key={deal.id}>
            <div className="place-row">
              <VibeIcon name={deal.category} />
              <div>
                <h2 className="place">{deal.name}</h2>
                <p>
                  {deal.category}, {deal.miles} miles away
                </p>
              </div>
              <PriceCoin price={deal.price} size={52} />
            </div>
            <p className="deal">
              <NavIcon name="deals" />
              {deal.deal}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}