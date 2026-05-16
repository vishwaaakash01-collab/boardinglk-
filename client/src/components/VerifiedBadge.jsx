export default function VerifiedBadge({ className = "" }) {
  return (
    <span
      title="Verified landlord"
      className={`inline-flex items-center gap-1 text-secondary text-xs font-semibold ${className}`}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1.2 14.2L7 11.4l1.4-1.4 2.4 2.4 4.8-4.8L17 9l-6.2 6.2z" />
      </svg>
      Verified
    </span>
  );
}
