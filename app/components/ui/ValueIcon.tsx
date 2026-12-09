// Line icons for the four core values, in the same 24px stroke style as the
// rest of the site's UI icons. Chosen by position so translated value lists
// (which carry emoji that rendered as garbled text) still get the right icon.

const PATHS: string[][] = [
  // Integrity: scales
  ['M12 3v18', 'M7 21h10', 'M5 7h14', 'M5 7l-3 7a4 4 0 0 0 6 0L5 7z', 'M19 7l-3 7a4 4 0 0 0 6 0l-3-7z'],
  // Responsibility: shield with check
  ['M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z', 'M8.5 12l2.5 2.5 4.5-5'],
  // Trust: handshake
  ['M3 11l4-4 5 2 5-2 4 4', 'M7 7l-4 4 6 6 2-2', 'M17 7l4 4-6 6-2-2', 'M9 17l2 2', 'M12 9l-3 3 2 2 3-3'],
  // Cooperative effort: people
  ['M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6', 'M16 5.2a3 3 0 0 1 0 5.6', 'M18 14.3c1.8.9 3 2.9 3 5.2'],
];

export default function ValueIcon({ index, className = 'w-6 h-6' }: { index: number; className?: string }) {
  const paths = PATHS[index % PATHS.length];
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
