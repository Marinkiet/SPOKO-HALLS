import type { Availability } from '../types';

export const CANDLE_LABEL: Record<Availability, string> = {
  available: 'Candle lit: available',
  reserved: 'Candle guttering: reserved',
  sold: 'Candle snuffed out: sold',
  display: 'On display, not for sale',
};

/**
 * A candle that shows an artwork's status at a glance:
 * lit = available, guttering = reserved, snuffed = sold, a gold diamond = on display only.
 */
export function CandleIcon({
  state,
  size = 22,
  title = true,
}: {
  state: Availability;
  size?: number;
  title?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 40"
      width={size * 0.6}
      height={size}
      role="img"
      aria-label={CANDLE_LABEL[state]}
    >
      {title && <title>{CANDLE_LABEL[state]}</title>}
      {state === 'display' ? (
        <path d="M12 8 L19 20 L12 32 L5 20 Z" fill="none" stroke="#B99A65" strokeWidth="2" />
      ) : (
        <>
          <rect x="7" y="18" width="10" height="20" rx="1.5" fill="#E9E3D8" />
          <path d="M7 22 Q9 26 8 30" stroke="#d6cdb8" strokeWidth="1.5" fill="none" />
          <line x1="12" y1="18" x2="12" y2="14" stroke="#2a2218" strokeWidth="1.5" />
          {state === 'available' && (
            <>
              <path
                d="M12 2 C16 7 17 11 12 14.5 C7 11 8 7 12 2 Z"
                fill="#ffb64a"
                className="candle-flame"
              />
              <path d="M12 7 C14 9.5 14 11.5 12 13.2 C10 11.5 10 9.5 12 7 Z" fill="#fff2c4" />
            </>
          )}
          {state === 'reserved' && (
            <>
              <path
                d="M12 8 C14.2 10.6 14.4 12.6 12 14.2 C9.8 12.6 10 10.6 12 8 Z"
                fill="#d9922f"
                className="candle-flame"
              />
              <path
                d="M15 6 Q17 3 15 1"
                stroke="#85818B"
                strokeWidth="1.2"
                fill="none"
                opacity="0.6"
              />
            </>
          )}
          {state === 'sold' && (
            <path
              d="M12 13 Q9 9 12 6 Q15 3 12 0"
              stroke="#85818B"
              strokeWidth="1.5"
              fill="none"
              opacity="0.7"
            />
          )}
        </>
      )}
    </svg>
  );
}
