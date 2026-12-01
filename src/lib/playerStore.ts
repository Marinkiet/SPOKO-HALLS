/**
 * Tiny shared store for the visitor's position in the hallway. It lets the floor plan follow
 * the visitor and lets the floor plan send them to a room, without re-rendering the whole app
 * on every frame of movement.
 */
type Listener = () => void;

let angle = 0;
let pending: number | null = null;
const listeners = new Set<Listener>();

export const playerStore = {
  getAngle: () => angle,
  setAngle(a: number) {
    if (Math.abs(a - angle) < 0.002) return;
    angle = a;
    listeners.forEach((l) => l());
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  /** Ask the camera rig to walk to this angle. */
  goTo(a: number) {
    pending = a;
  },
  /** Used by the camera rig. Returns the requested angle once, then null. */
  takePending(): number | null {
    const p = pending;
    pending = null;
    return p;
  },
};
