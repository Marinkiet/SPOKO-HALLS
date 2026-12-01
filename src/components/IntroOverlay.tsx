import { motion } from 'framer-motion';
import { Wordmark } from './Wordmark';
import { Cobweb, Flourish } from './Ornaments';
import { CandleLoader, useGalleryLoad } from './CandleLoader';

export const DEMO_NOTICE =
  'Demonstration collection: photographs from the Pexels free library, credited to their photographers and not for sale. Independent artists exhibit here by application.';

interface Props {
  onExplore: () => void;
  onExhibit: () => void;
}

export function IntroOverlay({ onExplore, onExhibit }: Props) {
  const { progress, ready } = useGalleryLoad();
  return (
    <motion.div
      className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-y-auto bg-void px-6 py-10 text-center"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 1.2 } }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,#29213D_0%,#19191F_45%,#101014_80%)] opacity-80" />
      <div className="pointer-events-none absolute left-1/2 top-[-10%] h-[70vh] w-[70vh] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.7)_100%)]" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="film-grain" />
      </div>

      <Cobweb className="absolute right-0 top-0 h-40 w-40 opacity-25 sm:h-64 sm:w-64" />
      <Cobweb className="absolute left-0 top-0 h-40 w-40 -scale-x-100 opacity-25 sm:h-64 sm:w-64" />
      <motion.div
        className="flicker relative text-ivory"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.6, ease: 'easeOut' }}
      >
        <Wordmark size={64} className="max-sm:!text-[2.4rem]" />
      </motion.div>

      <motion.h1
        className="ghost-text relative mt-8 font-display text-3xl font-medium tracking-[0.22em] text-gold sm:text-4xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 1.4 }}
      >
        WHERE ART FINDS ITS DARK SIDE.
      </motion.h1>

      <Flourish className="relative mt-5 h-3 w-48" />
      <motion.p
        className="relative mt-5 max-w-xl text-base leading-relaxed text-ivory/80"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 1.4 }}
      >
        Discover extraordinary work from independent artists exploring the unusual, surreal, gothic
        and beautifully unconventional.
      </motion.p>

      <motion.div
        className="relative mt-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
      >
        <CandleLoader progress={progress} ready={ready} />
      </motion.div>

      <motion.div
        className="relative mt-6 flex flex-col items-center gap-3 sm:flex-row"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.9, duration: 1 }}
      >
        <button
          type="button"
          onClick={onExplore}
          disabled={!ready}
          autoFocus
          className="brass-plate min-w-[15rem] px-9 py-3 font-label text-xs font-semibold tracking-[0.3em]"
        >
          EXPLORE THE GALLERY
        </button>
        <button
          type="button"
          onClick={onExhibit}
          disabled={!ready}
          className="gilt-outline min-w-[15rem] px-9 py-3 font-label text-xs font-semibold tracking-[0.3em]"
        >
          EXHIBIT YOUR WORK
        </button>
      </motion.div>

      <motion.p
        className="relative mt-10 max-w-md font-display text-xl italic text-ivory/70"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.4, duration: 1.4 }}
      >
        Every artwork has a story. Every artist has a perspective. SPOKO-HALLS brings them together.
      </motion.p>

      <p className="relative mt-8 font-label text-[11px] tracking-[0.35em] text-grey">
        DISCOVER. EXHIBIT. COLLECT.
      </p>
      <p className="relative mt-3 max-w-lg text-xs text-grey">{DEMO_NOTICE}</p>
    </motion.div>
  );
}
