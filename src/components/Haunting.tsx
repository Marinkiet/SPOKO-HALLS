import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Ghost } from 'lucide-react';
import {
  POP_EVENT,
  canHaunt,
  nextDelayMs,
  pickEvent,
  pickViewReaction,
  pickVoice,
  type HauntContext,
} from '../lib/haunting';
import { ARTWORKS } from '../data/artworks';
import { artworkUrl } from '../lib/artwork-image';
import { soundscape } from '../lib/soundscape';
import type { Artwork } from '../types';

const STORAGE_KEY = 'kunoxok.spooks';

export function loadSpooks(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveSpooks(on: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    /* storage unavailable */
  }
}

/** Switch for whispers and scares. On by default, remembered between visits. */
export function SpooksToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      aria-label={on ? 'Turn off whispers and jump scares' : 'Turn on whispers and jump scares'}
      title={on ? 'Spooks on' : 'Spooks off'}
      className={`brass-knob ${on ? '' : 'text-grey'}`}
    >
      <Ghost size={18} />
    </button>
  );
}

let lastVoiceAt = 0;

/**
 * Called when an artwork is opened or the visitor presses Next or Previous.
 * Plays a random scary sound, sometimes a voice clip, and a brief dark pulse.
 * The caller decides whether Spooks are on.
 */
export function reactToView(): void {
  const r = pickViewReaction(Math.random(), Math.random(), Math.random());
  if (r.sfx === 'sting') soundscape.stinger(0.35);
  else void soundscape.play(r.sfx, 0.6, 0.85 + Math.random() * 0.25, (Math.random() - 0.5) * 1.4);
  window.dispatchEvent(new Event(POP_EVENT));
  const now = performance.now();
  // Keep voices from piling up when someone clicks quickly.
  if (r.voice && now - lastVoiceAt > 5000 && soundscape.isEnabled) {
    lastVoiceAt = now;
    const voice = r.voice;
    window.setTimeout(() => {
      void soundscape.voice(voice.clip);
    }, 380);
  }
}

/** Original ghost face. Hollow eyes, long mouth, drifting hair. */
function GhostFace() {
  return (
    <svg viewBox="0 0 200 260" className="h-[78vh] max-h-[640px] w-auto" aria-hidden="true">
      <defs>
        <radialGradient id="gf" cx="50%" cy="38%" r="70%">
          <stop offset="0" stopColor="#e4ded0" />
          <stop offset="1" stopColor="#8a8576" />
        </radialGradient>
      </defs>
      <g stroke="#b9b3a2" strokeWidth="1.2" fill="none" opacity="0.55">
        <path d="M40 40 C20 90 25 170 12 250" />
        <path d="M60 28 C38 100 46 180 34 258" />
        <path d="M160 40 C180 90 175 170 188 250" />
        <path d="M140 28 C162 100 154 180 166 258" />
      </g>
      <path
        d="M100 8 C142 8 164 44 164 96 C164 150 144 214 100 252 C56 214 36 150 36 96 C36 44 58 8 100 8 Z"
        fill="url(#gf)"
      />
      <ellipse cx="72" cy="96" rx="19" ry="27" fill="#0b0a10" />
      <ellipse cx="128" cy="96" rx="19" ry="27" fill="#0b0a10" />
      <circle cx="74" cy="100" r="3" fill="#e9e3d8" opacity="0.7" />
      <circle cx="130" cy="100" r="3" fill="#e9e3d8" opacity="0.7" />
      <path d="M94 124 Q100 140 106 124" fill="none" stroke="#5c584e" strokeWidth="3" />
      <path d="M70 176 Q100 160 130 176 Q136 206 100 232 Q64 206 70 176 Z" fill="#0b0a10" />
    </svg>
  );
}

interface Props extends Omit<HauntContext, 'tabHidden'> {}

