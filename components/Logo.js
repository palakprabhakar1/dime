import Link from "next/link";

// Three stacked coins, one per person, and a coin for the dot of the i.
export default function Logo() {
  return (
    <Link href="/" className="logo" aria-label="Dime home">
      <svg className="stack-mark" viewBox="6 6 88 96" aria-hidden="true">
        {[70, 48, 26].map((y) => (
          <g key={y}>
            <path d={`M12 ${y}v11a38 13 0 0 0 76 0V${y}z`} />
            <ellipse cx="50" cy={y} rx="38" ry="13" />
          </g>
        ))}
      </svg>
      <span aria-hidden="true">
        d
        <span className="coin-i">
          {/* This "ı" has no dot, so the coin can take its place. */}ı
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" />
          </svg>
        </span>
        me
      </span>
    </Link>
  );
}
