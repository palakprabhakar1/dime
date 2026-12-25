"use client";

import { useEffect } from "react";
import { useIdeas } from "./IdeasContext";

// "User 1" becomes "U1". Profile photos can replace these later.
function getInitials(name) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// Everyone in the hangout, and whether they're done ranking.
export default function GroupStatus({ friends, showStatus }) {
  const { isDone, friendsDone, setFriendsDone } = useIdeas();

  // Sample behavior: the slower friend finishes 4 seconds after you do.
  // With real friends, this would come from a database instead.
  useEffect(() => {
    if (!isDone || friendsDone) return;
    const timer = setTimeout(() => setFriendsDone(true), 4000);
    return () => clearTimeout(timer);
  }, [isDone, friendsDone, setFriendsDone]);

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
        {people.map((person) => {
          const done = showStatus && person.done;
          return (
            <li key={person.name}>
              <span className={done ? "avatar done" : "avatar"} aria-hidden="true">
                {getInitials(person.name)}
              </span>
              <strong>{person.name}</strong>
              {showStatus && <span>{done ? "✓ Done" : "Ranking"}</span>}
            </li>
          );
        })}
      </ul>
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
