import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, FileSearch, List, X } from 'lucide-react';
import { ARTWORKS, WINGS } from '../data/artworks';
import { DEMO_NOTICE } from './IntroOverlay';
import { Wordmark } from './Wordmark';
import type { NavInput } from './HallwayNavigation';
import { playUiCue } from '../lib/soundscape';
import type { WingId } from '../types';

interface Props {
  wing: WingId;
  secretsFound: number;
  secretsTotal: number;
  hidden: boolean;
  input: React.MutableRefObject<NavInput>;
  onSelect: (id: string) => void;
}

function PadButton({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: React.ReactNode;
  onPress: (down: boolean) => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => playUiCue('press')}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onPress(true);
      }}
      onPointerUp={() => onPress(false)}
      onPointerCancel={() => onPress(false)}
      className="brass-knob h-12 w-12 touch-none select-none"
    >
      {icon}
    </button>
  );
}

export function ArchiveInformation({
  wing,
  secretsFound,
  secretsTotal,
  hidden,
  input,
  onSelect,
}: Props) {
  const [indexOpen, setIndexOpen] = useState(false);
  const closeIndex = () => {
    setIndexOpen(false);
    playUiCue('close');
  };
  const era = WINGS.find((e) => e.id === wing)!;

  return (
    <>
      <header className="pointer-events-none fixed left-0 top-0 z-20 p-4 sm:p-6">
        <Wordmark size={22} className="text-ivory drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]" />
        <AnimatePresence mode="wait">
          <motion.div
            key={wing}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <p className="font-label text-[11px] tracking-[0.28em]" style={{ color: era.color }}>
              {era.name.toUpperCase()}
            </p>
            <p className="max-w-[16rem] font-sans text-xs text-white/60">{era.blurb}</p>
          </motion.div>
        </AnimatePresence>
        {secretsTotal > 0 && (
          <p className="mt-2 flex items-center gap-1 font-label text-[11px] tracking-widest text-gold/80">
            <FileSearch size={12} /> ARTIST NOTES {secretsFound}/{secretsTotal}
          </p>
        )}
      </header>

      {!hidden && (
        <>
          <div className="fixed bottom-16 left-4 z-20 grid grid-cols-3 grid-rows-2 gap-1 md:hidden">
            <span />
            <PadButton
              label="Walk forward"
              icon={<ArrowUp size={20} />}
              onPress={(d) => (input.current.forward = d ? 1 : 0)}
            />
            <span />
            <PadButton
              label="Step left"
              icon={<ArrowLeft size={20} />}
              onPress={(d) => (input.current.strafe = d ? -1 : 0)}
            />
            <PadButton
              label="Walk backward"
              icon={<ArrowDown size={20} />}
              onPress={(d) => (input.current.forward = d ? -1 : 0)}
            />
            <PadButton
              label="Step right"
              icon={<ArrowRight size={20} />}
              onPress={(d) => (input.current.strafe = d ? 1 : 0)}
            />
          </div>
          <p className="pointer-events-none fixed bottom-14 left-1/2 z-10 hidden -translate-x-1/2 font-label text-[11px] tracking-[0.25em] text-white/45 md:block">
            WHEEL OR W/S TO WALK · A/D TO STEP · MOVE THE MOUSE TO LOOK · F FOR FLASHLIGHT · CLICK
            AN ARTWORK
          </p>
          <button
            type="button"
            onClick={() => {
              setIndexOpen(true);
              playUiCue('open');
            }}
            className="brass-plate fixed bottom-16 right-4 z-20 flex items-center gap-2 px-7 py-2 font-label text-xs font-semibold tracking-widest md:bottom-14"
          >
            <List size={14} /> GALLERY INDEX
          </button>
        </>
      )}

      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-void/90 to-transparent px-4 pb-2 pt-6 text-center text-[10px] leading-snug text-white/55">
        {DEMO_NOTICE}
      </footer>

      <AnimatePresence>
        {indexOpen && (
          <motion.div
            className="fixed inset-0 z-40 flex items-end justify-center bg-void/70 p-4 backdrop-blur-sm sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeIndex}
          >
            <div
              role="dialog"
              aria-label="Gallery index"
              className="panel-aged gilt-scroll max-h-[80vh] w-full max-w-md overflow-y-auto rounded-sm p-6"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.key === 'Escape' && closeIndex()}
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="ghost-text font-display text-3xl text-ivory">Gallery Index</h2>
                <button
                  type="button"
                  autoFocus
                  aria-label="Close gallery index"
                  onClick={closeIndex}
                  className="brass-knob h-9 w-9"
                >
                  <X size={20} />
                </button>
              </div>
              {WINGS.map((w) => (
                <div key={w.id} className="mb-3">
                  <p
                    className="font-label text-[11px] tracking-[0.25em]"
                    style={{ color: w.color }}
                  >
                    {w.name.toUpperCase()}
                  </p>
                  <ul>
                    {ARTWORKS.filter((e) => e.wing === w.id).map((e) => (
                      <li key={e.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setIndexOpen(false);
                            onSelect(e.id);
                          }}
                          className="w-full rounded-sm border-b border-gold/10 px-2 py-1.5 text-left text-sm text-white/85 transition hover:translate-x-1 hover:bg-gold/10 hover:text-ivory hover:[text-shadow:0_0_10px_rgba(167,155,208,0.6)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-ivory"
                        >
                          <span className="font-label text-gold/80">{e.accession}</span> {e.title},{' '}
                          {e.artist}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
