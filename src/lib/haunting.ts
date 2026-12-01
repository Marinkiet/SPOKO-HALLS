/**
 * Rules for the occasional whispers and jump scares. Kept pure so they can be tested.
 *
 * Safety rules, deliberately strict:
 * - Never while an artwork page, the application form or any dialog is open.
 * - Never when the tab is hidden.
 * - A scare is at most one single, brief event. At least 150 seconds apart, never in a row.
 * - Scares are skipped entirely when the visitor prefers reduced motion.
 * - The visitor can switch all of it off with the Spooks button.
 */

export type VoiceClip = 'whisper1' | 'whisper2' | 'behind' | 'ghost' | 'breath' | 'radio';

export interface Voice {
  clip: VoiceClip;
  seconds: number;
}

/** The voice clips used for random whispers and artwork reactions. */
export const VOICES: readonly Voice[] = [
  { clip: 'whisper1', seconds: 2.4 },
  { clip: 'whisper2', seconds: 2.4 },
  { clip: 'behind', seconds: 3.1 },
  { clip: 'breath', seconds: 7.9 },
  { clip: 'radio', seconds: 1.4 },
  { clip: 'ghost', seconds: 13.2 },
];

export const MIN_SCARE_GAP_MS = 150_000;

export type HauntEvent = 'whisper' | 'scare';

export interface HauntContext {
  enabled: boolean;
  entered: boolean;
  panelOpen: boolean;
  audioOn: boolean;
  reducedMotion: boolean;
  tabHidden: boolean;
}

export function canHaunt(c: HauntContext): boolean {
  return c.enabled && c.entered && !c.panelOpen && !c.tabHidden;
}

/** Milliseconds until the next possible event. `rnd` is in [0, 1). */
export function nextDelayMs(fast: boolean, rnd: number): number {
  const [min, max] = fast ? [8_000, 15_000] : [40_000, 100_000];
  return min + rnd * (max - min);
}

/**
 * Chooses what happens. A scare needs enough time since the last one, and is chosen
 * about 30% of the time. Whispers need sound on. Otherwise nothing happens.
 */
export function pickEvent(
  c: HauntContext,
  rnd: number,
  msSinceLastScare: number,
  gap = MIN_SCARE_GAP_MS,
): HauntEvent | null {
  if (!canHaunt(c)) return null;
  const scareAllowed = !c.reducedMotion && msSinceLastScare >= gap;
  if (scareAllowed && rnd < 0.3) return 'scare';
  return c.audioOn ? 'whisper' : null;
}

export function pickVoice(rnd: number): Voice {
  return VOICES[Math.min(VOICES.length - 1, Math.floor(rnd * VOICES.length))];
}

/** Sound effects that can accompany an artwork "popping into view". */
export const VIEW_SFX = [
  'sting',
  'creak1',
  'creak2',
  'creak3',
  'doorCreak',
  'bell',
  'wolf',
] as const;
export type ViewSfx = (typeof VIEW_SFX)[number];

export const VOICE_CHANCE = 0.55;

export interface ViewReaction {
  sfx: ViewSfx;
  voice: Voice | null;
}

/** What happens when a visitor opens an artwork or presses Next or Previous. */
export function pickViewReaction(rndSfx: number, rndVoice: number, rndLine: number): ViewReaction {
  const sfx = VIEW_SFX[Math.min(VIEW_SFX.length - 1, Math.floor(rndSfx * VIEW_SFX.length))];
  return { sfx, voice: rndVoice < VOICE_CHANCE ? pickVoice(rndLine) : null };
}

export const POP_EVENT = 'kunoxok:pop';
