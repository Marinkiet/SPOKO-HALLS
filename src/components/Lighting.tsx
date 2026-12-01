import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ARTWORKS } from '../data/artworks';

/** Mutable flicker state, read per frame by lamps. Not React state. */
export interface FlickerState {
  /** Index of the flickering painting lamp, -1 for the whole hallway. */
  index: number;
  until: number;
  level: number;
  next: number;
}

export function createFlicker(): FlickerState {
  return { index: -2, until: 0, level: 1, next: 5 };
}

interface Props {
  accent: string | null;
  flicker: FlickerState;
  reducedMotion: boolean;
  /** Only the visitor's flashlight lights the hallway. */
  flashlight: boolean;
}

const _dir = new THREE.Vector3();

export function Lighting({ accent, flicker, reducedMotion, flashlight }: Props) {
  const ambient = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const key = useRef<THREE.PointLight>(null);
  const torch = useRef<THREE.SpotLight>(null);
  const colour = useMemo(() => new THREE.Color('#ffd9a0'), []);
  const target = useMemo(() => new THREE.Color(), []);
  const torchTarget = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ camera, clock }, delta) => {
    const t = clock.elapsedTime;
    if (!reducedMotion) {
      if (t > flicker.next) {
        flicker.index = Math.random() < 0.25 ? -1 : Math.floor(Math.random() * ARTWORKS.length);
        flicker.until = t + 0.15 + Math.random() * 0.35;
        flicker.next = t + 5 + Math.random() * 9;
      }
      flicker.level = t < flicker.until ? 0.15 + Math.random() * 0.85 : 1;
      if (t >= flicker.until) flicker.index = -2;
    }
    const k = 1 - Math.exp(-(flashlight ? 4 : 2) * delta);
    target.set(accent ?? '#ffd9a0');
    colour.lerp(target, k);

    if (key.current) {
      key.current.color.copy(colour);
      key.current.position.copy(camera.position).add(_dir.set(0, 0.7, 0));
      const dip = flicker.index === -1 ? flicker.level : 1;
      const want = flashlight ? 0 : (accent ? 12 : 20) * dip;
      key.current.intensity += (want - key.current.intensity) * k;
    }
    if (ambient.current) {
      const want = flashlight ? 0.05 : accent ? 0.45 : 0.9;
      ambient.current.intensity += (want - ambient.current.intensity) * k;
    }
    if (hemi.current) {
      const want = flashlight ? 0.02 : 0.5;
      hemi.current.intensity += (want - hemi.current.intensity) * k;
    }

    if (torch.current) {
      // The beam starts at the visitor's hand and points where they look, with a slight sway.
      camera.getWorldDirection(_dir);
      torch.current.position.copy(camera.position).addScaledVector(_dir, 0.2);
      torch.current.position.y -= 0.15;
      const sway = reducedMotion ? 0 : 0.04;
      torchTarget.position
        .copy(camera.position)
        .addScaledVector(_dir, 6)
        .add({
          x: Math.sin(t * 1.7) * sway * 6,
          y: Math.cos(t * 1.3) * sway * 6,
          z: Math.sin(t * 1.1) * sway * 6,
        } as THREE.Vector3);
      const dip = flicker.index === -1 && flicker.level < 0.5 ? 0.6 : 1;
      const want = flashlight ? (accent ? 70 : 120) * dip : 0;
      torch.current.intensity += (want - torch.current.intensity) * k;
    }
  });

  return (
    <>
      <ambientLight ref={ambient} color="#7a68b0" intensity={0.9} />
      <hemisphereLight ref={hemi} args={['#4a3a7a', '#120d1c', 0.5]} />
      <pointLight ref={key} distance={16} decay={1.4} intensity={20} color="#ffd9a0" />
      <spotLight
        ref={torch}
        target={torchTarget}
        color="#fff2d6"
        angle={0.4}
        penumbra={0.7}
        distance={26}
        decay={1.2}
        intensity={0}
      />
      <primitive object={torchTarget} />
    </>
  );
}
