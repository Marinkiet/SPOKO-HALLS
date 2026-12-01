import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ARTWORKS } from '../data/artworks';
import { pickGuideTarget } from '../lib/guide';
import { HALF_W, R, slotFor } from '../lib/layout';
import { playerStore } from '../lib/playerStore';

interface Props {
  enabled: boolean;
  /** Ids of works the visitor has already opened. */
  viewed: string[];
  /** True while an artwork page is open. The guide waits. */
  paused: boolean;
  reducedMotion: boolean;
}

function glowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,248,225,1)');
  g.addColorStop(0.25, 'rgba(255,214,150,0.55)');
  g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/**
 * A faint wisp that drifts ahead of the visitor toward the nearest work they have not yet
 * opened, then hovers beside it. It turns back if everything ahead has been seen.
 */
export function SpiritGuide({ enabled, viewed, paused, reducedMotion }: Props) {
  const sprite = useRef<THREE.Sprite>(null);
  const light = useRef<THREE.PointLight>(null);
  const tex = useMemo(glowTexture, []);
  const pos = useRef(new THREE.Vector3(0, 1.6, R));
  const fade = useRef(0);
  const seen = useMemo(() => ARTWORKS.map((w) => viewed.includes(w.id)), [viewed]);

  useFrame(({ clock }, delta) => {
    if (!sprite.current || !light.current) return;
    const target = enabled && !paused ? pickGuideTarget(playerStore.getAngle(), seen) : null;
    fade.current += ((target === null ? 0 : 1) - fade.current) * (1 - Math.exp(-3 * delta));

    if (target !== null) {
      const slot = slotFor(target, ARTWORKS.length);
      const player = playerStore.getAngle();
      const dir = Math.sign(slot.angle - player) || 1;
      // Hover a little ahead of the visitor, but never past the work itself.
      const lead = Math.min(Math.abs(slot.angle - player), 0.11) * dir;
      const a = player + lead;
      const off = (slot.side === 'inner' ? -1 : 1) * Math.min(HALF_W - 0.7, Math.abs(lead) * 18);
      const t = clock.elapsedTime;
      const bob = reducedMotion ? 0 : Math.sin(t * 2.1) * 0.12;
      const sway = reducedMotion ? 0 : Math.sin(t * 1.3) * 0.12;
      const r = R + off + sway;
      const want = new THREE.Vector3(r * Math.sin(a), 1.65 + bob, r * Math.cos(a));
      pos.current.lerp(want, 1 - Math.exp(-2.2 * delta));
    }
    sprite.current.position.copy(pos.current);
    light.current.position.copy(pos.current);
    const pulse = reducedMotion ? 1 : 0.85 + Math.sin(clock.elapsedTime * 3) * 0.15;
    const s = 0.55 * pulse;
    sprite.current.scale.set(s, s, 1);
    (sprite.current.material as THREE.SpriteMaterial).opacity = 0.85 * fade.current;
    light.current.intensity = 2.2 * fade.current * pulse;
  });

  return (
    <>
      <sprite ref={sprite} raycast={() => null}>
        <spriteMaterial
          map={tex}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          opacity={0}
        />
      </sprite>
      <pointLight ref={light} color="#ffd9a0" distance={5} decay={1.6} intensity={0} />
    </>
  );
}
