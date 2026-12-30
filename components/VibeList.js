// Every vibe, what it means, and its 24 by 24 drawing.
// To add one, copy a { ... } block and change it.
const vibes = [
  {
    name: "Quick eats",
    about: "Bagels, tacos, pizza by the slice",
    drawing: (
      <>
        <path d="M3.5 17a8.5 8.5 0 0 1 17 0z" />
        <path d="M7 11.6c.3-1.9 1.5-2.6 2.6-1.9.6-1.7 3.2-1.9 4 0 1.3-.7 2.7.1 2.9 1.5" />
        <path d="M8.5 14h.01M12 13h.01M15.5 14h.01" />
      </>
    ),
  },
  {
    name: "Dine out",
    about: "A sit-down meal",
    drawing: (
      <path d="M7 3v18M4.5 3v4.5a2.5 2.5 0 0 0 5 0V3M17 21v-7M17 14h-2.5V8c0-3 1-4.5 2.5-5z" />
    ),
  },
  {
    name: "Drinks",
    about: "Coffee, boba, tea",
    drawing: (
      <>
        <path d="M6 8h12l-1.6 12a1 1 0 0 1-1 .9H8.6a1 1 0 0 1-1-.9z" />
        <path d="M5 8h14M13 8l1.8-5.5M10 17h.01M12.5 15h.01M14 17.6h.01" />
      </>
    ),
  },
  {
    name: "Desserts",
    about: "Ice cream, waffles, cookies",
    drawing: (
      <path d="M7 11 12 21.5 17 11zM6 11a2 2 0 0 1 .4-3.4 5.7 5.7 0 0 1 11.2 0A2 2 0 0 1 18 11z" />
    ),
  },
  {
    name: "Outdoors",
    about: "Walks, picnics, frisbee",
    drawing: <path d="M12 21v-4M12 3 6.5 10H9l-3.5 7h13L15 10h2.5z" />,
  },
  {
    name: "Activities",
    about: "Games, crafts, thrift stores",
    drawing: (
      <>
        <rect x="4.5" y="4.5" width="15" height="15" rx="3" />
        <path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01" />
      </>
    ),
  },
  {
    name: "Entertainment",
    about: "Shows, movies, museums",
    drawing: (
      <>
        <path d="M4 7h16v3.2a1.8 1.8 0 0 0 0 3.6V17H4v-3.2a1.8 1.8 0 0 0 0-3.6z" />
        <path d="M14.5 7v2M14.5 11v2M14.5 15v2" />
      </>
    ),
  },
];

export const vibeNames = vibes.map((vibe) => vibe.name);

// The drawing for one vibe. The words beside it say the same thing.
export function VibeIcon({ name }) {
  return (
    <svg className="vibe-icon" viewBox="0 0 24 24" aria-hidden="true">
      {vibes.find((vibe) => vibe.name === name)?.drawing}
    </svg>
  );
}

// A list of vibes to check. "picked" is the list of names that are checked.
export default function VibeList({ picked, setPicked }) {
  function toggle(name) {
    setPicked(
      picked.includes(name)
        ? picked.filter((other) => other !== name)
        : [...picked, name]
    );
  }

  return (
    <div className="card">
      <h2 id="vibes-title">What&apos;s the vibe?</h2>
      <p>Pick any. Your friends&apos; picks count too.</p>
      <div className="vibes" role="group" aria-labelledby="vibes-title">
        {vibes.map(({ name, about }) => (
          <label key={name}>
            <VibeIcon name={name} />
            <span>
              <strong>{name}</strong>
              <small>{about}</small>
            </span>
            <input
              type="checkbox"
              checked={picked.includes(name)}
              onChange={() => toggle(name)}
            />
          </label>
        ))}
      </div>
    </div>
  );
}
