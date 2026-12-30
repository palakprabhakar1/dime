"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import NavIcon from "./NavIcon";

// To add a tab, add a line here and a drawing in NavIcon.js.
const tabs = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/explore", label: "Explore", icon: "explore" },
  { href: "/hangout", label: "Plan", icon: "plan" },
  { href: "/deals", label: "Deals", icon: "deals" },
  { href: "/profile", label: "Profile", icon: "profile" },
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
              <NavIcon name={tab.icon} />
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
