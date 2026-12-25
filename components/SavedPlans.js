"use client";

import Link from "next/link";
import { useState } from "react";
import PlanCard from "./PlanCard";
import { getKey, useSavedPlans } from "./useSavedPlans";

// The list of hangouts you saved, soonest first.
export default function SavedPlans() {
  const { plans, savePlan, removePlan } = useSavedPlans();
  // The last plan you removed, so you can undo a mistake.
  const [removed, setRemoved] = useState(null);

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

      {plans.map((plan) => (
        <PlanCard plan={plan} key={getKey(plan)}>
          <p>Going: {plan.people.join(", ")}</p>
          <button
            type="button"
            className="text-button"
            aria-label={`Remove ${plan.name}`}
            onClick={() => remove(plan)}
          >
            Remove
          </button>
        </PlanCard>
      ))}
    </>
  );
}
