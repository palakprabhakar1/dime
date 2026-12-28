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
  const winners = result
    .filter(({ place }) => place === 1)
    .map(({ id }) => findIdea(id));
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
            <h2>Your group&apos;s order</h2>
            {/* Two ideas can share a number, so these aren't automatic. */}
            <ul className="places">
              {result.map(({ id, place }) => (
                <li key={id}>
                  <span className="number">{place}</span>
                  <span>{findIdea(id).name}</span>
                </li>
              ))}
            </ul>
            <p>
              Everyone&apos;s vote counts the same, and votes stay private. Ideas
              nobody picked aren&apos;t listed.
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
