"use client";

import { showDate, showPrice, showTime } from "../lib/format";
import { useIdeas } from "./IdeasContext";

// Shows the ideas the server picked. It never receives anyone's budget.
export default function IdeaList() {
  const { ideas } = useIdeas();

  // This happens if someone refreshes or opens this screen first.
  if (ideas === null) {
    return (
      <>
        <h1>No ideas yet</h1>
        <p className="lead">Add your preferences first, then create a hangout.</p>
      </>
    );
  }

  if (ideas.length === 0) {
    return (
      <>
        <h1>No match yet</h1>
        <p className="lead">Try another area, another day, or a longer time.</p>
      </>
    );
  }

  return (
    <>
      <h1>
        {ideas.length === 1 ? "1 idea" : `${ideas.length} ideas`} for your group
      </h1>
      <p className="note">
        Sample data: your friends User 1 and User 2, these places, and the prices
        are made up.
      </p>

      {ideas.map((idea) => (
        <div className="card" key={idea.id}>
          <div className="idea-top">
            <h2>{idea.name}</h2>
            <strong>{showPrice(idea.price)}</strong>
          </div>
          <p>{idea.about}</p>
          <p>
            {idea.area} · {idea.vibe}
          </p>
          <p>
            Everyone&apos;s free {showDate(idea.date)}, {showTime(idea.start)} to{" "}
            {showTime(idea.end)}
          </p>
        </div>
      ))}

      <details className="card">
        <summary>How did Dime pick these?</summary>
        <p>
          Each idea works for everyone&apos;s budget, is in an area you picked, and
          is open when you&apos;re all free. Vibes your group likes come first.
          Prices are per person.
        </p>
      </details>
    </>
  );
}
