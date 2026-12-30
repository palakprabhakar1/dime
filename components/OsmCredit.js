// OpenStreetMap is free to use as long as we say the map came from them.
export default function OsmCredit() {
  return (
    <a
      className="osm-credit"
      href="https://www.openstreetmap.org/copyright"
      target="_blank"
      rel="noreferrer"
    >
      © OpenStreetMap contributors
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
