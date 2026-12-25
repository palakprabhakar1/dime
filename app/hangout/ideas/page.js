import Link from "next/link";
import IdeaList from "../../../components/IdeaList";
import { sampleFriends } from "../../../data/sampleFriends";

export const metadata = { title: "Hangout ideas | Dime" };

export default function IdeasPage() {
  // Only these two details go to the browser. Budgets stay on the server.
  const friends = sampleFriends.map(({ name, finishesFirst }) => ({
    name,
    finishesFirst,
  }));

  return (
    <>
      <div className="top">
        <Link href="/hangout" className="back-link">
          <span aria-hidden="true">←</span> Edit my preferences
        </Link>
      </div>
      <IdeaList friends={friends} />
    </>
  );
}
