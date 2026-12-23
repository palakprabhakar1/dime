import Link from "next/link";
import IdeaList from "../../../components/IdeaList";

export const metadata = { title: "Hangout ideas | Dime" };

export default function IdeasPage() {
  return (
    <div className="stack">
      <Link href="/hangout" className="back-link">
        <span aria-hidden="true">←</span> Edit my preferences
      </Link>
      <IdeaList />
    </div>
  );
}
