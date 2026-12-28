"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { findIdeas } from "../app/hangout/actions";
import { useIdeas } from "./IdeasContext";

// Lets the group swap the whole list for new ideas, if most people agree.
export default function NewIdeas({ groupSize, onNewIdeas }) {
  const { answers, seenIds, swapsLeft, isAsking, setIsAsking, swapIdeas } =
    useIdeas();
  const [notice, setNotice] = useState("");

  const getNewIdeas = useEffectEvent(async () => {
    try {
      const newIdeas = await findIdeas(answers, seenIds);
      if (newIdeas.length > 0) {
        swapIdeas(newIdeas);
        onNewIdeas();
        return;
      }
      // Keep the list they have, and don't use up one of their tries.
      setNotice(
        "You've seen everything for these choices. Try another area, vibe, or day."
      );
    } catch {
      setNotice("Something went wrong. Please try again.");
    }
    setIsAsking(false);
  });

  // Sample behavior: User 1 agrees 3 seconds after you ask, and two out of
  // three is more than half. With real friends, this would count real answers.
  useEffect(() => {
    if (!isAsking) return;
    const timer = setTimeout(() => getNewIdeas(), 3000);
    return () => clearTimeout(timer);
  }, [isAsking]);

  function ask() {
    setNotice("");
    setIsAsking(true);
  }

  if (swapsLeft === 0) {
    return (
      <div className="panel">
        <p>Your group has used both of its new lists.</p>
      </div>
    );
  }

  const needed = Math.floor(groupSize / 2) + 1; // More than half.

  return (
    <div className="panel">
      <button
        type="button"
        className="button outline"
        onClick={isAsking ? () => setIsAsking(false) : ask}
      >
        {isAsking ? "Never mind" : "Generate new ideas"}
      </button>
      <p role="status">
        {isAsking
          ? `Asking your group. 1 of ${groupSize} want new ideas, and you need ${needed}.`
          : notice}
      </p>
      {!isAsking && !notice && (
        <p>
          Replaces this whole list if more than half your group agrees. You can
          do this {swapsLeft === 2 ? "twice" : "one more time"}.
        </p>
      )}
    </div>
  );
}
