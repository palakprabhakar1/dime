// A place has one main vibe, and "alsoVibes" lists any others that fit.
// This puts them in one list, main one first.
export function getVibes(place) {
  return [place.vibe, ...(place.alsoVibes ?? [])];
}

// True if someone picked at least one of the place's vibes. Matching two of
// them doesn't count extra, so places with more vibes get no head start.
export function likesVibe(person, place) {
  return getVibes(place).some((vibe) => person.vibes.includes(vibe));
}
