"use client";

import { useEffect, useRef, useState } from "react";
import { getDeals, showDealLine, showUsual, showWhen } from "../lib/deals";
import { showDate, showPrice, showRange, toDateText } from "../lib/format";
import { CHECKED_ON } from "../data/places";
import { getPlace } from "../lib/places";
import { showHours } from "../lib/hours";
import { showWalk } from "../lib/map";
import { getVibes } from "../lib/vibes";
import MiniMap from "./MiniMap";
import NavIcon from "./NavIcon";
import PriceCoin from "./PriceCoin";
import { VibeIcon } from "./VibeList";

// A link that opens in a new tab, so nobody loses their hangout.
function OutsideLink({ href, children }) {
  return (
    <a className="outside-link" href={href} target="_blank" rel="noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

// The hours that apply on your hangout's date, or today.
function Hours({ place, date = toDateText(new Date()) }) {
  const rows = showHours(place, date);
  if (rows.length === 0) return "Not checked yet";
  const { closed } = place;
  return (
    <>
      {rows.map(([days, times]) => (
        <span className="hours" key={days}>
          <span>{days}</span> {times}
        </span>
      ))}
      {closed && date <= closed.to && (
        <small>
          Closed {showDate(closed.from)} to {showDate(closed.to)}
        </small>
      )}
    </>
  );
}

function Where({ place }) {
  if (!place.address) return place.area;
  const goal = encodeURIComponent(`${place.name}, ${place.address}, Berkeley, CA`);
  return (
    <>
      {place.address}{" "}
      <OutsideLink href={`https://www.google.com/maps/dir/?api=1&destination=${goal}`}>
        Directions
      </OutsideLink>
    </>
  );
}

const foodVibes = ["Quick eats", "Dine out", "Drinks", "Desserts"];

// Everything about one place. It slides up on phones, and opens at the side on
// computers. "plan" adds the time and the reason when it's a hangout idea.
// "onStep" adds Back and Next, and anything between the tags goes above them.
export default function PlacePage({ placeId, plan, onStep, onClose, children }) {
  const place = getPlace(placeId);
  const today = toDateText(new Date());
  const deals = getDeals(placeId, today);
  const dialog = useRef(null);
  const swipe = useRef(null); // Where a finger touched down.

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  // Empty tabs are left out. Photos can join this list once there are some.
  const menuName = foodVibes.includes(place.vibe) ? "Menu" : "Prices";
  const tabs = ["Overview"];
  if (place.menu) tabs.push(menuName);
  if (deals.length > 0) tabs.push("Deals");

  // The tab you picked stays picked when you press Next, so you can compare one
  // menu with another. "Menu" and "Prices" count as the same tab.
  const [picked, setPicked] = useState("Overview");
  const wanted = ["Menu", "Prices"].includes(picked) ? menuName : picked;
  const tab = tabs.includes(wanted) ? wanted : "Overview";

  function moveTab(change) {
    const next = tabs[tabs.indexOf(tab) + change];
    if (next) setPicked(next);
    return next;
  }

  function handleKey(event) {
    const change = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!change) return;
    const next = moveTab(change);
    if (next) document.getElementById(`tab-${next}`).focus();
  }

  // Swiping sideways changes the tab. Up and down still scrolls.
  function endSwipe(event) {
    if (!swipe.current) return;
    const across = event.clientX - swipe.current.x;
    const down = event.clientY - swipe.current.y;
    swipe.current = null;
    if (Math.abs(across) > 40 && Math.abs(across) > Math.abs(down)) {
      moveTab(across < 0 ? 1 : -1);
    }
  }

  const facts = [
    plan && [
      "Your hangout",
      `${showDate(plan.date)}, ${showRange(plan.start, plan.end)}`,
    ],
    plan?.reason && ["Why it fits", plan.reason],
    plan?.deal && [
      "Price for your hangout",
      `${showPrice(plan.price)}. ${showDealLine(plan.deal)}`,
    ],
    place.order && [
      "Typical cost",
      `${showPrice(place.price)} with tax, for ${place.order}`,
    ],
    place.price === null && ["Usual price", "Not checked yet"],
    ["Hours", <Hours key="hours" place={place} date={plan?.date} />],
    ["Where", <Where key="where" place={place} />],
    place.walk && ["From Sather Gate", showWalk(place)],
    ["Good for", getVibes(place).join(", ")],
    place.website && [
      "Website",
      <OutsideLink key="website" href={place.website}>
        See their site
      </OutsideLink>,
    ],
  ].filter(Boolean);

  return (
    <dialog
      ref={dialog}
      className="place-page"
      aria-labelledby="place-page-title"
      onClose={onClose}
      // A click on the dark part outside the page closes it.
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close();
      }}
    >
      <div className="place-page-inside">
        <div className="place-page-top">
          <div className="place-page-bar">
            <span>
              {place.isSample
                ? "Sample place, not real"
                : `Checked ${showDate(CHECKED_ON)}`}
            </span>
            <button
              type="button"
              className="text-button"
              onClick={() => dialog.current.close()}
            >
              Close
            </button>
          </div>
          <div className="place-row">
            <VibeIcon name={place.vibe} />
            <div>
              <h2 className="place" id="place-page-title">
                {place.name}
              </h2>
              <p>
                {place.vibe}, {place.address ?? place.area}
              </p>
            </div>
            {/* A hangout keeps its own price, which can come from a deal. */}
            <PriceCoin price={plan ? plan.price : place.price} browse={place.browse} size={60} />
          </div>
        </div>

        <div
          className="tabs"
          role="tablist"
          aria-label={`About ${place.name}`}
          onKeyDown={handleKey}
        >
          {tabs.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              id={`tab-${name}`}
              aria-selected={name === tab}
              aria-controls="place-panel"
              tabIndex={name === tab ? 0 : -1}
              onClick={() => setPicked(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <div
          key={`${placeId}-${tab}`} // Starts each tab scrolled to the top.
          className="place-panel"
          id="place-panel"
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          tabIndex={0}
          onPointerDown={(event) => {
            const isTouch = event.pointerType === "touch";
            swipe.current = isTouch
              ? { x: event.clientX, y: event.clientY }
              : null;
          }}
          onPointerUp={endSwipe}
          onPointerCancel={() => (swipe.current = null)}
        >
          {tab === "Overview" && (
            <>
              <MiniMap place={place} />
              <p className="place-about">{place.about}</p>
              {place.note && <p className="note place-note">{place.note}</p>}
              {deals.length > 0 && (
                <button
                  type="button"
                  className="deal"
                  onClick={() => setPicked("Deals")}
                >
                  <NavIcon name="deals" />
                  <span>
                    {deals[0].deal}
                    {deals.length > 1 && ` and ${deals.length - 1} more`}
                  </span>
                </button>
              )}
              <dl className="facts">
                {facts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}

          {tab === menuName && (
            <>
              <ul className="menu-items">
                {place.menu.map(({ item, price }) => (
                  <li key={item}>
                    <span>{item}</span>
                    <b>{showPrice(price)}</b>
                  </li>
                ))}
              </ul>
              <p className="quiet">
                {place.isSample
                  ? "These prices are made up."
                  : menuName === "Menu"
                    ? "Listed prices, before tax. They may have changed."
                    : "Listed prices. They may have changed."}
              </p>
              {place.website && (
                <OutsideLink href={place.website}>
                  See more on their site
                </OutsideLink>
              )}
            </>
          )}

          {tab === "Deals" &&
            deals.map((deal) => (
              <div className="place-deal" key={deal.id}>
                <PriceCoin price={deal.price} text={deal.coin} size={52} />
                <div>
                  <h3>{deal.deal}</h3>
                  <p>
                    {[deal.who ?? "Everyone", showUsual(deal, place)].filter(Boolean).join(". ")}
                  </p>
                  <p>{deal.details}</p>
                  <p className="quiet">{showWhen(deal, today)}</p>
                  <OutsideLink href={deal.source}>See it on their site</OutsideLink>
                </div>
              </div>
            ))}
        </div>

        {(children || onStep) && (
          <div className="place-page-end">
            {children}
            {onStep && (
              <div className="place-steps">
                <button type="button" className="button outline" onClick={() => onStep(-1)}>
                  Back
                </button>
                <button type="button" className="button outline" onClick={() => onStep(1)}>
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
