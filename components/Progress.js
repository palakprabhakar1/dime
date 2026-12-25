"use client";

import { usePathname } from "next/navigation";

// Each step of planning a hangout, and the screen it happens on.
const steps = [
  { name: "Preferences", path: "/hangout" },
  { name: "Rank", path: "/hangout/ideas" },
  { name: "Final hangout", path: "/hangout/final" },
];

// Shows how far along you are. The page address tells it which step you're on.
export default function Progress() {
  const pathname = usePathname();
  const current = steps.findIndex((step) => step.path === pathname);

  return (
    <ol className="progress" aria-label="Hangout steps">
      {steps.map((step, index) => (
        <li
          key={step.name}
          className={index <= current ? "reached" : undefined}
          aria-current={index === current ? "step" : undefined}
        >
          {index < current && <span aria-hidden="true">✓ </span>}
          {step.name}
          {index < current && <span className="sr-only"> (done)</span>}
        </li>
      ))}
    </ol>
  );
}
