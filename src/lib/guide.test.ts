import { describe, expect, it } from 'vitest';
import { ARTWORKS } from '../data/artworks';
import { ARC, slotFor } from './layout';
import { pickGuideTarget, roomSpans, roomStartAngle } from './guide';

const n = ARTWORKS.length;
const none = Array<boolean>(n).fill(false);

describe('spirit guide target', () => {
  it('leads to the first unseen work ahead', () => {
    expect(pickGuideTarget(0, none)).toBe(0);
    const seen = [...none];
    seen[0] = true;
    seen[1] = true;
    expect(pickGuideTarget(0, seen)).toBe(2);
  });

  it('skips seen works and looks ahead of the visitor, not behind', () => {
    const mid = slotFor(10, n).angle;
    expect(pickGuideTarget(mid, none)).toBe(10);
    const seen = [...none];
    seen[10] = true;
    expect(pickGuideTarget(mid, seen)).toBe(11);
  });

  it('turns back when only works behind are unseen, and ends when all are seen', () => {
    const seen = Array<boolean>(n).fill(true);
    seen[2] = false;
    expect(pickGuideTarget(slotFor(n - 1, n).angle, seen)).toBe(2);
    expect(pickGuideTarget(0, Array<boolean>(n).fill(true))).toBeNull();
  });
});

describe('rooms', () => {
  it('cover the whole hallway without gaps, in order', () => {
    const spans = roomSpans();
    expect(spans.map((s) => s.wing)).toEqual(['gothic', 'surreal', 'contemporary']);
    expect(spans[0].from).toBe(0);
    expect(spans[spans.length - 1].to).toBe(ARC);
    for (let i = 1; i < spans.length; i++) expect(spans[i].from).toBeCloseTo(spans[i - 1].to, 6);
  });

  it('start angles increase from room to room', () => {
    const a = roomStartAngle('gothic');
    const b = roomStartAngle('surreal');
    const c = roomStartAngle('contemporary');
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
  });
});
