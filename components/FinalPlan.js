"use client";

import { useIdeas } from "./IdeasContext";
import People from "./People";
import PlanCard from "./PlanCard";
import SaveButton from "./SaveButton";

// The group's winning plan, once everyone is done ranking.
export default function FinalPlan({ names }) {
  const { ideas, result } = useIdeas();

  // This happens if someone refreshes or opens this screen first.
  if (result === null) {
    return (
      <div className="top end">
        <h1>No final plan yet</h1>
        <p className="lead">It shows up here once everyone is done ranking.</p>
      </div>
    );
  }

  const findIdea = (id) => ideas.find((idea) => idea.id === id);
  const winners = result.winners.map(findIdea);
  const isTie = winners.length > 1;
  const wasRanked = ideas.length > 1;

  return (
    <>
      <div className="top end">
        <h1>{isTie ? "It's a tie!" : "It's a plan!"}</h1>
        <p className="lead">
          {isTie
            ? "Your group liked these equally. Save the one you want to do."
            : wasRanked
              ? "This is your group's favorite."
              : "This is the one idea that fits everyone."}
        </p>
      </div>

      <div className="stack content">
        {winners.map((idea) => (
          <PlanCard plan={idea} className="card boxed winner" key={idea.id}>
            <SaveButton plan={{ ...idea, people: names }} />
          </PlanCard>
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
              Higher picks earn more points, and ideas nobody picked get none. If points are tied, the idea with
              more first places wins.
            </p>
          </div>
        )}

        <p className="note">
          Sample data: your friends, their votes, these places, and the prices
          are made up. Nothing has been booked.
        </p>
      </div>
    </>
  );
}
