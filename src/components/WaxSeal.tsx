import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { playUiCue, soundscape } from '../lib/soundscape';

/** Irregular wax blob with an inner ring and a K. Original artwork. */
function SealArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path
        d="M50 4 C66 3 74 10 84 18 C95 28 98 40 96 54 C95 70 88 80 76 88 C64 97 50 98 38 94 C24 90 12 80 7 66 C2 52 4 38 12 26 C20 14 34 5 50 4 Z"
        fill="#7a1f2b"
      />
      <path d="M36 92 C34 98 36 104 40 102 C43 100 41 95 42 93 Z" fill="#7a1f2b" />
      <path
        d="M50 12 C63 11 73 17 80 26 C89 36 90 48 88 58 C86 70 79 78 69 83 C58 89 46 88 36 84 C25 79 17 70 14 59 C11 47 15 36 22 28 C30 18 40 13 50 12 Z"
        fill="none"
        stroke="#a63a47"
        strokeWidth="2"
      />
      <path
        d="M36 30 V70 M36 50 L62 30 M44 46 L64 70"
        fill="none"
        stroke="#a63a47"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 24 C26 16 36 11 46 10"
        fill="none"
        stroke="#d98a93"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

/** Submit button styled as a wax-sealed letter. */
export function WaxSealButton({ busy, children }: { busy: boolean; children: string }) {
  return (
    <button
      type="submit"
      onClick={() => playUiCue('press')}
      disabled={busy}
      className="group flex w-full items-center justify-center gap-3 rounded-sm border border-[#3d0e15] bg-[radial-gradient(ellipse_at_50%_0%,#9a2a38_0%,#7a1f2b_55%,#56131d_100%)] px-4 py-3 font-label text-xs font-semibold tracking-[0.25em] text-ivory shadow-[inset_0_1px_0_rgba(255,190,190,0.25),inset_0_-3px_0_rgba(0,0,0,0.3),0_4px_12px_rgba(0,0,0,0.6)] transition [text-shadow:0_-1px_0_rgba(0,0,0,0.6)] hover:shadow-[inset_0_1px_0_rgba(255,190,190,0.25),inset_0_-3px_0_rgba(0,0,0,0.3),0_4px_12px_rgba(0,0,0,0.6),0_0_22px_rgba(166,58,71,0.45)] hover:brightness-110 active:translate-y-px disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
    >
      <SealArt className="h-6 w-6 transition-transform group-hover:rotate-12" />
      {busy ? 'SEALING' : children}
    </button>
  );
}

/** Shown after a successful submission: the seal presses onto the page with a thud. */
export function WaxSealStamp({ message }: { message: string }) {
  useEffect(() => {
    void soundscape.play('seal', 0.6);
  }, []);
  return (
    <div role="status" className="flex flex-col items-center gap-4 py-4 text-center">
      <motion.div
        initial={{ scale: 1.9, opacity: 0, rotate: -18 }}
        animate={{ scale: 1, opacity: 1, rotate: -6 }}
        transition={{ type: 'spring', stiffness: 260, damping: 16, mass: 0.8 }}
        className="drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]"
      >
        <SealArt className="h-24 w-24" />
      </motion.div>
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="font-display text-xl italic text-ivory"
      >
        {message}
      </motion.p>
    </div>
  );
}
