import { showPrice } from "../lib/format";
import Coin from "./Coin";

// A price on a coin. Free things get a pistachio one.
// Add "each" when the price is for one person, and "browse" for places that are
// free to walk into. A price of null means we don't know it.
// "text" puts something else on the coin, like "½ off".
export default function PriceCoin({ price, browse = false, text: customText, each = false, size = 62 }) {
  const text = customText ?? (browse ? "Browse" : price === null ? "?" : showPrice(price));
  return (
    <div className="price">
      <span className="sr-only">{text === "?" ? "Price not checked" : text}</span>
      <Coin text={text} size={size} free={price === 0 && !browse} />
      {each && price > 0 && <span>each</span>}
    </div>
  );
}
