// The drawings for the bottom navigation. Each one is a 24 by 24 picture.
const drawings = {
  home: <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />,
  explore: (
    <>
      <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.2" />
    </>
  ),
  plan: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2.5" />
      <path d="M8 3.5v4M16 3.5v4M12 10.5v6M9 13.5h6" />
    </>
  ),
  deals: (
    <>
      <path d="M12.6 4H19a1 1 0 0 1 1 1v6.4a2 2 0 0 1-.6 1.4l-6.6 6.6a2 2 0 0 1-2.8 0L4.6 14a2 2 0 0 1 0-2.8l6.6-6.6A2 2 0 0 1 12.6 4z" />
      <circle cx="15.8" cy="8.2" r="1" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8.5" r="4" />
      <path d="M4.5 20c.6-3.6 3.6-5.5 7.5-5.5s6.9 1.9 7.5 5.5z" />
    </>
  ),
};

// The label under each icon says what it is, so screen readers skip the drawing.
export default function NavIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {drawings[name]}
    </svg>
  );
}
