import { IdeasProvider } from "../../components/IdeasContext";

// Wraps both hangout screens, so the form can hand its ideas to the next one.
export default function HangoutLayout({ children }) {
  return <IdeasProvider>{children}</IdeasProvider>;
}
