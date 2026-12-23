import HangoutForm from "../../components/HangoutForm";

export const metadata = { title: "Plan a hangout | Dime" };

export default function HangoutPage() {
  return (
    <div className="stack">
      <h1>Plan a hangout</h1>
      <p className="lead">Set your budget, then add the times you’re free.</p>
      <HangoutForm />
    </div>
  );
}
