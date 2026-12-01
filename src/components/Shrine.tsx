import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, X } from 'lucide-react';
import { ARTWORKS, formatPrice } from '../data/artworks';
import { artworkUrl } from '../lib/artwork-image';
import { submitEnquiry } from '../lib/submissions';
import { CandleIcon } from './CandleIcon';
import { WaxSealButton, WaxSealStamp } from './WaxSeal';

const field = 'field-inset px-3 py-2 text-sm';

/** Button for the control column. Shows how many candles are lit. */
export function ShrineButton({ count, onOpen }: { count: number; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open your shrine. ${count} candle${count === 1 ? '' : 's'} lit`}
      title="Your shrine"
      className="brass-knob relative"
    >
      <Flame size={18} />
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#a63a47,#7a1f2b_60%,#4e121a)] px-1 text-[10px] font-semibold text-ivory shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
          {count}
        </span>
      )}
    </button>
  );
}

interface Props {
  candles: string[];
  onClose: () => void;
  onOpenWork: (id: string) => void;
  onSnuff: (id: string) => void;
}

/** The visitor's saved works. Lit candles, with one enquiry for everything that is for sale. */
export function ShrineDrawer({ candles, onClose, onOpenWork, onSnuff }: Props) {
  const works = ARTWORKS.filter((a) => candles.includes(a.id));
  const enquirable = works.filter(
    (a) => a.availability === 'available' || a.availability === 'reserved',
  );
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const list = enquirable.map((a) => `${a.accession} ${a.title} by ${a.artist}`).join('; ');
    setState('sending');
    setError(null);
    const result = await submitEnquiry({
      artworkId: 'shrine',
      name: String(f.get('name') ?? ''),
      email: String(f.get('email') ?? ''),
      message: `Enquiry about: ${list}. ${String(f.get('message') ?? '')}`.trim(),
      consent: f.get('consent') === 'on',
      website: String(f.get('website') ?? ''),
    });
    if (result.ok) setState('done');
    else {
      setError(result.error);
      setState('idle');
    }
  }

  return (
    <motion.aside
      role="dialog"
      aria-label="Your shrine"
      className="panel-aged gilt-scroll fixed inset-x-0 bottom-0 z-50 max-h-[80vh] overflow-y-auto rounded-t-lg p-6 backdrop-blur-md md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[440px] md:rounded-none"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <div className="flex items-center justify-between">
        <span className="font-label text-[11px] tracking-[0.25em] text-gold">YOUR SHRINE</span>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="gilt-outline flex items-center gap-1 px-3 py-1.5 font-label text-[11px] tracking-widest"
        >
          <X size={14} /> CLOSE
        </button>
      </div>
      <h2 className="ghost-text mt-4 font-display text-4xl font-medium text-ivory">
        Candles you have lit
      </h2>
      <p className="mt-1 text-sm text-ivory/70">
        Light a candle on any artwork to keep it here. They are remembered on this device.
      </p>

      {works.length === 0 ? (
        <p className="ebony-card mt-6 !p-4 font-display text-lg italic text-ivory/80">
          The shrine is dark. Open an artwork and light a candle to keep it close.
        </p>
      ) : (
        <ul className="mt-5 space-y-2">
          <AnimatePresence initial={false}>
            {works.map((a) => (
              <motion.li
                key={a.id}
                layout
                exit={{ opacity: 0, height: 0 }}
                className="ebony-card flex items-center gap-3 !p-2"
              >
                <img
                  src={artworkUrl(a)}
                  alt=""
                  className="gilt-frame gilt-frame-sm h-14 w-11 shrink-0 object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWork(a.id);
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block truncate font-display text-lg text-ivory">{a.title}</span>
                  <span className="block truncate text-xs text-grey">
                    {a.accession} · {a.artist} ·{' '}
                    {a.availability === 'display' ? 'Not for sale' : formatPrice(a.priceZar)}
                  </span>
                </button>
                <CandleIcon state={a.availability} size={26} />
                <button
                  type="button"
                  aria-label={`Snuff the candle for ${a.title}`}
                  onClick={() => onSnuff(a.id)}
                  className="rounded-full p-1 text-grey hover:text-ivory"
                >
                  <X size={16} />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {works.length > 0 && (
        <section className="mt-6">
          <h3 className="font-label text-[11px] tracking-[0.25em] text-gold">
            ENQUIRE ABOUT YOUR SHRINE
          </h3>
          {enquirable.length === 0 ? (
            <p className="mt-2 text-sm text-ivory/70">
              The works in your shrine are on display only, or already sold, so there is nothing to
              enquire about yet.
            </p>
          ) : state === 'done' ? (
            <div className="mt-3">
              <WaxSealStamp message="Sealed and sent. The gallery will reply about your shrine by email." />
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-3 space-y-3" noValidate>
              <p className="text-xs text-ivory/70">
                One message covering {enquirable.length} work{enquirable.length === 1 ? '' : 's'}:{' '}
                {enquirable.map((a) => a.accession).join(', ')}.
              </p>
              <div>
                <label
                  htmlFor="sh-name"
                  className="mb-1 block font-label text-[11px] tracking-widest text-grey"
                >
                  YOUR NAME
                </label>
                <input id="sh-name" name="name" autoComplete="name" className={field} />
              </div>
              <div>
                <label
                  htmlFor="sh-email"
                  className="mb-1 block font-label text-[11px] tracking-widest text-grey"
                >
                  EMAIL
                </label>
                <input
                  id="sh-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className={field}
                />
              </div>
              <div>
                <label
                  htmlFor="sh-msg"
                  className="mb-1 block font-label text-[11px] tracking-widest text-grey"
                >
                  MESSAGE (OPTIONAL)
                </label>
                <textarea id="sh-msg" name="message" rows={2} className={field} />
              </div>
              <input
                name="website"
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />
              <label className="flex items-start gap-2 text-xs text-ivory/75">
                <input type="checkbox" name="consent" className="mt-0.5 accent-[#B99A65]" />
                <span>I agree that SPOKO-HALLS may use my details to reply to this enquiry.</span>
              </label>
              {error && (
                <p role="alert" className="text-sm text-alert">
                  {error}
                </p>
              )}
              <WaxSealButton busy={state === 'sending'}>SEND ENQUIRY</WaxSealButton>
            </form>
          )}
        </section>
      )}
    </motion.aside>
  );
}
