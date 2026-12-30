"use client";

import { useEffect, useRef, useState } from "react";
import { showDate, showPrice, showRange } from "../lib/format";
import { getDeals, getPlace } from "../lib/places";
import { getVibes } from "../lib/vibes";
import NavIcon from "./NavIcon";
import PriceCoin from "./PriceCoin";
import { VibeIcon } from "./VibeList";

const foodVibes = ["Quick eats", "Dine out", "Drinks", "Desserts"];

// Everything about one place. It slides up on phones, and opens at the side on
// computers. "plan" adds the time and the reason when it's a hangout idea.
// "onStep" adds Back and Next, and anything between the tags goes above them.
export default function PlacePage({ placeId, plan, onStep, onClose, children }) {
  const place = getPlace(placeId);
  const deals = getDeals(placeId);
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
    ["Open", showRange(place.opens, place.closes)],
    ["Area", place.area],
    ["Good for", getVibes(place).join(", ")],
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
            <span>Sample place, not real</span>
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
                {place.vibe}, {place.area}
              </p>
            </div>
            <PriceCoin price={place.price} size={60} />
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
              <p className="place-about">{place.about}</p>
              {deals.map((deal) => (
                <button
                  key={deal.id}
                  type="button"
                  className="deal"
                  onClick={() => setPicked("Deals")}
                >
                  <NavIcon name="deals" />
                  {deal.deal}
                </button>
              ))}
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
                {menuName === "Menu" ? "A few popular items. " : ""}These prices
                are made up.
              </p>
            </>
          )}

          {tab === "Deals" &&
            deals.map((deal) => (
              <div className="place-deal" key={deal.id}>
                <PriceCoin price={deal.price} size={52} />
                <div>
                  <h3>{deal.deal}</h3>
                  <p className="quiet">Sample deal, not a real offer.</p>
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
