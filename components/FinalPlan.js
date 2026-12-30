"use client";

import { useIdeas } from "./IdeasContext";
import GroupRanking from "./GroupRanking";
import People from "./People";
import SaveButton from "./SaveButton";
import Ticket from "./Ticket";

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
        <div className="tickets">
          {winners.map((idea) => (
            <Ticket plan={idea} key={idea.id}>
              <SaveButton plan={{ ...idea, people: names }} />
            </Ticket>
          ))}
        </div>
      </div>

      <div className="content final-page">
        {wasRanked && <GroupRanking result={result} findIdea={findIdea} />}

        <div>
          <h2 className="place">Who&apos;s going</h2>
          <People names={names} />
          <p className="note">
            Sample group: your friends and their votes are made up. The place is
            real, but nothing has been booked. Check its hours before you go.
          </p>
        </div>
      </div>
    </>
  );
}
