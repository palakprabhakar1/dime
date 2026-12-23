// The home page. The words between the tags are what people see.
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="stack">
      <h1>Plan a hangout everyone can afford.</h1>
      <p className="lead">
        Set your budget privately, and Dime finds plans that work for the whole
        group.
      </p>
      <Link href="/hangout" className="button">
        Plan a hangout
      </Link>

      <div className="card">
        <h2>1. Share your preferences</h2>
        <p>Pick a date, an area, and the most you want to spend.</p>
      </div>
      <div className="card">
        <h2>2. Get three ideas</h2>
        <p>Dime looks for plans that fit everyone.</p>
      </div>
      <div className="card">
        <h2>3. Rank them together</h2>
        <p>The group votes, so no one person has to decide.</p>
      </div>
    </div>
  );
}
