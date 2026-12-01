import { Flashlight, FlashlightOff } from 'lucide-react';

const STORAGE_KEY = 'kunoxok.flashlight';

export function loadFlashlight(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

export function saveFlashlight(on: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    /* storage unavailable */
  }
}

/** Switches the hallway lights off so only the visitor's flashlight lights the way. */
export function FlashlightToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      aria-label={
        on ? 'Turn the hallway lights back on' : 'Turn the lights off and use a flashlight'
      }
      title={on ? 'Flashlight on (F)' : 'Flashlight off (F)'}
      className="brass-knob"
    >
      {on ? <Flashlight size={18} /> : <FlashlightOff size={18} />}
    </button>
  );
}
