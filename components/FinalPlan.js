"use client";

import { showDate, showPrice, showTime } from "../lib/format";
import { useIdeas } from "./IdeasContext";
import People from "./People";

// The group's winning plan, once everyone is done ranking.
export default function FinalPlan({ names }) {
  const { ideas, result } = useIdeas();

  // This happens if someone refreshes or opens this screen first.
  if (result === null) {
    return (
      <>
        <h1>No final plan yet</h1>
        <p className="lead">It shows up here once everyone is done ranking.</p>
      </>
    );
  }

  const findIdea = (id) => ideas.find((idea) => idea.id === id);
  const winners = result.winners.map(findIdea);
  const isTie = winners.length > 1;
  const wasRanked = ideas.length > 1;

  return (
    <>
      <h1>{isTie ? "It's a tie!" : "It's a plan!"}</h1>
      <p className="lead">
        {isTie
          ? "Your group liked these equally, so any of them works."
          : wasRanked
            ? "This is your group's favorite."
            : "This is the one idea that fits everyone."}
      </p>

      {winners.map((idea) => (
        <div className="card winner" key={idea.id}>
          <h2>{idea.name}</h2>
          <p>{idea.about}</p>
          <dl>
            <dt>Day</dt>
            <dd>{showDate(idea.date)}</dd>
            <dt>Time</dt>
            <dd>
              {showTime(idea.start)} to {showTime(idea.end)}
            </dd>
            <dt>Area</dt>
            <dd>{idea.area}</dd>
            <dt>Vibe</dt>
            <dd>{idea.vibe}</dd>
            <dt>Per person</dt>
            <dd>{showPrice(idea.price)}</dd>
          </dl>
        </div>
      ))}

      <div className="card">
        <h2>Who&apos;s going</h2>
        <People people={names.map((name) => ({ name }))} />
      </div>

      {wasRanked && (
        <div className="card">
          <h2>How your group voted</h2>
          <ol className="scores">
            {result.scores.map(({ id, points }) => (
              <li key={id}>
                <span>{findIdea(id).name}</span>
                <strong>{points} points</strong>
              </li>
            ))}
          </ol>
          <p>
            Higher picks earn more points. If points are tied, the idea with more
            first places wins.
          </p>
        </div>
      )}

      <p className="note">
        Sample data: your friends, their votes, these places, and the prices are
        made up. Nothing has been booked.
      </p>
    </>
  );
}
