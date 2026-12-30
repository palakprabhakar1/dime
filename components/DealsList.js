"use client";

import { useState } from "react";
import { deals } from "../data/deals";
import { getPlace } from "../lib/places";
import { getVibes } from "../lib/vibes";
import NavIcon from "./NavIcon";
import PlacePage from "./PlacePage";
import PriceCoin from "./PriceCoin";
import { VibeIcon, vibeNames } from "./VibeList";

const categories = ["All", ...vibeNames];

// Each deal, together with the place it's from.
const dealsWithPlaces = deals.map((deal) => ({
  ...deal,
  place: getPlace(deal.placeId),
}));

export default function DealsList() {
  // Remembers which button was clicked. It starts on "All".
  const [selected, setSelected] = useState("All");
  // The place whose page is open.
  const [openId, setOpenId] = useState(null);

  // Keeps only the deals that match the selected button.
  const visibleDeals = dealsWithPlaces.filter(
    (deal) => selected === "All" || getVibes(deal.place).includes(selected)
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
              <VibeIcon name={deal.place.vibe} />
              <div>
                <h2 className="place">
                  {/* The button covers the whole card, so you can tap anywhere. */}
                  <button
                    type="button"
                    className="card-button"
                    aria-haspopup="dialog"
                    onClick={() => setOpenId(deal.placeId)}
                  >
                    {deal.place.name}
                  </button>
                </h2>
                <p>
                  {deal.place.vibe}, {deal.miles} miles away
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

      {openId !== null && (
        <PlacePage placeId={openId} onClose={() => setOpenId(null)} />
      )}
    </>
  );
}
