import type { Artwork, WingId } from '../types';

/** Sound files live in public/sounds. See public/sounds/CREDITS.md for sources and licences. */
const FILES = {
  wind: '/sounds/wind.mp3',
  rain: '/sounds/rain.mp3',
  wolf: '/sounds/wolf.mp3',
  doorCreak: '/sounds/doorcreak.mp3',
  creak1: '/sounds/creak1.mp3',
  creak2: '/sounds/creak2.mp3',
  creak3: '/sounds/creak3.mp3',
  doorOpen: '/sounds/doorOpen_2.mp3',
  book: '/sounds/bookOpen.mp3',
  bell: '/sounds/bell.mp3',
  step1: '/sounds/step1.mp3',
  step2: '/sounds/step2.mp3',
  step3: '/sounds/step3.mp3',
  step4: '/sounds/step4.mp3',
  seal: '/sounds/seal.mp3',
  click: '/sounds/click.mp3',
  whisper1: '/sounds/voices/whisper1.mp3',
  whisper2: '/sounds/voices/whisper2.mp3',
  behind: '/sounds/voices/behind.mp3',
  ghost: '/sounds/voices/ghost.mp3',
  breath: '/sounds/voices/breath.mp3',
  scream: '/sounds/voices/scream.mp3',
  radio: '/sounds/voices/radio.mp3',
  jumpscare: '/sounds/voices/jumpscare.mp3',
} as const;

export type SoundName = keyof typeof FILES;
export type VoiceName =
  'whisper1' | 'whisper2' | 'behind' | 'ghost' | 'breath' | 'scream' | 'radio' | 'jumpscare';

/** Wind and rain levels per room [wind, rain]. */
const BED: Record<WingId, [number, number]> = {
  gothic: [0.4, 0.0],
  surreal: [0.22, 0.16],
  contemporary: [0.1, 0.34],
};

const HALL_DRONE = { base: 48, bright: 420, detune: 6 };

class Soundscape {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private droneMaster!: GainNode;
  private osc1!: OscillatorNode;
  private osc2!: OscillatorNode;
  private droneFilter!: BiquadFilterNode;
  private windGain!: GainNode;
  private rainGain!: GainNode;
  private buffers = new Map<SoundName, AudioBuffer>();
  private loading = new Map<SoundName, Promise<AudioBuffer | null>>();
  private timers: number[] = [];
  private enabled = false;
  private wing: WingId = 'gothic';
  private visibilityBound = false;

  get isEnabled(): boolean {
    return this.enabled;
  }

  async enable(): Promise<void> {
    if (this.enabled) return;
    this.enabled = true;
    if (!this.ctx) this.build();
    const ctx = this.ctx!;
    await ctx.resume();
    this.master.gain.setTargetAtTime(1, ctx.currentTime, 0.4);
    void this.startBeds();
    this.scheduleRandom();
    for (const n of [
      'step1',
      'step2',
      'step3',
      'step4',
      'seal',
      'whisper1',
      'whisper2',
      'behind',
      'breath',
      'radio',
      'jumpscare',
    ] as const)
      void this.load(n);
  }

  disable(): void {
    this.enabled = false;
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers = [];
    if (this.ctx) this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
  }

  /** Shifts the drone and the wind and rain beds for a room or artwork. */
  setPreset(audio: Artwork['audio'] | null, wing: WingId): void {
    this.wing = wing;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const p = audio ?? HALL_DRONE;
    this.osc1.frequency.setTargetAtTime(p.base, t, 0.8);
    this.osc2.frequency.setTargetAtTime(p.base * 1.5, t, 0.8);
    this.osc2.detune.setTargetAtTime(p.detune * 10, t, 0.8);
    this.droneFilter.frequency.setTargetAtTime(p.bright, t, 0.8);
    const [w, r] = BED[wing];
    this.windGain.gain.setTargetAtTime(w, t, 1.5);
    this.rainGain.gain.setTargetAtTime(r, t, 1.5);
  }

  async play(name: SoundName, gain = 0.5, rate = 1, pan = 0): Promise<void> {
    if (!this.enabled || !this.ctx) return;
    const buf = await this.load(name);
    if (!buf || !this.enabled) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.value = gain;
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    src.connect(g).connect(p).connect(this.master);
    src.start();
  }

  /** A footstep. Alternates between four recordings with slight variation. */
  private stepIndex = 0;
  step(running = false): void {
    this.stepIndex = (this.stepIndex + 1 + Math.floor(Math.random() * 2)) % 4;
    const name = (['step1', 'step2', 'step3', 'step4'] as const)[this.stepIndex];
    void this.play(
      name,
      running ? 0.3 : 0.22,
      0.88 + Math.random() * 0.2,
      (Math.random() - 0.5) * 0.3,
    );
  }

  /** A low, physical impact without the jump-scare recording or scream. */
  thud(strength = 1): void {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(90, t);
    thud.frequency.exponentialRampToValueAtTime(35, t + 0.25);
    tg.gain.setValueAtTime(0.6 * strength, t);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    thud.connect(tg).connect(this.master);
    thud.start(t);
    thud.stop(t + 0.4);
  }

