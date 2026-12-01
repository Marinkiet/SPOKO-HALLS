import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Flame, X } from 'lucide-react';
import { CandleIcon } from './CandleIcon';
import { ARTWORKS, WINGS, formatPrice } from '../data/artworks';
import { artworkUrl } from '../lib/artwork-image';
import { EnquiryForm } from './EnquiryForm';
import { Cobweb, Flourish } from './Ornaments';
import type { Artwork } from '../types';

interface Props {
  exhibitId: string;
  onClose: () => void;
  onNavigate: (id: string) => void;
  lit: boolean;
  onToggleCandle: () => void;
}

const STATUS_LABEL: Record<Artwork['availability'], string> = {
  available: 'AVAILABLE',
  reserved: 'RESERVED',
  sold: 'SOLD',
  display: 'ON DISPLAY',
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-grey/20 py-1.5 text-sm">
      <dt className="font-label text-[11px] tracking-widest text-grey">{label}</dt>
      <dd className="text-right text-ivory/90">{children}</dd>
    </div>
  );
}

export function ExhibitModal({ exhibitId, onClose, onNavigate, lit, onToggleCandle }: Props) {
  const index = ARTWORKS.findIndex((a) => a.id === exhibitId);
  const art = ARTWORKS[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input,textarea')) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && e.shiftKey && index < ARTWORKS.length - 1)
        onNavigate(ARTWORKS[index + 1].id);
      if (e.key === 'ArrowLeft' && e.shiftKey && index > 0) onNavigate(ARTWORKS[index - 1].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, onClose, onNavigate]);

  if (!art) return null;
  const wing = WINGS.find((w) => w.id === art.wing)!;
  const prev = ARTWORKS[index - 1];
  const next = ARTWORKS[index + 1];
  const forSale = art.availability !== 'display';
  const canEnquire = art.availability === 'available' || art.availability === 'reserved';

  return (
    <motion.aside
      role="dialog"
      aria-modal="false"
      aria-label={`Artwork: ${art.title} by ${art.artist}`}
      className="panel-aged fixed inset-x-0 bottom-0 z-30 flex max-h-[64vh] flex-col rounded-t-lg backdrop-blur-md md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[440px] md:rounded-none"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <Cobweb className="absolute right-0 top-[3.4rem] h-24 w-24 opacity-20" />
      <div className="mx-2 mt-2 flex items-center justify-between gap-2 border-b border-gold/20 px-4 py-3">
        <span className="font-label text-[11px] tracking-[0.25em]" style={{ color: wing.color }}>
          {art.accession} · {wing.name.toUpperCase()}
        </span>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="gilt-outline flex items-center gap-1 px-3 py-1.5 font-label text-[11px] tracking-widest"
        >
          <X size={14} /> BACK TO GALLERY
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={art.id}
          className="gilt-scroll mx-2 space-y-5 overflow-y-auto px-4 py-5"
          initial={{ opacity: 0, filter: 'blur(6px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, filter: 'blur(6px)' }}
          transition={{ duration: 0.4 }}
        >
          <div>
            <h2 className="ghost-text font-display text-4xl font-medium leading-tight text-ivory">
              {art.title}
            </h2>
            <p className="mt-1 font-display text-xl italic text-gold">
              {art.artist}, {art.year}
            </p>
            <Flourish className="mt-3 h-3 w-40" />
            <button
              type="button"
              onClick={onToggleCandle}
              aria-pressed={lit}
              className="gilt-outline mt-3 inline-flex items-center gap-2 px-3 py-1.5 font-label text-[11px] tracking-widest"
            >
              <Flame size={14} className={lit ? 'text-[#ffb64a]' : ''} />
              {lit ? 'CANDLE LIT IN YOUR SHRINE' : 'LIGHT A CANDLE'}
            </button>
          </div>

          {art.art.video ? (
            <video
              src={art.art.video}
              poster={artworkUrl(art)}
              aria-label={`${art.title}, ${art.medium}`}
              className="gilt-frame mx-auto max-h-64 w-auto md:max-h-80"
              autoPlay
              loop
              muted
              playsInline
              controls
            />
          ) : (
            <img
              src={artworkUrl(art)}
              alt={`${art.title} by ${art.artist}, ${art.medium}`}
              className="gilt-frame mx-auto max-h-64 w-auto object-contain md:max-h-80"
            />
          )}

          <p className="text-[15px] leading-relaxed text-ivory/85">{art.statement}</p>

          <dl className="ebony-card">
            <Row label="MEDIUM">{art.medium}</Row>
            <Row label="SIZE">{art.dimensions}</Row>
            <Row label="PRICE">{forSale ? formatPrice(art.priceZar) : 'Not for sale'}</Row>
            <Row label="STATUS">
              <span
                className={`inline-flex items-center gap-2 ${art.availability === 'available' ? 'text-gold' : 'text-grey'}`}
              >
                <CandleIcon state={art.availability} size={20} />
                {STATUS_LABEL[art.availability]}
              </span>
            </Row>
          </dl>

          <section>
            <h3 className="font-label text-[11px] tracking-[0.25em] text-gold">THE ARTIST</h3>
            <p className="mt-1 text-sm leading-relaxed text-ivory/80">
              <span className="font-semibold text-ivory">{art.artist}.</span> {art.artistBio}
            </p>
          </section>

          {forSale && (
            <section>
              <h3 className="font-label text-[11px] tracking-[0.25em] text-gold">
                {canEnquire ? 'ENQUIRE ABOUT THIS WORK' : 'THIS WORK HAS FOUND A HOME'}
              </h3>
              <div className="mt-3">
                {canEnquire ? (
                  <EnquiryForm artworkId={art.id} title={art.title} />
                ) : (
                  <p className="text-sm text-ivory/75">
                    This piece is sold. Browse the rest of the gallery, or ask about similar work
                    from the artist.
                  </p>
                )}
              </div>
            </section>
          )}

          <p className="text-xs leading-relaxed text-grey">
            {art.credit ?? 'Demonstration work by a fictional artist, created for SPOKO-HALLS.'}
          </p>
        </motion.div>
      </AnimatePresence>

      <div className="mx-2 mb-2 mt-auto flex items-center justify-between border-t border-gold/20 px-4 py-3">
        <button
          type="button"
          disabled={!prev}
          onClick={() => prev && onNavigate(prev.id)}
          aria-label="Previous artwork"
          className="flex items-center gap-1 text-sm text-gold disabled:opacity-30 enabled:hover:text-ivory"
        >
          <ChevronLeft size={18} /> Previous
        </button>
        <button
          type="button"
          disabled={!next}
          onClick={() => next && onNavigate(next.id)}
          aria-label="Next artwork"
          className="flex items-center gap-1 text-sm text-gold disabled:opacity-30 enabled:hover:text-ivory"
        >
          Next <ChevronRight size={18} />
        </button>
      </div>
    </motion.aside>
  );
}