export function Haunting(props: Props) {
  const [slamArtwork, setSlamArtwork] = useState<Artwork | null>(null);
  const latest = useRef(props);
  latest.current = props;
  const lastScare = useRef<number | null>(null);
  const slamTimers = useRef<number[]>([]);
  const [pop, setPop] = useState(0);

  const cancelSlam = useCallback(() => {
    for (const timer of slamTimers.current) window.clearTimeout(timer);
    slamTimers.current = [];
    document.body.classList.remove('shake');
    setSlamArtwork(null);
  }, []);

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onPop = () => {
      if (!calm) setPop((n) => n + 1);
    };
    window.addEventListener(POP_EVENT, onPop);
    return () => {
      window.removeEventListener(POP_EVENT, onPop);
    };
  }, []);

  // An open artwork, form or dialog cancels an in-progress slam immediately.
  useEffect(() => {
    if (!props.enabled || !props.entered || props.panelOpen || props.reducedMotion) {
      cancelSlam();
    }
  }, [cancelSlam, props.enabled, props.entered, props.panelOpen, props.reducedMotion]);

  // Never leave a full-screen scare running after the visitor backgrounds the tab.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) cancelSlam();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [cancelSlam]);

  useEffect(() => {
    if (!props.enabled || !props.entered) return;
    const fast = new URLSearchParams(window.location.search).get('spooks') === 'fast';
    // The first slam arrives within 6–10 seconds. Later scares still require the 150s gap.
    lastScare.current = null;
    let firstCheck = true;
    let timer = 0;
    let cleared = false;

    const schedule = () => {
      const isFirstCheck = firstCheck;
      firstCheck = false;
      const delay = isFirstCheck ? 6_000 + Math.random() * 4_000 : nextDelayMs(fast, Math.random());
      timer = window.setTimeout(() => {
        if (cleared) return;
        const ctx: HauntContext = { ...latest.current, tabHidden: document.hidden };
        if (canHaunt(ctx)) {
          const msSinceLastScare =
            lastScare.current === null
              ? Number.POSITIVE_INFINITY
              : performance.now() - lastScare.current;
          const event = pickEvent(ctx, isFirstCheck ? 0.1 : Math.random(), msSinceLastScare);
          if (event === 'whisper') {
            const voice = pickVoice(Math.random());
            void soundscape.voice(voice.clip);
          } else if (event === 'scare') {
            const artwork = ARTWORKS[Math.floor(Math.random() * ARTWORKS.length)];
            if (artwork) {
              lastScare.current = performance.now();
              setSlamArtwork(artwork);
              document.body.classList.add('shake');
              slamTimers.current.push(
                window.setTimeout(() => document.body.classList.remove('shake'), 450),
                window.setTimeout(() => soundscape.thud(1.15), 280),
                window.setTimeout(() => setSlamArtwork(null), 1900),
              );
            }
          }
        }
        schedule();
      }, delay);
    };
    schedule();
    return () => {
      cleared = true;
      window.clearTimeout(timer);
      cancelSlam();
    };
  }, [cancelSlam, props.enabled, props.entered]);

  useEffect(() => () => cancelSlam(), [cancelSlam]);

  return (
    <>
      {pop > 0 && (
        <motion.div
          key={pop}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[44]"
          style={{ background: 'radial-gradient(ellipse at center, transparent 30%, #000 100%)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.75, 0] }}
          transition={{ duration: 0.7, times: [0, 0.15, 1] }}
        />
      )}
      <AnimatePresence>
        {slamArtwork &&
          props.enabled &&
          props.entered &&
          !props.panelOpen &&
          !props.reducedMotion &&
          !document.hidden && (
            <motion.div
              role="status"
              aria-label="A gallery artwork surges toward you"
              className="pointer-events-none fixed inset-0 z-[70] overflow-hidden bg-black"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 1.9, times: [0, 0.12, 0.72, 1], ease: 'easeOut' }}
            >
              <motion.img
                key={slamArtwork.id}
                src={artworkUrl(slamArtwork)}
                alt=""
                className="h-full w-full object-cover"
                style={{ transformOrigin: '50% 50%' }}
                initial={{ scale: 0.08, opacity: 0, filter: 'blur(18px) brightness(0.45)' }}
                animate={{
                  scale: [0.08, 1.05, 1.35],
                  opacity: [0, 1, 1, 0],
                  filter: [
                    'blur(18px) brightness(0.45)',
                    'blur(0px) brightness(1.05)',
                    'blur(0px) brightness(0.9)',
                    'blur(8px) brightness(0.35)',
                  ],
                }}
                transition={{
                  duration: 1.9,
                  times: [0, 0.22, 0.7, 1],
                  ease: 'easeInOut',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(0,0,0,0.8)_100%)]"
              />
            </motion.div>
          )}
      </AnimatePresence>
    </>
  );
}
