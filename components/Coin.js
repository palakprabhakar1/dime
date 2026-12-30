// A solid coin with a thin ring inside, like an arcade token.
// It shows the text you give it, or a lock when there is no text.
// "free" turns it pistachio instead of light purple.
export default function Coin({ text, size = 60, free = false }) {
  return (
    <svg
      className={free ? "coin free" : "coin"}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      <circle className="face" cx="50" cy="50" r="48" />
      <circle className="ring" cx="50" cy="50" r="41" />
      {text ? (
        <text
          x="50"
          y="51"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={text.length < 4 ? 30 : text.length < 6 ? (text.length < 5 ? 25 : 21) : 18.5}
        >
          {text}
        </text>
      ) : (
        <>
          <rect className="lock" x="36" y="47" width="28" height="21" rx="5" />
          <path d="M41 47v-6a9 9 0 0 1 18 0v6" />
        </>
      )}
    </svg>
  );
}
