interface Props {
  /** Height of the capital letters in px. */
  size?: number;
  className?: string;
}

/** SPOKO-HALLS wordmark. A narrow gold dash separates the two halves of the name. */
export function Wordmark({ size = 28, className = '' }: Props) {
  return (
    <span
      role="img"
      aria-label="SPOKO-HALLS"
      className={`inline-flex items-baseline font-display font-medium uppercase leading-none tracking-[0.18em] ${className}`}
      style={{ fontSize: size }}
    >
      <span aria-hidden="true">SPOKO</span>
      <span aria-hidden="true" className="mx-[0.12em] text-gold">
        -
      </span>
      <span aria-hidden="true">HALLS</span>
    </span>
  );
}
