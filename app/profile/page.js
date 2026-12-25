import SavedPlans from "../../components/SavedPlans";

export const metadata = { title: "Profile | Dime" };

export default function ProfilePage() {
  return (
    <>
      <div className="top end">
        <h1>Your saved hangouts</h1>
        <p className="lead">
          These are saved in this browser only, so you won&apos;t see them on
          other devices.
        </p>
      </div>
      <div className="stack content">
        <SavedPlans />
        <p className="note">
          Sample data: these places, prices, and friends are made up. Nothing has
          been booked.
        </p>
      </div>
    </>
  );
}
