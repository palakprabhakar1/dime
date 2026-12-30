import { showDate, showRange } from "../lib/format";

// Sums up everything someone picked, with the Create button inside it.
// A budget of null means no preference. Areas are null when there was no choice.
export default function YourPicks({ budget, days, areas, vibes, children }) {
  const times = (day) =>
    [...day.ranges]
      .sort((a, b) => a.start - b.start)
      .map((range) => showRange(range.start, range.end))
      .join(" and ");

  const rows = [
    ["Max budget, private", [budget === null ? "Any price" : `$${budget}`]],
    ["Free", days.map((day) => `${showDate(day.date)}, ${times(day)}`)],
    areas && ["Areas", areas],
    ["Vibes", vibes],
  ].filter(Boolean);

  return (
    <aside className="picks" aria-labelledby="picks-title">
      <h2 id="picks-title">Your picks</h2>
      <dl>
        {rows.map(([label, values]) => (
          <div key={label}>
            <dt>{label}</dt>
            {values.length === 0 && <dd className="none">Nothing picked yet</dd>}
            {/* Each day gets its own line. Areas and vibes share one. */}
            {label === "Free"
              ? values.map((value) => <dd key={value}>{value}</dd>)
              : values.length > 0 && <dd>{values.join(", ")}</dd>}
          </div>
        ))}
      </dl>
      {children}
      <p id="budget-privacy">
        Dime never shows anyone&apos;s budget or the group&apos;s limit.
      </p>
    </aside>
  );
}
