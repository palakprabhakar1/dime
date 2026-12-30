"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { findWinners } from "../app/hangout/actions";
import { MAX_SWAPS, getMaxPicks } from "../lib/rankingRules";
import GroupStatus from "./GroupStatus";
import { useIdeas } from "./IdeasContext";
import NewIdeas from "./NewIdeas";
import RankList from "./RankList";
import { moveItem } from "./useDragOrder";

// Shows the ideas the server picked. It never receives anyone's budget.
export default function IdeaList({ friends }) {
  // The order of this list is your ranking: the first idea is your favorite.
  const { ideas, setIdeas, seenIds, swapsLeft, setIsAsking, isDone, setIsDone, friendsDone, setResult } =
    useIdeas();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  // Read aloud by screen readers after each move.
  const [message, setMessage] = useState("");

  // Moves an idea from one spot in your ranking to another.
  function move(from, to) {
    setIdeas(moveItem(ideas, from, to));
    setMessage(`${ideas[from].name} is now number ${to + 1}.`);
  }

  // Adds up everyone's votes, then opens the final page.
  async function showFinal() {
    if (isLoading) return;
    const ideaIds = ideas.map((idea) => idea.id);
    // Only the ideas above the line count as your vote.
    const ranking = ideaIds.slice(0, getMaxPicks(ideas.length));
    setIsLoading(true);
    setError("");
    try {
      setResult(await findWinners(ranking, ideaIds));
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
    setIsAsking(false); // Locking in means you want to keep this list.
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
        <p className="lead">Try another vibe or day, or a longer time.</p>
      </div>
    );
  }

  const canRank = ideas.length > 1;
  const maxPicks = getMaxPicks(ideas.length);
  const hasLine = maxPicks < ideas.length;

  // The sentence above the list.
  function getHint() {
    if (!canRank) return "Tap the place to see more. Prices are per person.";
    if (isDone)
      return hasLine
        ? "Your friends never see what's below the line."
        : "Your friends never see your ranking.";
    return [
      swapsLeft < MAX_SWAPS && "Here's your new list.",
      "Tap a place to see more, or drag the dots to reorder.",
      hasLine && `Only your top ${maxPicks} count.`,
      "Prices are per person.",
    ]
      .filter(Boolean)
      .join(" ");
  }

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
      </div>

      <div className="content rank-page">
        <p className="sr-only" role="status">
          {message}
        </p>

        <div>
          <p className="lead">{getHint()}</p>
          <RankList
            key={seenIds.join("-")} // A new list starts with everything closed.
            ideas={ideas}
            maxPicks={maxPicks}
            isLocked={isDone}
            onMove={move}
          />
          {/* Never suggest a bigger budget here: it would hint at someone's limit. */}
          {ideas.length < 3 && (
            <p className="lead">
              Want more ideas? Try another vibe or day, or a longer time.
            </p>
          )}
        </div>

        {/* On computers, this sits beside the list. */}
        <aside className="stack">
          <div className="panel">
            {error && (
              <p className="note" role="alert">
                {error}
              </p>
            )}
            {/* With only one idea there is nothing to rank, so you can go right on. */}
            {(!canRank || (isDone && friendsDone)) && (
              <button type="button" className="button" onClick={showFinal}>
                {isLoading ? "Adding up the votes…" : "See the final hangout"}
              </button>
            )}
            {canRank && (
              <button
                type="button"
                className={isDone ? "button outline" : "button"}
                onClick={toggleDone}
              >
                {isDone ? "Change my ranking" : "I'm done ranking"}
              </button>
            )}
            {canRank && !friendsDone && (
              <p>
                {isDone
                  ? "The final hangout opens when everyone's done."
                  : "You can still change it afterward."}
              </p>
            )}
          </div>

          {!isDone && (
            <NewIdeas
              key={seenIds.join("-")}
              groupSize={friends.length + 1}
              onNewIdeas={() => {
                setMessage("Your group agreed. Here are your new ideas.");
                scrollTo(0, 0);
              }}
            />
          )}

          <details className="card">
            <summary>How did Dime pick these?</summary>
            <p>
              Each idea works for everyone&apos;s budget and is open when
              you&apos;re all free. It has a vibe that someone in your group
              picked. The most popular matches come first, with a mix of vibes,
              and everyone counts the same. You&apos;ll see eight ideas at most.
              Prices are what one person usually pays, with tax but not tip.
            </p>
          </details>

          <p className="note">
            Sample group: your friends User 1 and User 2 are made up. The
            places are real, but prices and hours can change, so check before
            you go.
            {!isDone && " If you ask for new ideas, User 1 always agrees."}
            {canRank && " User 2 finishes ranking a few seconds after you."}
          </p>
        </aside>
      </div>
    </>
  );
}
