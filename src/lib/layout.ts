import type { Artwork } from '../types';

/** Radius of the corridor centre line. */
export const R = 18;
export const HALF_W = 2.3;
export const HEIGHT = 4.4;
/** Angular sweep of the corridor in radians. */
export const ARC = 2.7;
export const WALK_MIN = 0.0;
export const WALK_MAX = ARC - 0.16;
export const EYE_HEIGHT = 1.7;
export const ART_Y = 1.95;

export type Vec3 = [number, number, number];

export interface Slot {
  angle: number;
  side: 'inner' | 'outer';
  position: Vec3;
  rotationY: number;
  /** Unit normal pointing into the corridor. */
  normal: Vec3;
}

export interface FocusTarget {
  kind: 'exhibit' | 'door';
  id: string;
  position: Vec3;
  lookAt: Vec3;
  angle: number;
  accent: string;
}

const FIRST = 0.18;
const LAST = ARC - 0.24;

export function pathPoint(angle: number, offset = 0, y = 0): Vec3 {
  const r = R + offset;
  return [r * Math.sin(angle), y, r * Math.cos(angle)];
}

export function slotFor(index: number, total: number): Slot {
  const angle = total > 1 ? FIRST + ((LAST - FIRST) * index) / (total - 1) : FIRST;
  const side = index % 2 === 0 ? 'inner' : 'outer';
  const r = side === 'inner' ? R - HALF_W : R + HALF_W;
  const dir = side === 'inner' ? 1 : -1;
  return {
    angle,
    side,
    position: [r * Math.sin(angle), ART_Y, r * Math.cos(angle)],
    rotationY: side === 'inner' ? angle : angle + Math.PI,
    normal: [dir * Math.sin(angle), 0, dir * Math.cos(angle)],
  };
}

export function exhibitFocus(artwork: Artwork, index: number, total: number): FocusTarget {
  const s = slotFor(index, total);
  const dist = 2.9;
  return {
    kind: 'exhibit',
    id: artwork.id,
    position: [
      s.position[0] + s.normal[0] * dist,
      ART_Y - 0.05,
      s.position[2] + s.normal[2] * dist,
    ],
    lookAt: [s.position[0], ART_Y, s.position[2]],
    angle: s.angle,
    accent: artwork.art.palette[2],
  };
}

export function doorFocus(): FocusTarget {
  const a = ARC;
  const p = pathPoint(a);
  const d = 3.6;
  return {
    kind: 'door',
    id: 'digital-underworld',
    position: [p[0] - d * Math.cos(a), 1.8, p[2] + d * Math.sin(a)],
    lookAt: [p[0], 1.7, p[2]],
    angle: a - d / R,
    accent: '#B99A65',
  };
}

/** Index of the painting closest to a walking angle. */
export function nearestIndex(angle: number, total: number): number {
  if (total <= 1) return 0;
  const t = (angle - FIRST) / (LAST - FIRST);
  return Math.max(0, Math.min(total - 1, Math.round(t * (total - 1))));
}
