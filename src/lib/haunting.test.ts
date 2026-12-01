import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  MIN_SCARE_GAP_MS,
  VOICES,
  canHaunt,
  nextDelayMs,
  pickEvent,
  pickViewReaction,
  pickVoice,
  VIEW_SFX,
  VOICE_CHANCE,
  type HauntContext,
} from './haunting';

const base: HauntContext = {
  enabled: true,
  entered: true,
  panelOpen: false,
  audioOn: true,
  reducedMotion: false,
  tabHidden: false,
};

describe('haunting rules', () => {
  it('never haunts while a panel is open, the tab is hidden, or spooks are off', () => {
    expect(canHaunt({ ...base, panelOpen: true })).toBe(false);
    expect(canHaunt({ ...base, tabHidden: true })).toBe(false);
    expect(canHaunt({ ...base, enabled: false })).toBe(false);
    expect(canHaunt({ ...base, entered: false })).toBe(false);
    expect(canHaunt(base)).toBe(true);
  });

  it('only scares after the minimum gap', () => {
    expect(pickEvent(base, 0.1, MIN_SCARE_GAP_MS - 1)).toBe('whisper');
    expect(pickEvent(base, 0.1, MIN_SCARE_GAP_MS)).toBe('scare');
    expect(pickEvent(base, 0.9, MIN_SCARE_GAP_MS * 5)).toBe('whisper');
  });

  it('never scares visitors who prefer reduced motion', () => {
    expect(pickEvent({ ...base, reducedMotion: true }, 0.1, 1e9)).toBe('whisper');
  });

  it('does not whisper with sound off, and does nothing when blocked', () => {
    expect(pickEvent({ ...base, audioOn: false }, 0.9, 0)).toBeNull();
    expect(pickEvent({ ...base, panelOpen: true }, 0.1, 1e9)).toBeNull();
  });

  it('spaces events and picks valid whispers', () => {
    expect(nextDelayMs(false, 0)).toBe(40_000);
    expect(nextDelayMs(false, 0.999)).toBeLessThan(100_000);
    expect(nextDelayMs(true, 0)).toBe(8_000);
    for (const r of [0, 0.3, 0.7, 0.9999]) expect(VOICES).toContain(pickVoice(r));
  });
});

describe('view reactions', () => {
  it('always picks a valid sound and sometimes a voice', () => {
    for (const r of [0, 0.2, 0.5, 0.99999]) {
      expect(VIEW_SFX).toContain(pickViewReaction(r, 0.9, 0.5).sfx);
    }
    expect(pickViewReaction(0.5, VOICE_CHANCE - 0.01, 0).voice).toBeTruthy();
    expect(pickViewReaction(0.5, VOICE_CHANCE, 0).voice).toBeNull();
  });

  it('uses recorded voice clips that exist on disk', () => {
    for (const v of VOICES) {
      expect(v.seconds).toBeGreaterThan(0);
      expect(existsSync(`public/sounds/voices/${v.clip}.mp3`)).toBe(true);
    }
  });
});
