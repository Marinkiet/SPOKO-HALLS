import { useEffect } from 'react';
import { Mic, Volume2, VolumeX } from 'lucide-react';
import type { Artwork, WingId } from '../types';
import { playUiCue, soundscape } from '../lib/soundscape';

interface Props {
  enabled: boolean;
  onToggle: () => void;
  exhibit: Artwork | null;
  wing: WingId;
}

const button = 'brass-knob';

export function AmbientAudio({ enabled, onToggle, exhibit, wing }: Props) {
  useEffect(() => {
    if (enabled) void soundscape.enable();
    else soundscape.disable();
  }, [enabled]);

  useEffect(() => {
    soundscape.setPreset(exhibit?.audio ?? null, exhibit?.wing ?? wing);
  }, [exhibit, wing, enabled]);

  useEffect(
    () => () => {
      soundscape.disable();
      window.speechSynthesis?.cancel();
    },
    [],
  );

  const toggle = () => {
    if (!enabled) {
      void soundscape.enable().then(() => playUiCue('toggle'));
    } else {
      playUiCue('toggle');
    }
    onToggle();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute ambient sound' : 'Turn on ambient sound'}
      className={button}
    >
      {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
    </button>
  );
}

export const NARRATION = [
  'Welcome to SPOKO-HALLS. The doors are open.',
  'Walk slowly. Every artwork has a story.',
  'Every artist has a perspective. Take your time.',
];

export function NarratorButton() {
  const speak = () => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    playUiCue('press');
    synth.cancel();
    for (const line of NARRATION) {
      const u = new SpeechSynthesisUtterance(line);
      u.rate = 0.82;
      u.pitch = 0.6;
      synth.speak(u);
    }
  };
  return (
    <button type="button" onClick={speak} aria-label="Play gallery narrator" className={button}>
      <Mic size={18} />
    </button>
  );
}
