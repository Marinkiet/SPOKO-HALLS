import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';

/**
 * Tells the landing page when the gallery's images have finished loading. Falls back to
 * "ready" after a timeout so a failed file can never lock visitors out.
 */
export function useGalleryLoad(timeoutMs = 15000) {
  const { progress, active } = useProgress();
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setTimedOut(true), timeoutMs);
    return () => window.clearTimeout(id);
  }, [timeoutMs]);
  const ready = timedOut || (!active && progress >= 100);
  return { progress: Math.round(progress), ready };
}

/** A candle that lights as the gallery loads. */
export function CandleLoader({ progress, ready }: { progress: number; ready: boolean }) {
  return (
    <div
      role="progressbar"
      aria-label="Loading the gallery"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={ready ? 100 : progress}
      className="relative flex flex-col items-center gap-2"
    >
      <svg viewBox="0 0 40 70" width="34" height="60" aria-hidden="true">
        <rect x="12" y="30" width="16" height="36" rx="2" fill="#E9E3D8" />
        <line x1="20" y1="30" x2="20" y2="24" stroke="#2a2218" strokeWidth="2" />
        {/* wax fills up as the gallery loads */}
        <rect
          x="12"
          y={66 - (36 * (ready ? 100 : progress)) / 100}
          width="16"
          height={(36 * (ready ? 100 : progress)) / 100}
          rx="2"
          fill="#c9ab76"
          opacity="0.55"
        />
        {ready && (
          <>
            <path
              d="M20 4 C27 12 28 19 20 25 C12 19 13 12 20 4 Z"
              fill="#ffb64a"
              className="candle-flame"
            />
            <path d="M20 12 C23.5 16 23.5 19.5 20 22 C16.5 19.5 16.5 16 20 12 Z" fill="#fff2c4" />
          </>
        )}
      </svg>
      <p className="font-label text-[11px] tracking-[0.3em] text-grey">
        {ready ? 'THE CANDLES ARE LIT' : `LIGHTING THE CANDLES ${progress}%`}
      </p>
    </div>
  );
}
