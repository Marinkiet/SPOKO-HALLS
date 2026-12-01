import { supabase } from './supabase';

export interface ApplicationInput {
  fullName: string;
  email: string;
  portfolioUrl: string;
  medium: string;
  statement: string;
  consent: boolean;
  /** Honeypot. Real visitors leave it empty. */
  website: string;
}

export interface EnquiryInput {
  artworkId: string;
  name: string;
  email: string;
  message: string;
  consent: boolean;
  website: string;
}

export type SubmitResult = { ok: true } | { ok: false; error: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateApplication(i: ApplicationInput): string | null {
  if (i.fullName.trim().length < 2) return 'Please enter your name.';
  if (!EMAIL.test(i.email.trim())) return 'Please enter a valid email address.';
  if (!/^https?:\/\/\S+\.\S+/.test(i.portfolioUrl.trim()))
    return 'Please enter your portfolio link, starting with https://';
  if (i.medium.trim().length < 2) return 'Please tell us your medium.';
  if (i.statement.trim().length < 20)
    return 'Please write at least a couple of sentences about your work.';
  if (!i.consent) return 'Please agree to our use of your details to review your application.';
  return null;
}

function validateEnquiry(i: EnquiryInput): string | null {
  if (i.name.trim().length < 2) return 'Please enter your name.';
  if (!EMAIL.test(i.email.trim())) return 'Please enter a valid email address.';
  if (i.message.trim().length < 10) return 'Please write a short message.';
  if (!i.consent) return 'Please agree to our use of your details to reply to you.';
  return null;
}

const NOT_CONNECTED =
  'Submissions are not connected yet. Add the Supabase URL and key to .env and run the database migration.';

export async function submitApplication(i: ApplicationInput): Promise<SubmitResult> {
  const problem = validateApplication(i);
  if (problem) return { ok: false, error: problem };
  if (i.website) return { ok: true }; // honeypot: pretend success, store nothing
  if (!supabase) return { ok: false, error: NOT_CONNECTED };
  const { error } = await supabase.from('artist_applications').insert({
    full_name: i.fullName.trim(),
    email: i.email.trim(),
    portfolio_url: i.portfolioUrl.trim(),
    medium: i.medium.trim(),
    statement: i.statement.trim(),
    consent: true,
  });
  return error
    ? { ok: false, error: 'We could not send your application. Please try again.' }
    : { ok: true };
}

export async function submitEnquiry(i: EnquiryInput): Promise<SubmitResult> {
  const problem = validateEnquiry(i);
  if (problem) return { ok: false, error: problem };
  if (i.website) return { ok: true };
  if (!supabase) return { ok: false, error: NOT_CONNECTED };
  const { error } = await supabase.from('enquiries').insert({
    artwork_id: i.artworkId,
    buyer_name: i.name.trim(),
    buyer_email: i.email.trim(),
    message: i.message.trim(),
    consent: true,
  });
  return error
    ? { ok: false, error: 'We could not send your enquiry. Please try again.' }
    : { ok: true };
}
