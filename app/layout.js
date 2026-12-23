// This file wraps every page: fonts, logo, and bottom navigation.
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import Link from "next/link";
import BottomNav from "../components/BottomNav";

export const metadata = {
  title: "Dime",
  description: "Plan hangouts that fit everyone's budget.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="app">
          <Link href="/" className="logo">
            <span aria-hidden="true" />
            dime
          </Link>
          <main>{children}</main>
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
