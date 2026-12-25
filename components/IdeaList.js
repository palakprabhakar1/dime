"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { findWinners } from "../app/hangout/actions";
import { showDate, showTime } from "../lib/format";
import GroupStatus from "./GroupStatus";
import { useIdeas } from "./IdeasContext";
import PriceCoin from "./PriceCoin";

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
    if (isDone)
      setResult(null); // The old result no longer counts.
    else if (friendsDone) showFinal(); // You were the last one left.
    setIsDone(!isDone);
    setMessage(
      isDone
        ? "You can change your ranking now."
        : "Your ranking is locked in.",
    );
  }

  // This happens if someone refreshes or opens this screen first.
  if (ideas === null) {
    return (
      <div className="top end">
        <h1>No ideas yet</h1>
        <p className="lead">
          Add your preferences first, then create a hangout.
        </p>
      </div>
    );
  }

  if (ideas.length === 0) {
    return (
      <div className="top end">
        <h1>No match yet</h1>
        <p className="lead">Try another area, another day, or a longer time.</p>
      </div>
    );
  }

  const canRank = ideas.length > 1;

  return (
    <>
      <div className="top end ranking">
        <h1>
          {!canRank
            ? "1 idea for your group"
            : isDone
              ? "Your ranking is locked in"
              : "Put your favorite first"}
        </h1>
        <GroupStatus
          friends={friends}
          showStatus={canRank}
          onEveryoneDone={showFinal}
        />
        {canRank && !isDone && (
          <p className="lead">
            Use the arrows to move ideas. Dime&apos;s order is just a starting
            point.
          </p>
        )}
      </div>

      <div className="stack content">
        <p className="sr-only" role="status">
          {message}
        </p>

        <ol className="ranked">
          {ideas.map((idea, index) => (
            <li
              key={idea.id}
              className={canRank && index === 0 ? "first" : undefined}
            >
              {canRank && <span className="number">{index + 1}</span>}
              <div>
                <h2 className="place">{idea.name}</h2>
                <p className="tags">
                  {idea.vibe} in {idea.area}
                </p>
                <p>{idea.about}</p>
                <p>
                  Everyone&apos;s free {showDate(idea.date)},{" "}
                  {showTime(idea.start)} to {showTime(idea.end)}
                </p>
                {canRank && !isDone && (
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
              <PriceCoin price={idea.price} each />
            </li>
          ))}
        </ol>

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
        {canRank && (
          <div>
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
            Each idea works for everyone&apos;s budget, is in an area you
            picked, and is open when you&apos;re all free. Vibes your group
            likes come first. Prices are per person.
          </p>
        </details>

        <p className="note">
          Sample data: your friends User 1 and User 2, these places, and the
          prices are made up.
          {canRank && " User 2 finishes ranking a few seconds after you."}
        </p>
      </div>
    </>
  );
}
