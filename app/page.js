// The home page. The words between the tags are what people see.
import Link from "next/link";
import Coin from "../components/Coin";

const steps = [
  {
    title: "Share your preferences",
    text: "Pick your days, your vibes, and the most you want to spend.",
  },
  {
    title: "Get up to eight ideas",
    text: "Dime looks for plans that fit everyone.",
  },
  {
    title: "Rank them together",
    text: "The group votes, so no one person has to decide.",
  },
];

export default function HomePage() {
  return (
    <>
      <div className="top end home">
        <h1>No more awkward money talk.</h1>
        {/* Locked coins: everyone has a budget, and nobody can see it. */}
        <ul className="locked">
          {["You", "User 1", "User 2"].map((name) => (
            <li key={name}>
              <Coin size={76} />
              {name}
            </li>
          ))}
        </ul>
        <p className="lead">
          Everyone&apos;s budget stays locked. You only see plans that fit the
          whole group.
        </p>
        <Link href="/hangout" className="button">
          Plan a hangout
        </Link>
      </div>

      <div className="content">
        <ol className="steps">
          {steps.map((step) => (
            <li key={step.title}>
              <h2>{step.title}</h2>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
