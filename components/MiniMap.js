import { getSpot, MAP_HEIGHT, MAP_WIDTH } from "../lib/map";
import OsmCredit from "./OsmCredit";

const SCALE = 1.6;

// A small, still piece of the map with one place in the middle.
export default function MiniMap({ place }) {
  const spot = getSpot(place);
  if (!spot) return null;
  return (
    <div className="mini-map">
      {/* A plain img because Next can't shrink a drawing like this one. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/southside-map.svg"
        alt=""
        width={MAP_WIDTH * SCALE}
        height={MAP_HEIGHT * SCALE}
        style={{ left: `calc(50% - ${spot.x * SCALE}px)`, top: `calc(50% - ${spot.y * SCALE}px)` }}
      />
      <span className="mini-pin" />
      <OsmCredit />
    </div>
  );
}
