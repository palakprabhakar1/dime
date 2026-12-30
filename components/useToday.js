"use client";

import { startTransition, useEffect, useState } from "react";
import { toDateText } from "../lib/format";

// Today's date, like "2026-12-29". It's null while the page loads, because only
// your browser knows your date.
export function useToday() {
  const [today, setToday] = useState(null);
  useEffect(() => {
    startTransition(() => setToday(toDateText(new Date())));
  }, []);
  return today;
}
