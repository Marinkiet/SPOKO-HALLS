import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ARTWORKS, WINGS, formatPrice } from './artworks';

const MOTIFS = [
  'moth',
  'nave',
  'lantern',
  'tideclock',
  'orchard',
  'stairs',
  'static',
  'contour',
  'garden',
];

describe('artwork data schema', () => {
  it('has unique ids, catalogue numbers and motifs', () => {
    expect(new Set(ARTWORKS.map((a) => a.id)).size).toBe(ARTWORKS.length);
    expect(new Set(ARTWORKS.map((a) => a.accession)).size).toBe(ARTWORKS.length);
    const images = ARTWORKS.map((a) => a.art.image ?? a.art.motif);
    expect(images.every(Boolean)).toBe(true);
    expect(new Set(images).size).toBe(ARTWORKS.length);
  });

  it.each(ARTWORKS.map((a) => [a.id, a] as const))('%s is complete', (_id, a) => {
    expect(a.accession).toMatch(/^KX-\d{3}$/);
    expect(WINGS.map((w) => w.id)).toContain(a.wing);
    if (a.art.motif) expect(MOTIFS).toContain(a.art.motif);
    if (a.art.image) expect(existsSync(`public${a.art.image}`)).toBe(true);
    if (a.art.video) expect(existsSync(`public${a.art.video}`)).toBe(true);
    if (a.availability === 'display') expect(a.credit).toBeTruthy();
    for (const c of a.art.palette) expect(c).toMatch(/^#[0-9a-fA-F]{6}$/);
    for (const f of [
      'title',
      'artist',
      'artistBio',
      'medium',
      'dimensions',
      'statement',
    ] as const) {
      expect(a[f].trim().length).toBeGreaterThan(3);
    }
    expect(a.year).toBeGreaterThan(1990);
    expect(['available', 'reserved', 'sold', 'display']).toContain(a.availability);
    if (a.priceZar !== undefined) expect(a.priceZar).toBeGreaterThan(0);
    expect(a.audio.base).toBeGreaterThan(20);
  });

  it('keeps rooms grouped in order', () => {
    const order = ARTWORKS.map((a) => WINGS.findIndex((w) => w.id === a.wing));
    expect([...order].sort((x, y) => x - y)).toEqual(order);
  });

  it('contains no references to third-party shows or brands', () => {
    const text = JSON.stringify(ARTWORKS).toLowerCase();
    for (const banned of ['cartoon network', 'afterdark', 'dexter', 'powerpuff', 'samurai jack']) {
      expect(text).not.toContain(banned);
    }
  });

  it('formats prices in rand', () => {
    expect(formatPrice(18500)).toBe('R18\u00a0500');
    expect(formatPrice()).toBe('Price on request');
  });
});
