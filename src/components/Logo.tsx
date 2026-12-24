/** The mark is a ticket: two notches and the line where the stub tears off. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 34 24" aria-hidden className={className}>
      <path fill="var(--color-gold)" d="M4 1h26a3 3 0 0 1 3 3v4.5a3.5 3.5 0 0 0 0 7V20a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3v-4.5a3.5 3.5 0 0 0 0-7V4a3 3 0 0 1 3-3Z" />
      <path stroke="var(--color-pine-deep)" strokeWidth="2.2" strokeDasharray="3 2.4" d="M22.5 3.2v18" />
    </svg>
  );
}
