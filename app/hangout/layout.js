import { IdeasProvider } from "../../components/IdeasContext";
import Progress from "../../components/Progress";

// Wraps every hangout screen, so they share ideas and the progress bar.
export default function HangoutLayout({ children }) {
  return (
    <IdeasProvider>
      <Progress />
      {children}
    </IdeasProvider>
  );
}
