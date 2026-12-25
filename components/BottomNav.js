"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// To add a tab, add a line here.
const tabs = [
  { href: "/", label: "Home" },
  { href: "/hangout", label: "Plan" },
  { href: "/deals", label: "Deals" },
  { href: "/profile", label: "Profile" },
];

export default function BottomNav() {
  const currentPage = usePathname();

  // "Plan" stays highlighted on screens inside it, like /hangout/ideas.
  const isCurrent = (href) =>
    currentPage === href || currentPage.startsWith(`${href}/`);

  return (
    <nav className="nav" aria-label="Main">
      <ul>
        {tabs.map((tab) => (
          <li key={tab.href}>
            <Link
              href={tab.href}
              aria-current={isCurrent(tab.href) ? "page" : undefined}
            >
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
