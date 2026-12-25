"use client";

import { useEffect, useEffectEvent } from "react";
import { useIdeas } from "./IdeasContext";
import People from "./People";

// Everyone in the hangout, and whether they're done ranking.
export default function GroupStatus({ friends, showStatus, onEveryoneDone }) {
  const { isDone, friendsDone, setFriendsDone } = useIdeas();

  const finishFriends = useEffectEvent(() => {
    setFriendsDone(true);
    onEveryoneDone();
  });

  // Sample behavior: the slower friend finishes 4 seconds after you do.
  // With real friends, this would come from a database instead.
  useEffect(() => {
    if (!isDone || friendsDone) return;
    const timer = setTimeout(() => finishFriends(), 4000);
    return () => clearTimeout(timer);
  }, [isDone, friendsDone]);

  const people = [
    { name: "You", done: isDone },
    ...friends.map((friend) => ({
      name: friend.name,
      done: friend.finishesFirst || friendsDone,
    })),
  ];
  const doneCount = people.filter((person) => person.done).length;

  return (
    <section className="group" aria-label="Who's in this hangout">
      <People
        people={showStatus ? people : people.map(({ name }) => ({ name }))}
      />
      {showStatus && (
        <p role="status">
          {doneCount === people.length
            ? "Everyone's done ranking!"
            : `${doneCount} of ${people.length} done ranking`}
        </p>
      )}
    </section>
  );
}
