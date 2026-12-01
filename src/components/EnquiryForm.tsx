import { useState } from 'react';
import { submitEnquiry } from '../lib/submissions';
import { WaxSealButton, WaxSealStamp } from './WaxSeal';

const field = 'field-inset px-3 py-2 text-sm';

export function EnquiryForm({ artworkId, title }: { artworkId: string; title: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending');
    setError(null);
    const result = await submitEnquiry({
      artworkId,
      name: String(f.get('name') ?? ''),
      email: String(f.get('email') ?? ''),
      message: String(f.get('message') ?? ''),
      consent: f.get('consent') === 'on',
      website: String(f.get('website') ?? ''),
    });
    if (result.ok) setState('done');
    else {
      setError(result.error);
      setState('idle');
    }
  }

  if (state === 'done') {
    return (
      <WaxSealStamp
        message={`Sealed and sent. Your enquiry about ${title} is on its way. The gallery will reply by email.`}
      />
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      <div>
        <label
          htmlFor="enq-name"
          className="mb-1 block font-label text-[11px] tracking-widest text-grey"
        >
          YOUR NAME
        </label>
        <input id="enq-name" name="name" autoComplete="name" className={field} />
      </div>
      <div>
        <label
          htmlFor="enq-email"
          className="mb-1 block font-label text-[11px] tracking-widest text-grey"
        >
          EMAIL
        </label>
        <input id="enq-email" name="email" type="email" autoComplete="email" className={field} />
      </div>
      <div>
        <label
          htmlFor="enq-msg"
          className="mb-1 block font-label text-[11px] tracking-widest text-grey"
        >
          MESSAGE
        </label>
        <textarea
          id="enq-msg"
          name="message"
          rows={3}
          className={field}
          placeholder="I would like to know more about this work."
        />
      </div>
      {/* honeypot, hidden from people */}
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
  );
}
