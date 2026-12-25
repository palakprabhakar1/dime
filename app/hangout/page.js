import HangoutForm from "../../components/HangoutForm";

export const metadata = { title: "Plan a hangout | Dime" };

export default function HangoutPage() {
  return (
    <>
      <div className="top end">
        <h1>Plan a hangout</h1>
        <p className="lead">Set your budget, when you’re free, where to go, and the vibe.</p>
      </div>
      <div className="content">
        <HangoutForm />
      </div>
    </>
  );
}
