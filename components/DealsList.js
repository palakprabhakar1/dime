"use client";

import { useState } from "react";
import { getCurrentDeals, getNextDay, showReopening, showUsual, showWhen } from "../lib/deals";
import { showWalk } from "../lib/map";
import { getPlace } from "../lib/places";
import { getVibes } from "../lib/vibes";
import NavIcon from "./NavIcon";
import PlacePage from "./PlacePage";
import PriceCoin from "./PriceCoin";
import { useToday } from "./useToday";
import { VibeIcon, vibeNames } from "./VibeList";

const categories = ["All", ...vibeNames];

function DealCard({ deal, today, onOpen }) {
  const { place } = deal;
  const small = [deal.who ?? "Everyone", showWhen(deal, today), showUsual(deal, place)];
  return (
    <li className="place-card">
      <div className="place-row">
        <VibeIcon name={place.vibe} />
        <div>
          <h3 className="place">
            {/* The button covers the whole card, so you can tap anywhere. */}
            <button type="button" className="card-button" aria-haspopup="dialog" onClick={onOpen}>
              {place.name}
            </button>
          </h3>
          <p>{[place.vibe, showWalk(place)].filter(Boolean).join(", ")}</p>
          {showReopening(place, today) && <p>{showReopening(place, today)}</p>}
        </div>
        <PriceCoin price={deal.price} text={deal.coin} size={52} />
      </div>
      <div className="deal">
        <NavIcon name="deals" />
        <div>
          {deal.deal}
          <small>{small.filter(Boolean).join(". ")}</small>
        </div>
      </div>
    </li>
  );
}

export default function DealsList() {
  // Remembers which button was clicked. It starts on "All".
  const [selected, setSelected] = useState("All");
  // The place whose page is open.
  const [openId, setOpenId] = useState(null);
  const today = useToday();

  // Each deal that's still good, together with the place it's from.
  const visible = (today ? getCurrentDeals(today) : [])
    .map((deal) => ({ ...deal, place: getPlace(deal.placeId) }))
    .filter((deal) => selected === "All" || getVibes(deal.place).includes(selected));

  const nextDay = (deal) => getNextDay(deal, today);
  const sections = [
    {
      title: "Ending soon",
      deals: visible
        .filter((deal) => deal.ends)
        .sort((a, b) => a.ends.localeCompare(b.ends)),
    },
    {
      title: "On certain days",
      deals: visible
        .filter(nextDay)
        .sort((a, b) => nextDay(a).localeCompare(nextDay(b))),
    },
    {
      title: "No end date listed",
      about: "Check with the place before you go.",
      deals: visible.filter((deal) => !deal.ends && !nextDay(deal)),
    },
  ].filter((section) => section.deals.length > 0);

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

      <div role="status">
        {today && visible.length === 0 && (
          <p className="quiet">
            No {selected === "All" ? "" : `${selected} `}deals right now. Try another category.
          </p>
        )}
      </div>

      {sections.map(({ title, about, deals }) => (
        <section key={title} className="deal-section">
          <h2 className="place">{title}</h2>
          {about && <p className="quiet">{about}</p>}
          <ul className="place-list">
            {deals.map((deal) => (
              <DealCard
                key={deal.id}
                deal={deal}
                today={today}
                onOpen={() => setOpenId(deal.placeId)}
              />
            ))}
          </ul>
        </section>
      ))}

      {openId !== null && <PlacePage placeId={openId} onClose={() => setOpenId(null)} />}
    </>
  );
}
