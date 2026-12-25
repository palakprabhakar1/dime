"use client";

import { useEffect, useEffectEvent } from "react";
import { useIdeas } from "./IdeasContext";
import { getInitials } from "./People";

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
      <ul>
        {people.map(({ name, done }) => (
          <li key={name} className={showStatus && done ? "avatar done" : "avatar"}>
            <span aria-hidden="true">{getInitials(name)}</span>
            {/* The color shows who is done, so say it in words too. */}
            <span className="sr-only">
              {name}
              {showStatus && (done ? ", done" : ", still ranking")}
            </span>
          </li>
        ))}
      </ul>
      <p role="status">
        {!showStatus
          ? `${people.length} people in this hangout`
          : doneCount === people.length
            ? "Everyone's done ranking!"
            : `${doneCount} of ${people.length} done ranking`}
      </p>
    </section>
  );
}
