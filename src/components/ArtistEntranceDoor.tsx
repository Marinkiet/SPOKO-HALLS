import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ARC, HALF_W, HEIGHT, R } from '../lib/layout';
import { makeDoorSignTexture } from '../lib/textures';

interface Props {
  flashlight: boolean;
  focused: boolean;
  hovered: boolean;
  onHover: (h: boolean) => void;
  onSelect: () => void;
}

const DOOR_W = 2.2;
const DOOR_H = 3.1;

/** The end of the hallway: a warmly lit door for artists who wish to exhibit. */
export function ArtistEntranceDoor({ flashlight, focused, hovered, onHover, onSelect }: Props) {
  const sign = useMemo(() => makeDoorSignTexture(), []);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const light = useRef<THREE.PointLight>(null);
  const spill = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const pulse = 0.7 + Math.sin(t * 1.2) * 0.12;
    // In flashlight mode the door stays as a faint beacon at the end of the hall.
    const boost = (hovered || focused ? 1 : 0.65) * (flashlight ? 0.4 : 1);
    if (glow.current) glow.current.opacity = pulse * boost;
    if (spill.current) spill.current.opacity = (0.45 + Math.sin(t * 1.7) * 0.1) * boost;
    if (light.current) {
      const want = 6 * pulse * boost;
      light.current.intensity += (want - light.current.intensity) * (1 - Math.exp(-4 * delta));
    }
  });

  const gold = (
    <meshStandardMaterial color="#b99a65" metalness={0.5} roughness={0.45} emissive="#3a2c14" />
  );

  return (
    <group
      position={[R * Math.sin(ARC), 0, R * Math.cos(ARC)]}
      rotation={[0, ARC - Math.PI / 2, 0]}
    >
      <mesh position={[0, HEIGHT / 2, -0.15]}>
        <boxGeometry args={[HALF_W * 2 + 0.2, HEIGHT, 0.3]} />
        <meshStandardMaterial color="#1c1a26" roughness={0.95} />
      </mesh>

      <group
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(true);
          document.body.style.cursor = 'alias';
        }}
        onPointerOut={() => {
          onHover(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 8) return;
          onSelect();
        }}
      >
        <mesh position={[0, DOOR_H / 2, 0.03]}>
          <boxGeometry args={[DOOR_W, DOOR_H, 0.08]} />
          <meshStandardMaterial color="#17131f" roughness={0.8} />
        </mesh>
        <mesh position={[0, DOOR_H, 0.075]}>
          <circleGeometry args={[DOOR_W / 2, 32, 0, Math.PI]} />
          <meshStandardMaterial color="#17131f" roughness={0.8} />
        </mesh>
        <mesh position={[0, DOOR_H, 0.09]}>
          <torusGeometry args={[DOOR_W / 2 + 0.06, 0.07, 8, 32, Math.PI]} />
          {gold}
        </mesh>
        <mesh position={[-DOOR_W / 2 - 0.06, DOOR_H / 2, 0.09]}>
          <boxGeometry args={[0.14, DOOR_H, 0.14]} />
          {gold}
        </mesh>
        <mesh position={[DOOR_W / 2 + 0.06, DOOR_H / 2, 0.09]}>
          <boxGeometry args={[0.14, DOOR_H, 0.14]} />
          {gold}
        </mesh>
        {/* door handle */}
        <mesh position={[0.7, 1.2, 0.14]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          {gold}
        </mesh>
        {/* sign */}
        <mesh position={[0, 2.35, 0.14]}>
          <planeGeometry args={[1.7, 0.53]} />
          <meshBasicMaterial map={sign} />
        </mesh>
        {/* warm lamp above the sign */}
        <mesh position={[0, 2.82, 0.2]}>
          <circleGeometry args={[0.07, 16]} />
          <meshBasicMaterial ref={glow} color="#f2d9a0" transparent />
        </mesh>
        {/* light under the door */}
        <mesh position={[0, 0.03, 0.2]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <planeGeometry args={[DOOR_W, 1.4]} />
          <meshBasicMaterial
            ref={spill}
            color="#d9b36b"
            transparent
            opacity={0.45}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
      <pointLight
        ref={light}
        position={[0, 0.8, 1.2]}
        color="#e8c27a"
        distance={9}
        decay={1.6}
        intensity={5}
      />
    </group>
  );
}
