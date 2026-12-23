import { showDate, showPrice, showTime } from "../lib/format";

// Shows the ideas the server picked. It never receives anyone's budget.
export default function IdeaList({ ideas }) {
  if (ideas.length === 0) {
    return (
      <div className="card">
        <h2>No match yet</h2>
        <p>Try another area, another day, or a longer time.</p>
      </div>
    );
  }

  return (
    <>
      <h2 className="ideas-title">
        {ideas.length === 1 ? "1 idea" : `${ideas.length} ideas`} for your group
      </h2>
      <p className="note">
        Sample data: your friends Mihi and Kai, these places, and the prices are
        made up.
      </p>

      {ideas.map((idea) => (
        <div className="card" key={idea.id}>
          <div className="idea-top">
            <h3>{idea.name}</h3>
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
