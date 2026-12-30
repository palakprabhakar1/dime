// The Explore map is one picture, public/southside-map.svg. These numbers say
// which part of Berkeley it shows, so a place's lat and lon can be turned into
// a spot on the picture. If the picture is redrawn, update them too.
export const MAP_WIDTH = 1875;
export const MAP_HEIGHT = 2812;
const WEST = -122.269;
const NORTH = 37.888;
const PER_LON = 58586;
const PER_LAT = 73993;

// Null when the place is too far away to be on the map.
export function getSpot({ lat, lon }) {
  if (!lat) return null;
  return { x: (lon - WEST) * PER_LON, y: (NORTH - lat) * PER_LAT };
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Coins that would cover each other become one group, so all of them can be
// tapped. "gap" is how far apart they must be, measured on the picture.
export function groupPins(pins, gap) {
  const groups = [];
  for (const pin of pins) {
    const near = groups.find((group) => distance(group, pin) < gap);
    if (near) near.pins.push(pin);
    else groups.push({ x: pin.x, y: pin.y, pins: [pin] });
  }
  return groups;
}

// "12 min walk", or a hint that hills make it longer.
export function showWalk({ walk, uphill }) {
  if (!walk) return null;
  return uphill ? `${walk}+ min walk, uphill` : `${walk} min walk`;
}
