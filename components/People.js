// "User 1" becomes "U1". Profile photos can replace these later.
export function getInitials(name) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// A row of people, each with their initials.
export default function People({ names }) {
  return (
    <ul className="people">
      {names.map((name) => (
        <li key={name}>
          <span className="avatar" aria-hidden="true">
            {getInitials(name)}
          </span>
          {name}
        </li>
      ))}
    </ul>
  );
}
