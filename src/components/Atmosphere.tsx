import { useEffect, useRef } from 'react';

/**
 * Decorative atmosphere over the 3D scene: drifting fog, a soft lantern glow that follows
 * the cursor, and a moth that crosses the screen now and then. All pointer-events: none
 * and hidden from assistive tech. Motion is disabled for prefers-reduced-motion in CSS.
 */
export function Atmosphere({ lantern }: { lantern: boolean }) {
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!lantern || !fine || calm) return;
    let raf = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    const apply = () => {
      raf = 0;
      glow.current?.style.setProperty('--mx', `${x}px`);
      glow.current?.style.setProperty('--my', `${y}px`);
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener('pointermove', onMove);
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [lantern]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[11] overflow-hidden">
      <div className="fog fog-a" />
      <div className="fog fog-b" />
      {lantern && <div ref={glow} className="lantern" />}
      <div className="film-grain" />
      <svg className="moth" viewBox="0 0 80 60" width="44" height="33">
        <g fill="#B99A65" opacity="0.85">
          <path className="wing-l" d="M40 30 C26 8 4 10 3 30 C3 44 20 50 34 40 Z" />
          <path className="wing-r" d="M40 30 C54 8 76 10 77 30 C77 44 60 50 46 40 Z" />
          <ellipse cx="40" cy="34" rx="3.2" ry="13" fill="#E9E3D8" />
          <path
            d="M38 20 Q30 8 24 6 M42 20 Q50 8 56 6"
            stroke="#E9E3D8"
            strokeWidth="1"
            fill="none"
          />
        </g>
      </svg>
    </div>
  );
}