  /**
   * The jump-scare sound: the supplied jump-scare clip, plus the scream and a low synthesised
   * thud for weight when `strength` is full. Lower strengths are used for small reactions.
   */
  stinger(strength = 1): void {
    if (!this.enabled || !this.ctx) return;
    void this.play('jumpscare', 0.75 * strength);
    if (strength >= 1) window.setTimeout(() => void this.play('scream', 0.4), 140);
    this.thud(strength);
  }

  private voiceSource: AudioBufferSourceNode | null = null;

  /** Plays one voice clip. A new voice cuts off the previous one so they never pile up. */
  async voice(name: VoiceName, gain = 0.8): Promise<void> {
    if (!this.enabled || !this.ctx) return;
    const buf = await this.load(name);
    if (!buf || !this.enabled || !this.ctx) return;
    try {
      this.voiceSource?.stop();
    } catch {
      /* already ended */
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    const p = this.ctx.createStereoPanner();
    p.pan.value = (Math.random() - 0.5) * 1.2;
    src.connect(g).connect(p).connect(this.master);
    src.start();
    this.voiceSource = src;
  }

  private build(): void {
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);

    this.droneMaster = ctx.createGain();
    this.droneMaster.gain.value = 0.07;
    this.droneFilter = ctx.createBiquadFilter();
    this.droneFilter.type = 'lowpass';
    this.droneFilter.Q.value = 4;
    this.osc1 = ctx.createOscillator();
    this.osc2 = ctx.createOscillator();
    this.osc1.type = 'sawtooth';
    this.osc2.type = 'triangle';
    const mix = ctx.createGain();
    mix.gain.value = 0.35;
    this.osc1.connect(mix);
    this.osc2.connect(mix);
    mix.connect(this.droneFilter).connect(this.droneMaster).connect(this.master);
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.1;
    lfoGain.gain.value = 120;
    lfo.connect(lfoGain).connect(this.droneFilter.frequency);
    this.osc1.start();
    this.osc2.start();
    lfo.start();

    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0;
    this.windGain.connect(this.master);
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0;
    this.rainGain.connect(this.master);

    this.setPreset(null, this.wing);

    if (!this.visibilityBound) {
      this.visibilityBound = true;
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx || !this.enabled) return;
        if (document.hidden) void this.ctx.suspend();
        else void this.ctx.resume();
      });
    }
  }

  private load(name: SoundName): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(name);
    if (cached) return Promise.resolve(cached);
    let pending = this.loading.get(name);
    if (!pending) {
      pending = fetch(FILES[name])
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((data) => this.ctx!.decodeAudioData(data))
        .then((buf) => {
          this.buffers.set(name, buf);
          return buf;
        })
        .catch(() => null);
      this.loading.set(name, pending);
    }
    return pending;
  }

  private loopStarted = { wind: false, rain: false };

  private async startBeds(): Promise<void> {
    for (const [name, gain] of [
      ['wind', this.windGain],
      ['rain', this.rainGain],
    ] as const) {
      if (this.loopStarted[name]) continue;
      const buf = await this.load(name);
      if (!buf || !this.ctx || this.loopStarted[name]) continue;
      this.loopStarted[name] = true;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start();
    }
  }

  private scheduleRandom(): void {
    const again = (min: number, max: number, fn: () => void) => {
      const id = window.setTimeout(
        () => {
          if (!this.enabled) return;
          fn();
          again(min, max, fn);
        },
        (min + Math.random() * (max - min)) * 1000,
      );
      this.timers.push(id);
    };
    again(10, 24, () => {
      const pick = (['creak1', 'creak2', 'creak3'] as const)[Math.floor(Math.random() * 3)];
      void this.play(pick, 0.28, 0.8 + Math.random() * 0.3, (Math.random() - 0.5) * 1.6);
    });
    again(70, 140, () => void this.play('wolf', 0.12, 0.92, (Math.random() - 0.5) * 1.2));
  }
}

export const soundscape = new Soundscape();

/** Short, physical interface cues. They remain silent until the visitor has enabled audio. */
export type UiCue = 'press' | 'open' | 'close' | 'select' | 'toggle' | 'room' | 'snuff';

export function playUiCue(cue: UiCue): void {
  const cues: Record<UiCue, readonly [SoundName, number, number][]> = {
    // A little pitch variation keeps repeated controls from sounding machine-perfect.
    press: [['click', 0.28, 0.88]],
    open: [
      ['click', 0.18, 0.82],
      ['doorCreak', 0.22, 1.12],
    ],
    close: [['creak2', 0.2, 1.18]],
    select: [
      ['book', 0.3, 0.96],
      ['creak3', 0.08, 1.24],
    ],
    toggle: [
      ['click', 0.22, 0.92],
      ['creak1', 0.06, 1.3],
    ],
    room: [['doorCreak', 0.2, 0.9]],
    snuff: [
      ['click', 0.12, 0.72],
      ['creak1', 0.2, 1.42],
    ],
  };

  for (const [name, gain, rate] of cues[cue]) void soundscape.play(name, gain, rate);
}
