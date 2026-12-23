import DealsList from "../../components/DealsList";

export const metadata = { title: "Deals | Dime" };

export default function DealsPage() {
  return (
    <div className="stack">
      <h1>Deals near campus</h1>
      <p className="note">These are sample deals, not real offers.</p>
      <DealsList />
    </div>
  );
}