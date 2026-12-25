import { showPrice } from "../lib/format";
import Coin from "./Coin";

// A price on a coin. Free things get a pistachio one.
// Add "each" when the price is for one person.
export default function PriceCoin({ price, each = false }) {
  const text = showPrice(price);
  return (
    <div className="price">
      <span className="sr-only">{text}</span>
      <Coin text={text} size={62} free={price === 0} />
      {each && price > 0 && <span>each</span>}
    </div>
  );
}
