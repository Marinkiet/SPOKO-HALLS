/** Decorative cobweb for a panel corner. Anchored to the top-right corner of its box. */
export function Cobweb({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className={`pointer-events-none ${className}`}
      fill="none"
      stroke="#E9E3D8"
      strokeWidth="0.8"
      strokeLinecap="round"
    >
      <path d="M100 0 L0 0 M100 0 L82 100 M100 0 L38 82 M100 0 L8 42 M100 0 L0 0" />
      <path d="M72 0 Q70 12 77 28" />
      <path d="M46 0 Q46 20 60 46" />
      <path d="M22 0 Q26 30 42 58" />
      <path d="M90 22 Q70 28 60 46 Q40 56 22 58" />
      <path d="M96 52 Q80 54 62 64 Q50 72 38 82" />
      <path d="M97 78 Q88 80 82 100" />
    </svg>
  );
}

/** Thin gothic divider: rule, small diamond, rule. */
export function Flourish({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 16"
      className={className}
      fill="none"
      stroke="#B99A65"
      strokeWidth="1"
    >
      <path d="M0 8 H98 M142 8 H240" opacity="0.6" />
      <path d="M98 8 Q108 2 114 8 Q108 14 98 8 Z M142 8 Q132 2 126 8 Q132 14 142 8 Z" />
      <path d="M120 2 L126 8 L120 14 L114 8 Z" fill="#B99A65" />
    </svg>
  );
}
