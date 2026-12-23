import HangoutForm from "../../components/HangoutForm";

export const metadata = { title: "Plan a hangout | Dime" };

export default function HangoutPage() {
  return (
    <div className="stack">
      <h1>Plan a hangout</h1>
      <p className="lead">Start with the most you want to spend.</p>
      <HangoutForm />
    </div>
  );
}
