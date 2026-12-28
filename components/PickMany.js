// A card of buttons where you can pick as many as you like.
// "options" is every choice, and "picked" is the list of ones turned on.
export default function PickMany({ title, options, picked, setPicked }) {
  // Clicking a button adds it to the list. Clicking it again takes it off.
  function toggle(name) {
    setPicked(
      picked.includes(name)
        ? picked.filter((other) => other !== name)
        : [...picked, name]
    );
  }

  return (
    <div className="card">
      <h2>{title}</h2>
      <p>Pick any. Your friends&apos; picks count too.</p>
      <div className="filters" role="group" aria-label={title}>
        {options.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={picked.includes(name)}
            onClick={() => toggle(name)}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
