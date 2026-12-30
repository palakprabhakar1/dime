"use client";

import { useState } from "react";
import { getPlace } from "../lib/places";
import PlacePage from "./PlacePage";

// A text button that opens a place's page.
export default function PlaceButton({ plan }) {
  const [isOpen, setIsOpen] = useState(false);
  // Saved hangouts can outlast a place that's no longer on Dime.
  if (!getPlace(plan.id)) return null;

  return (
    <>
      <button
        type="button"
        className="text-button"
        aria-haspopup="dialog"
        aria-label={`About ${plan.name}`}
        onClick={() => setIsOpen(true)}
      >
        About this place
      </button>
      {isOpen && (
        <PlacePage placeId={plan.id} plan={plan} onClose={() => setIsOpen(false)} />
      )}
    </>
  );
}
