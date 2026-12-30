"use client";

import { useState } from "react";
import { places } from "../data/places";
import { getDeals } from "../lib/deals";
import { getSpot, showWalk } from "../lib/map";
import { getPlace } from "../lib/places";
import { getVibes } from "../lib/vibes";
import NavIcon from "./NavIcon";
import ExploreMap from "./ExploreMap";
import PlacePage from "./PlacePage";
import PriceCoin from "./PriceCoin";
import { useToday } from "./useToday";
import { VibeIcon, vibeNames } from "./VibeList";

const filters = ["All", "Free", ...vibeNames];

function matches(place, filter) {
  if (filter === "All") return true;
  // Shops count as free, because it costs nothing to look around.
  if (filter === "Free") return place.price === 0;
  return getVibes(place).includes(filter);
}

// One place as a card. The button covers all of it, so you can tap anywhere.
function PlaceCard({ place, today, onOpen }) {
  const deals = today ? getDeals(place.id, today) : [];
  return (
    <div className="place-card">
      <div className="place-row">
        <VibeIcon name={place.vibe} />
        <div>
          <h2 className="place">
            <button type="button" className="card-button" aria-haspopup="dialog" onClick={onOpen}>
              {place.name}
            </button>
          </h2>
          <p>{[place.vibe, showWalk(place)].filter(Boolean).join(", ")}</p>
          <p>{place.price === null ? "Price not checked yet" : place.about}</p>
        </div>
        <PriceCoin price={place.price} browse={place.browse} size={52} />
      </div>
      {deals.length > 0 && (
        <p className="deal">
          <NavIcon name="deals" />
          {deals[0].deal}
        </p>
      )}
    </div>
  );
}

export default function Explore() {
  const [filter, setFilter] = useState("All");
  const [showsList, setShowsList] = useState(false); // Phones show one at a time.
  const [picked, setPicked] = useState([]); // The places in the card on the map.
  const [openId, setOpenId] = useState(null); // The place whose page is open.

  const today = useToday();
  const visible = places.filter((place) => matches(place, filter));
  const offMap = visible.filter((place) => !getSpot(place));

  return (
    <div className={showsList ? "explore shows-list" : "explore"}>
      <div className="top end">
        <div className="explore-title">
          <h1>Explore Southside</h1>
          <button type="button" className="switch-view" onClick={() => setShowsList(!showsList)}>
            {showsList ? "Show map" : "Show list"}
          </button>
        </div>
        <div className="filters" role="group" aria-label="Filter places">
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={filter === name}
              onClick={() => {
                setFilter(name);
                setPicked([]);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="explore-body">
        <section className="explore-list" aria-label="List of places">
          <p className="quiet">
            <span role="status">
              {visible.length} {visible.length === 1 ? "place" : "places"}.
            </span>{" "}
            Prices are what one person usually pays, with tax. Walks start at
            Sather Gate.
          </p>
          <ul className="place-list">
            {visible.map((place) => (
              <li key={place.id}>
                <PlaceCard place={place} today={today} onOpen={() => setOpenId(place.id)} />
              </li>
            ))}
          </ul>
        </section>

        <ExploreMap
          places={visible}
          isFiltered={filter !== "All"}
          picked={picked}
          setPicked={setPicked}
        >
          <div className="map-card" aria-live="polite">
            {picked.length === 0 && (
              <p className="map-hint">
                Tap a coin. Numbers are several places close together.
                {filter !== "All" &&
                  offMap.length > 0 &&
                  ` ${offMap.map((place) => place.name).join(", ")} is too far to show, but it's in the list.`}
              </p>
            )}
            {picked.length === 1 && (
              <PlaceCard place={getPlace(picked[0])} today={today} onOpen={() => setOpenId(picked[0])} />
            )}
            {picked.length > 1 && (
              <ul className="same-spot">
                {picked.map(getPlace).map((place) => (
                  <li key={place.id}>
                    <button type="button" aria-haspopup="dialog" onClick={() => setOpenId(place.id)}>
                      <span>{place.name}</span>
                      <PriceCoin price={place.price} browse={place.browse} size={40} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </ExploreMap>
      </div>

      {openId !== null && <PlacePage placeId={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}
