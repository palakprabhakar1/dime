// Finds everything Dime knows about one place, for its place page.
import { deals } from "../data/deals";
import { samplePlaces } from "../data/samplePlaces";

export function getPlace(id) {
  return samplePlaces.find((place) => place.id === id);
}

export function getDeals(placeId) {
  return deals.filter((deal) => deal.placeId === placeId);
}
