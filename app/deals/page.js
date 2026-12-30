import DealsList from "../../components/DealsList";

export const metadata = { title: "Deals | Dime" };

export default function DealsPage() {
  return (
    <>
      <div className="top end">
        <h1>Deals near campus</h1>
      </div>
      <div className="stack content">
        <p className="quiet">
          Each deal comes from the place&apos;s own website. Prices are for one
          person, with tax.
        </p>
        <DealsList />
      </div>
    </>
  );
}