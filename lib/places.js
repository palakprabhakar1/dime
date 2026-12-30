// Finds one place by its id.
import { places } from "../data/places";
import { samplePlaces } from "../data/samplePlaces";

export function getPlace(id) {
  const sample = samplePlaces.find((place) => place.id === id);
  if (sample) return { ...sample, isSample: true };
  return places.find((place) => place.id === id);
}
