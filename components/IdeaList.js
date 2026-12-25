"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { findWinners } from "../app/hangout/actions";
import { showDate, showPrice, showTime } from "../lib/format";
import GroupStatus from "./GroupStatus";
import { useIdeas } from "./IdeasContext";

// Shows the ideas the server picked. It never receives anyone's budget.
export default function IdeaList({ friends }) {
  // The order of this list is your ranking: the first idea is your favorite.
  const { ideas, setIdeas, isDone, setIsDone, friendsDone, setResult } =
    useIdeas();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  // Read aloud by screen readers after each move.
  const [message, setMessage] = useState("");

  // Swaps an idea with its neighbor. A step of -1 is up and 1 is down.
  function move(index, step) {
    const target = index + step;
    // The first idea can't go up, and the last can't go down.
    if (target < 0 || target >= ideas.length) return;

    const next = [...ideas];
    [next[index], next[target]] = [next[target], next[index]];
    setIdeas(next);
    setMessage(`${ideas[index].name} is now number ${target + 1}.`);
  }

  // Adds up everyone's votes, then opens the final page.
  async function showFinal() {
    if (isLoading) return;
    setIsLoading(true);
    setError("");
    try {
      setResult(await findWinners(ideas.map((idea) => idea.id)));
      router.push("/hangout/final");
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setIsLoading(false);
  }

  // Locks the order, or unlocks it if you change your mind.
  function toggleDone() {
    if (isLoading) return;
    if (isDone) setResult(null); // The old result no longer counts.
    else if (friendsDone) showFinal(); // You were the last one left.
    setIsDone(!isDone);
    setMessage(
      isDone ? "You can change your ranking now." : "Your ranking is locked in."
    );
  }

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
      <GroupStatus
        friends={friends}
        showStatus={ideas.length > 1}
        onEveryoneDone={showFinal}
      />
      <h1>
        {ideas.length === 1 ? "1 idea" : `${ideas.length} ideas`} for your group
      </h1>
      {ideas.length > 1 && (
        <p className="lead">
          {isDone
            ? "Your ranking is locked in. Your favorite is at the top."
            : "Use the arrows to put your favorite first. Dime's order is just a starting point."}
        </p>
      )}
      <p className="note">
        Sample data: your friends User 1 and User 2, these places, and the prices
        are made up.
        {ideas.length > 1 && " User 2 finishes ranking a few seconds after you."}
      </p>
      <p className="sr-only" role="status">
        {message}
      </p>

      {ideas.map((idea, index) => (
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

          {ideas.length > 1 && (
            <div className="rank">
              <span className="badge">Your #{index + 1}</span>
              {!isDone && (
                <div className="rank-arrows">
                  <button
                    type="button"
                    aria-label={`Move ${idea.name} up`}
                    aria-disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${idea.name} down`}
                    aria-disabled={index === ideas.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    ↓
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ))}

      {/* Never suggest a bigger budget here: it would hint at someone's limit. */}
      {ideas.length < 3 && (
        <p className="lead">
          Want more ideas? Try another area, another day, or a longer time.
        </p>
      )}

      {error && (
        <p className="note" role="alert">
          {error}
        </p>
      )}
      {/* With only one idea there is nothing to rank, so you can go right on. */}
      {(ideas.length === 1 || (isDone && friendsDone)) && (
        <button type="button" className="button" onClick={showFinal}>
          {isLoading ? "Adding up the votes…" : "See the final hangout"}
        </button>
      )}
      {ideas.length > 1 && (
        <div className="done-ranking">
          {isDone && <p className="done-message">✓ Your ranking is locked in</p>}
          <button
            type="button"
            className={isDone ? "button outline" : "button"}
            onClick={toggleDone}
          >
            {isDone ? "Change my ranking" : "I'm done ranking"}
          </button>
        </div>
      )}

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
