"use client";

import { useSyncExternalStore } from "react";

// Saved hangouts live in this browser only ("localStorage"), so they survive a
// refresh but don't show up on other devices. Accounts could replace this later.
const KEY = "dime-saved-hangouts";
const SAVED = "dime-saved-hangouts-changed";

function read() {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]"; // Some browsers block storage.
  }
}

// Turns the stored text back into a list. Damaged data counts as empty.
function parse(text) {
  try {
    const plans = JSON.parse(text);
    return Array.isArray(plans) ? plans : [];
  } catch {
    return [];
  }
}

// Returns false if the browser wouldn't save.
function write(plans) {
  try {
    localStorage.setItem(KEY, JSON.stringify(plans));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(SAVED));
  return true;
}

// Tells React when the list changes, here or in another tab.
function subscribe(onChange) {
  window.addEventListener(SAVED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SAVED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

// The same place at the same day and time counts as the same plan.
export function getKey(plan) {
  return `${plan.id}-${plan.date}-${plan.start}-${plan.end}`;
}

export function useSavedPlans() {
  // null means the page is still loading: the server can't see your browser.
  const text = useSyncExternalStore(subscribe, read, () => null);
  const plans = text === null ? null : parse(text);

  function savePlan(plan) {
    const others = parse(read()).filter((item) => getKey(item) !== getKey(plan));
    const soonestFirst = [...others, plan].sort(
      (a, b) => a.date.localeCompare(b.date) || a.start - b.start
    );
    return write(soonestFirst);
  }

  function removePlan(plan) {
    return write(parse(read()).filter((item) => getKey(item) !== getKey(plan)));
  }

  return { plans, savePlan, removePlan };
}
