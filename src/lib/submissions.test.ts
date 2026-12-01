import { describe, expect, it } from 'vitest';
import { submitApplication, submitEnquiry } from './submissions';

const goodApp = {
  fullName: 'Test Artist',
  email: 'artist@example.com',
  portfolioUrl: 'https://example.com/portfolio',
  medium: 'Oil on canvas',
  statement: 'I paint quiet, strange interiors and the people missing from them.',
  consent: true,
  website: '',
};

const goodEnquiry = {
  artworkId: 'vesper-moth',
  name: 'Buyer',
  email: 'buyer@example.com',
  message: 'Is this work still available?',
  consent: true,
  website: '',
};

describe('application validation', () => {
  it('rejects bad input before any network call', async () => {
    expect((await submitApplication({ ...goodApp, email: 'nope' })).ok).toBe(false);
    expect((await submitApplication({ ...goodApp, portfolioUrl: 'javascript:alert(1)' })).ok).toBe(
      false,
    );
    expect((await submitApplication({ ...goodApp, statement: 'short' })).ok).toBe(false);
    expect((await submitApplication({ ...goodApp, consent: false })).ok).toBe(false);
  });

  it('reports not connected when Supabase is not configured', async () => {
    const r = await submitApplication(goodApp);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/not connected/i);
  });

  it('silently accepts honeypot submissions without storing', async () => {
    expect((await submitApplication({ ...goodApp, website: 'http://spam' })).ok).toBe(true);
  });
});

describe('enquiry validation', () => {
  it('rejects bad input', async () => {
    expect((await submitEnquiry({ ...goodEnquiry, name: '' })).ok).toBe(false);
    expect((await submitEnquiry({ ...goodEnquiry, message: 'hi' })).ok).toBe(false);
    expect((await submitEnquiry({ ...goodEnquiry, consent: false })).ok).toBe(false);
  });

  it('reports not connected when Supabase is not configured', async () => {
    const r = await submitEnquiry(goodEnquiry);
    expect(r.ok).toBe(false);
  });
});
