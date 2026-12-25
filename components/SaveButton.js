"use client";

import Link from "next/link";
import { useState } from "react";
import { getKey, useSavedPlans } from "./useSavedPlans";

// Saves one plan to your profile, then links to it.
export default function SaveButton({ plan }) {
  const { plans, savePlan } = useSavedPlans();
  const [failed, setFailed] = useState(false);
  const isSaved = plans?.some((item) => getKey(item) === getKey(plan));

  return (
    <div className="save">
      <p role="status">
        {isSaved && "✓ Saved to your profile"}
        {!isSaved && failed && "Your browser didn't let Dime save this."}
      </p>
      {isSaved ? (
        <Link href="/profile" className="button outline">
          See my saved hangouts
        </Link>
      ) : (
        <button
          type="button"
          className="button"
          aria-label={`Save hangout: ${plan.name}`}
          onClick={() => setFailed(!savePlan(plan))}
        >
          Save hangout
        </button>
      )}
    </div>
  );
}
