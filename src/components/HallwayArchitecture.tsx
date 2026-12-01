import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ARC, HALF_W, HEIGHT, R } from '../lib/layout';
import { makeCarpetTexture, makeFloorTexture, makeWallTexture } from '../lib/textures';

const A0 = -0.3;

/** Quad strip between two (radius, height) curves swept along the corridor arc. */
function arcSurface(
  r0: number,
  y0: number,
  r1: number,
  y1: number,
  segs = 96,
  uRepeat = 1,
): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const a = A0 + ((ARC - A0) * i) / segs;
    const s = Math.sin(a);
    const c = Math.cos(a);
    pos.push(r0 * s, y0, r0 * c, r1 * s, y1, r1 * c);
    uv.push((i / segs) * uRepeat, 0, (i / segs) * uRepeat, 1);
    if (i < segs) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function HallwayArchitecture() {
  const geo = useMemo(() => {
    const ri = R - HALF_W;
    const ro = R + HALF_W;
    return {
      innerWall: arcSurface(ri, 0, ri, HEIGHT),
      outerWall: arcSurface(ro, 0, ro, HEIGHT),
      floor: arcSurface(ri, 0, ro, 0),
      carpet: arcSurface(R - 0.95, 0.012, R + 0.95, 0.012),
      ceiling: arcSurface(ri, HEIGHT, ro, HEIGHT),
      railLowIn: arcSurface(ri + 0.03, 0.95, ri + 0.03, 1.05),
      railLowOut: arcSurface(ro - 0.03, 0.95, ro - 0.03, 1.05),
      crownIn: arcSurface(ri + 0.05, HEIGHT - 0.25, ri + 0.05, HEIGHT - 0.1),
      crownOut: arcSurface(ro - 0.05, HEIGHT - 0.25, ro - 0.05, HEIGHT - 0.1),
      baseIn: arcSurface(ri + 0.02, 0, ri + 0.02, 0.3),
      baseOut: arcSurface(ro - 0.02, 0, ro - 0.02, 0.3),
    };
  }, []);

  const tex = useMemo(
    () => ({ wall: makeWallTexture(), carpet: makeCarpetTexture(), floor: makeFloorTexture() }),
    [],
  );

  return (
    <group>
      <mesh geometry={geo.innerWall}>
        <meshStandardMaterial map={tex.wall} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.outerWall}>
        <meshStandardMaterial map={tex.wall} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.floor}>
        <meshStandardMaterial
          map={tex.floor}
          roughness={0.35}
          metalness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geo.carpet}>
        <meshStandardMaterial map={tex.carpet} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.ceiling}>
        <meshStandardMaterial color="#14101e" roughness={1} side={THREE.DoubleSide} />
      </mesh>
      {[geo.railLowIn, geo.railLowOut, geo.crownIn, geo.crownOut].map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial
            color="#b99a65"
            metalness={0.5}
            roughness={0.45}
            emissive="#3a2c14"
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      {[geo.baseIn, geo.baseOut].map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color="#1a1226" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

const DUST_COUNT = 260;

export function Dust({ reducedMotion, dim }: { reducedMotion: boolean; dim: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, speeds } = useMemo(() => {
    const p = new Float32Array(DUST_COUNT * 3);
    const s = new Float32Array(DUST_COUNT);
    for (let i = 0; i < DUST_COUNT; i++) {
      const a = Math.random() * ARC;
      const r = R + (Math.random() - 0.5) * HALF_W * 1.9;
      p[i * 3] = r * Math.sin(a);
      p[i * 3 + 1] = Math.random() * HEIGHT;
      p[i * 3 + 2] = r * Math.cos(a);
      s[i] = 0.02 + Math.random() * 0.05;
    }
    return { positions: p, speeds: s };
  }, []);

  useFrame(({ clock }, dt) => {
    if (reducedMotion || !ref.current) return;
    const t = clock.elapsedTime;
    const attr = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < DUST_COUNT; i++) {
      let y = attr.getY(i) + speeds[i] * dt;
      if (y > HEIGHT) y = 0.1;
      attr.setY(i, y);
      attr.setX(i, attr.getX(i) + Math.sin(t * 0.3 + i) * 0.0008);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          count={DUST_COUNT}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color="#d6c8ff"
        transparent
        opacity={dim ? 0.18 : 0.55}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}
