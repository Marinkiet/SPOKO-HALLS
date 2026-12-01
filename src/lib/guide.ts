import { ARTWORKS } from '../data/artworks';
import { ARC, slotFor } from './layout';
import type { WingId } from '../types';

/**
 * Picks the artwork the spirit guide should lead the visitor to next: the nearest unseen work
 * ahead, or, when everything ahead has been seen, the nearest unseen work behind.
 * Returns an index into the artwork list, or null when every work has been seen.
 */
export function pickGuideTarget(angle: number, seen: readonly boolean[]): number | null {
  const total = seen.length;
  let ahead: number | null = null;
  let behind: number | null = null;
  for (let i = 0; i < total; i++) {
    if (seen[i]) continue;
    const a = slotFor(i, total).angle;
    if (a >= angle - 0.04) {
      if (ahead === null) ahead = i;
    } else {
      behind = i; // last one found is the closest behind
    }
  }
  return ahead ?? behind;
}

/** Angle to walk to so that the first work of a room is just ahead of the visitor. */
export function roomStartAngle(wing: WingId, works = ARTWORKS): number {
  const i = works.findIndex((w) => w.wing === wing);
  if (i < 0) return 0;
  return Math.max(0, slotFor(i, works.length).angle - 0.1);
}

/** Start and end angles of each room, for drawing the floor plan. */
export function roomSpans(works = ARTWORKS): { wing: WingId; from: number; to: number }[] {
  const spans: { wing: WingId; from: number; to: number }[] = [];
  works.forEach((w, i) => {
    const a = slotFor(i, works.length).angle;
    const last = spans[spans.length - 1];
    if (last && last.wing === w.wing) last.to = a;
    else spans.push({ wing: w.wing, from: a, to: a });
  });
  // Close the gaps so the rooms touch: split at midpoints, first starts at 0, last ends at ARC.
  for (let i = 0; i < spans.length; i++) {
    spans[i].from = i === 0 ? 0 : (spans[i - 1].to + spans[i].from) / 2;
    spans[i].to = i === spans.length - 1 ? ARC : (spans[i].to + spans[i + 1].from) / 2;
  }
  return spans;
}
