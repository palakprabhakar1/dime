import Link from "next/link";
import FinalPlan from "../../../components/FinalPlan";
import { sampleFriends } from "../../../data/sampleFriends";

export const metadata = { title: "Final hangout | Dime" };

export default function FinalPage() {
  // Only names go to the browser. Budgets stay on the server.
  const names = ["You", ...sampleFriends.map((friend) => friend.name)];

  return (
    <>
      <div className="top">
        <Link href="/hangout/ideas" className="back-link">
          <span aria-hidden="true">←</span> Back to the ideas
        </Link>
      </div>
      <FinalPlan names={names} />
    </>
  );
}
