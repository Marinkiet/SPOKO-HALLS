import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { submitApplication } from '../lib/submissions';
import { Cobweb, Flourish } from './Ornaments';
import { WaxSealButton, WaxSealStamp } from './WaxSeal';

const field = 'field-inset px-3 py-2 text-sm';
const label = 'mb-1 block font-label text-[11px] tracking-widest text-grey';

const STEPS = [
  'Apply with a link to your portfolio and a short statement.',
  'Our curators review every application by hand.',
  'Approved artists are invited to upload and exhibit their work in the gallery.',
  'Buyers enquire about your work, and we put you in touch.',
];

export function ApplyPanel({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending');
    setError(null);
    const result = await submitApplication({
      fullName: String(f.get('name') ?? ''),
      email: String(f.get('email') ?? ''),
      portfolioUrl: String(f.get('portfolio') ?? ''),
      medium: String(f.get('medium') ?? ''),
      statement: String(f.get('statement') ?? ''),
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
      aria-label="Exhibit your work at SPOKO-HALLS"
      className="panel-aged gilt-scroll fixed inset-x-0 bottom-0 z-50 max-h-[78vh] overflow-y-auto rounded-t-lg p-6 backdrop-blur-md md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[460px] md:rounded-none"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <div className="flex items-center justify-between">
        <span className="font-label text-[11px] tracking-[0.25em] text-gold">
          THE ARTISTS&rsquo; ENTRANCE
        </span>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="gilt-outline flex items-center gap-1 px-3 py-1.5 font-label text-[11px] tracking-widest"
        >
          <X size={14} /> CLOSE
        </button>
      </div>

      <Cobweb className="absolute right-0 top-14 h-28 w-28 opacity-20" />
      <h2 className="ghost-text mt-5 font-display text-4xl font-medium text-ivory">
        Exhibit your work
      </h2>
      <Flourish className="mt-2 h-3 w-40" />
      <p className="mt-2 text-[15px] leading-relaxed text-ivory/80">
        SPOKO-HALLS exhibits independent artists working in dark, gothic, surreal, macabre,
        alternative and contemporary art. Applications are reviewed by our curators.
      </p>

      <ol className="mt-4 space-y-2 text-sm text-ivory/80">
        {STEPS.map((s, i) => (
          <li key={s} className="flex gap-3">
            <span className="font-display text-xl leading-none text-gold">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>

      {state === 'done' ? (
        <div className="mt-6">
          <WaxSealStamp message="Sealed and received. A curator will review your application and email you." />
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 space-y-3" noValidate>
          <div>
            <label htmlFor="app-name" className={label}>
              FULL NAME OR ARTIST NAME
            </label>
            <input id="app-name" name="name" autoComplete="name" className={field} />
          </div>
          <div>
            <label htmlFor="app-email" className={label}>
              EMAIL
            </label>
            <input
              id="app-email"
              name="email"
              type="email"
              autoComplete="email"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="app-portfolio" className={label}>
              PORTFOLIO LINK
            </label>
            <input
              id="app-portfolio"
              name="portfolio"
              type="url"
              placeholder="https://"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="app-medium" className={label}>
              MEDIUM
            </label>
            <input
              id="app-medium"
              name="medium"
              placeholder="Oil, ink, digital, mixed media"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="app-statement" className={label}>
              ARTIST STATEMENT
            </label>
            <textarea id="app-statement" name="statement" rows={4} className={field} />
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
            <span>
              I agree that SPOKO-HALLS may store these details to review my application and contact
              me.
            </span>
          </label>
          {error && (
            <p role="alert" className="text-sm text-alert">
              {error}
            </p>
          )}
          <WaxSealButton busy={state === 'sending'}>SUBMIT APPLICATION</WaxSealButton>
        </form>
      )}
    </motion.aside>
  );
}
