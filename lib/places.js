// Finds everything Dime knows about one place, for its place page.
import { deals } from "../data/deals";
import { places } from "../data/places";
import { samplePlaces } from "../data/samplePlaces";

export function getPlace(id) {
  const sample = samplePlaces.find((place) => place.id === id);
  if (sample) return { ...sample, isSample: true };
  return places.find((place) => place.id === id);
}

export function getDeals(placeId) {
  return deals.filter((deal) => deal.placeId === placeId);
}
