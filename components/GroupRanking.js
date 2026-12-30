import { showDate } from "../lib/format";
import PriceCoin from "./PriceCoin";
import { VibeIcon } from "./VibeList";

// Every idea your group voted for, best first. Two ideas can share a number,
// so the numbers come from the votes, not from the list.
export default function GroupRanking({ result, findIdea }) {
  return (
    <section>
      <h2 className="place">How your group ranked them</h2>
      <ul className="rank-list numbered">
        {result.map(({ id, place }) => {
          const idea = findIdea(id);
          return (
            <li key={id} className={place === 1 ? "spot first" : "spot"}>
              <span className="number">{place}</span>
              <div className="rank-card">
                <div className="rank-row">
                  <VibeIcon name={idea.vibe} />
                  <div className="rank-words">
                    <span className="place">{idea.name}</span>
                    <span className="when">
                      {idea.vibe}, {showDate(idea.date)}
                    </span>
                  </div>
                  <PriceCoin price={idea.price} browse={idea.browse} size={46} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="quiet">
        Everyone&apos;s vote counts the same, and votes stay private. Ideas
        nobody picked aren&apos;t listed.
      </p>
    </section>
  );
}
