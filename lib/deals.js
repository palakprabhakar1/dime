// The rules for deals: when one is on, when it's too old to show, and what to
// say about it. Dates are text like "2027-01-15", so they compare in order.
import { deals } from "../data/deals";
import { showDate, showPrice, showTime } from "./format";

// How long to trust a deal that doesn't say when it ends.
const DAYS_TO_TRUST = 30;

const toUTC = (date) => new Date(`${date}T00:00:00Z`);

function addDays(date, count) {
  const next = toUTC(date);
  next.setUTCDate(next.getUTCDate() + count);
  return next.toISOString().slice(0, 10);
}

function isFirstThursday(date) {
  const day = toUTC(date);
  return day.getUTCDay() === 4 && day.getUTCDate() <= 7;
}

// Whether someone could use the deal on this date.
export function isOn(deal, date) {
  if (deal.on) return date === deal.on;
  if (deal.everyFirstThursday) return isFirstThursday(date);
  return !deal.ends || date <= deal.ends;
}

// Deals that are over, or that nobody has checked lately, stay hidden.
function isCurrent(deal, today) {
  const lastDay = deal.on ?? deal.ends ?? addDays(deal.checkedOn, DAYS_TO_TRUST);
  return today <= lastDay;
}

export function getCurrentDeals(today) {
  return deals.filter((deal) => isCurrent(deal, today));
}

export function getDeals(placeId, today) {
  return getCurrentDeals(today).filter((deal) => deal.placeId === placeId);
}

// The next day a deal happens, for deals that only happen on certain days.
export function getNextDay(deal, today) {
  if (deal.on) return deal.on;
  if (!deal.everyFirstThursday) return null;
  let date = today;
  while (!isFirstThursday(date)) date = addDays(date, 1);
  return date;
}

// When you can use a deal, in words.
export function showWhen(deal, today) {
  if (deal.ends) return `Until ${showDate(deal.ends)}`;
  const nextDay = getNextDay(deal, today);
  if (!nextDay) return `No end date listed. Checked ${showDate(deal.checkedOn)}`;
  const time = deal.from ? `, from ${showTime(deal.from).replace(":00", "")}` : "";
  return `${deal.everyFirstThursday ? "Next one: " : ""}${showDate(nextDay)}${time}`;
}

// "Usually $18", only when we know the usual price and the deal beats it.
export function showUsual(deal, place) {
  if (deal.price === null || !place.price || deal.price >= place.price) return null;
  return `Usually ${showPrice(place.price)}`;
}

// The line on a hangout idea that uses a deal.
export function showDealLine({ usual, until }) {
  const when = until ? `deal until ${showDate(until)}` : "deal that day";
  return usual ? `Usually ${showPrice(usual)}, ${when}` : when.replace("d", "D");
}

// "Opens again Mon, Jan 4", if the place is on a break today.
export function showReopening({ closed }, today) {
  if (!closed || today < closed.from || today > closed.to) return null;
  return `Opens again ${showDate(addDays(closed.to, 1))}`;
}

// Every price a whole group could pay at a place, cheapest first. Deals only
// some people can get are left out, because the price has to work for everyone.
export function getGroupPrices(place, today) {
  const usual = place.price;
  const forEveryone = getDeals(place.id, today)
    .filter((deal) => !deal.who && deal.price !== null)
    .filter((deal) => usual === null || deal.price < usual)
    .sort((a, b) => a.price - b.price)
    .map((deal) => ({ price: deal.price, deal }));
  return usual === null ? forEveryone : [...forEveryone, { price: usual }];
}
