// "User 1" becomes "U1". Profile photos can replace these later.
export function getInitials(name) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// A row of people. "done" is optional: leave it out to hide the status.
export default function People({ people }) {
  return (
    <ul className="people">
      {people.map(({ name, done }) => (
        <li key={name}>
          <span className={done ? "avatar done" : "avatar"} aria-hidden="true">
            {getInitials(name)}
          </span>
          <strong>{name}</strong>
          {done !== undefined && <span>{done ? "✓ Done" : "Ranking"}</span>}
        </li>
      ))}
    </ul>
  );
}
