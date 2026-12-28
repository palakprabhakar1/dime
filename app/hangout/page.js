import HangoutForm from "../../components/HangoutForm";

export const metadata = { title: "Plan a hangout | Dime" };

export default function HangoutPage() {
  return (
    <>
      <div className="top end">
        <h1>Plan a hangout</h1>
        <p className="lead">Tell Dime what works for you. It finds ideas that fit everyone.</p>
      </div>
      <div className="content">
        <HangoutForm />
      </div>
    </>
  );
}
