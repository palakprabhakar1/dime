// This file wraps every page: fonts, logo, and bottom navigation.
import "@fontsource-variable/inter";
import "@fontsource-variable/bricolage-grotesque/opsz.css";
import "./globals.css";
import BottomNav from "../components/BottomNav";
import Logo from "../components/Logo";

export const metadata = {
  title: "Dime",
  description: "Plan hangouts that fit everyone's budget.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="app">
          <Logo />
          <main>{children}</main>
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
