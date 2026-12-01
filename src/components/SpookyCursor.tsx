import { useEffect, useRef, useState } from 'react';

type Mode = 'ring' | 'eye' | 'keyhole';

/**
 * Replaces the pointer over the 3D gallery only. An open eye over artworks, a keyhole over
 * the Artists' Entrance and hidden notes, a small gold ring elsewhere. Forms, buttons and
 * panels keep the normal system cursor. Desktop mice only.
 *
 * The 3D scene signals what is under the pointer through document.body.style.cursor:
 * pointer = artwork, alias = door, help = hidden note.
 */
export function SpookyCursor() {
  const el = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('ring');
  const [visible, setVisible] = useState(false);
  const modeRef = useRef<Mode>('ring');

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    let overCanvas = false;

    const apply = () => {
      raf = 0;
      if (el.current) el.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      const c = document.body.style.cursor;
      const next: Mode =
        c === 'pointer' ? 'eye' : c === 'alias' || c === 'help' ? 'keyhole' : 'ring';
      if (next !== modeRef.current) {
        modeRef.current = next;
        setMode(next);
      }
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const onCanvas = e.target instanceof HTMLCanvasElement;
      if (onCanvas !== overCanvas) {
        overCanvas = onCanvas;
        document.body.classList.toggle('spook-cursor', onCanvas);
        setVisible(onCanvas);
      }
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      overCanvas = false;
      document.body.classList.remove('spook-cursor');
      setVisible(false);
    };
    window.addEventListener('pointermove', onMove);
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.body.classList.remove('spook-cursor');
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={el}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[60]"
      style={{ opacity: visible ? 1 : 0, transition: 'opacity 150ms' }}
    >
      <div
        className="-ml-5 -mt-5 h-10 w-10 transition-transform duration-200"
        style={{ transform: mode === 'ring' ? 'scale(0.55)' : 'scale(1)' }}
      >
        {mode === 'ring' && (
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <circle cx="20" cy="20" r="14" fill="none" stroke="#B99A65" strokeWidth="2" />
            <circle cx="20" cy="20" r="2.5" fill="#E9E3D8" />
          </svg>
        )}
        {mode === 'eye' && (
          <svg
            viewBox="0 0 40 40"
            className="h-full w-full drop-shadow-[0_0_6px_rgba(185,154,101,0.6)]"
          >
            <path
              d="M2 20 Q20 3 38 20 Q20 37 2 20 Z"
              fill="#101014"
              stroke="#B99A65"
              strokeWidth="2"
            />
            <circle cx="20" cy="20" r="8" fill="#E9E3D8" />
            <circle cx="20" cy="20" r="4" fill="#101014" />
            <circle cx="22" cy="18" r="1.3" fill="#E9E3D8" />
          </svg>
        )}
        {mode === 'keyhole' && (
          <svg
            viewBox="0 0 40 40"
            className="h-full w-full drop-shadow-[0_0_6px_rgba(185,154,101,0.6)]"
          >
            <circle cx="20" cy="20" r="18" fill="#101014" stroke="#B99A65" strokeWidth="2" />
            <circle cx="20" cy="16" r="5" fill="#E9E3D8" />
            <path d="M17 19 L23 19 L25 31 L15 31 Z" fill="#E9E3D8" />
          </svg>
        )}
      </div>
    </div>
  );
}
