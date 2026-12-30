"use client";

import Link from "next/link";
import { useState } from "react";
import { getVibes } from "../lib/vibes";
import OpenButton from "./OpenButton";
import PlaceButton from "./PlaceButton";
import PriceCoin from "./PriceCoin";
import { getKey, useSavedPlans } from "./useSavedPlans";

// The hangouts you saved, soonest first. Tap one for its details.
export default function SavedPlans() {
  const { plans, savePlan, removePlan } = useSavedPlans();
  // The last plan you removed, so you can undo a mistake.
  const [removed, setRemoved] = useState(null);
  // The plan whose details are showing.
  const [openKey, setOpenKey] = useState(null);

  function remove(plan) {
    if (removePlan(plan)) setRemoved(plan);
  }

  function undo() {
    if (savePlan(removed)) setRemoved(null);
  }

  // Still loading, so don't flash "nothing saved".
  if (plans === null) return null;

  return (
    <>
      <div role="status">
        {removed && (
          <div className="note undo">
            <span>Removed {removed.name}.</span>
            <button type="button" className="text-button" onClick={undo}>
              Undo
            </button>
          </div>
        )}
      </div>

      {plans.length === 0 && (
        <div className="card">
          <h2>Nothing saved yet</h2>
          <p>Plan a hangout with your group, then save it to see it here.</p>
          <Link href="/hangout" className="button">
            Plan a hangout
          </Link>
        </div>
      )}

      {plans.length > 0 && (
        <ul className="saved-list">
          {plans.map((plan) => {
            const key = getKey(plan);
            const isOpen = key === openKey;
            return (
              <li key={key} className="saved-ticket">
                <div>
                  <OpenButton
                    plan={plan}
                    isOpen={isOpen}
                    controls={`saved-${key}`}
                    onClick={() => setOpenKey(isOpen ? null : key)}
                  />
                  <div className="rank-details" id={`saved-${key}`} hidden={!isOpen}>
                    <p>{plan.about}</p>
                    <p className="tags">{getVibes(plan).join(", ")}</p>
                    <p className="going">Going: {plan.people.join(", ")}</p>
                    <div className="saved-actions">
                      <PlaceButton plan={plan} />
                      <button
                        type="button"
                        className="text-button"
                        aria-label={`Remove ${plan.name}`}
                        onClick={() => remove(plan)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
                {/* The tear-off end, like the ticket on the final page. */}
                <div className="saved-end">
                  <PriceCoin price={plan.price} browse={plan.browse} size={52} each />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
