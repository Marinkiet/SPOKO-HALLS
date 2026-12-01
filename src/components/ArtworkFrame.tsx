import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Artwork } from '../types';
import { WINGS } from '../data/artworks';
import { artworkUrl } from '../lib/artwork-image';
import { makePlaqueTexture } from '../lib/textures';
import type { Slot } from '../lib/layout';
import type { FlickerState } from './Lighting';

interface Props {
  exhibit: Artwork;
  index: number;
  slot: Slot;
  selectedId: string | null;
  hoveredId: string | null;
  secretFound: boolean;
  flicker: FlickerState;
  flashlight: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onSecret: (id: string) => void;
}

const FRAME_W = 1.85;
const FRAME_H = 2.3;
const ART_W = 1.5;
const ART_H = 1.95;
const BAR = 0.16;
const PLAY_DISTANCE = 13;
const _pos = new THREE.Vector3();

export function ArtworkFrame({
  exhibit,
  index,
  slot,
  selectedId,
  hoveredId,
  secretFound,
  flicker,
  flashlight,
  onHover,
  onSelect,
  onSecret,
}: Props) {
  const map = useLoader(THREE.TextureLoader, artworkUrl(exhibit));
  useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
  }, [map]);
  // Fit the image inside the frame without stretching it.
  const [artW, artH] = useMemo(() => {
    const [w, h] = exhibit.art.imageSize ?? [ART_W, ART_H];
    const s = Math.min(ART_W / w, ART_H / h);
    return [w * s, h * s];
  }, [exhibit]);
  // Looping wall video. The poster image shows until the video has frames, and for visitors who
  // prefer reduced motion it is all they see.
  const calm = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const video = useMemo(() => {
    if (!exhibit.art.video || calm) return null;
    const v = document.createElement('video');
    v.src = exhibit.art.video;
    v.loop = true;
    v.muted = true;
    v.playsInline = true;
    v.preload = 'metadata';
    return v;
  }, [exhibit.art.video, calm]);
  const videoTex = useMemo(() => {
    if (!video) return null;
    const t = new THREE.VideoTexture(video);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [video]);
  useEffect(
    () => () => {
      video?.pause();
      video?.removeAttribute('src');
      video?.load();
      videoTex?.dispose();
    },
    [video, videoTex],
  );
  const swapped = useRef(false);
  const sinceCheck = useRef(0);

  const eraName = WINGS.find((w) => w.id === exhibit.wing)?.name ?? '';
  const plaque = useMemo(() => makePlaqueTexture(exhibit, eraName), [exhibit, eraName]);

  const artMat = useRef<THREE.MeshStandardMaterial>(null);
  const frameMat = useRef<THREE.MeshStandardMaterial>(null);
  const lampMat = useRef<THREE.MeshBasicMaterial>(null);
  const secretMat = useRef<THREE.MeshBasicMaterial>(null);

  const isSelected = selectedId === exhibit.id;
  const isHovered = hoveredId === exhibit.id;
  const dimmed = selectedId !== null && !isSelected;
  const accent = exhibit.art.palette[2];

  useFrame(({ clock, camera }, delta) => {
    const k = 1 - Math.exp(-6 * delta);

    if (video && videoTex) {
      sinceCheck.current += delta;
      if (sinceCheck.current > 0.4) {
        sinceCheck.current = 0;
        const near = camera.position.distanceTo(_pos.set(...slot.position)) < PLAY_DISTANCE;
        const want = isSelected || (near && !dimmed);
        if (want && video.paused) void video.play().catch(() => undefined);
        if (!want && !video.paused) video.pause();
      }
      if (!swapped.current && video.readyState >= 2 && artMat.current) {
        swapped.current = true;
        artMat.current.map = videoTex;
        artMat.current.emissiveMap = videoTex;
        artMat.current.needsUpdate = true;
      }
    }
    const lamp = flicker.index === index ? flicker.level : flicker.index === -1 ? flicker.level : 1;
    if (artMat.current) {
      // In flashlight mode the artwork gives off almost no light of its own.
      const want = flashlight
        ? isSelected
          ? 0.05
          : isHovered
            ? 0.1
            : 0.015
        : (dimmed ? 0.1 : isSelected ? 1.0 : isHovered ? 0.95 : 0.5) * (0.5 + 0.5 * lamp);
      artMat.current.emissiveIntensity += (want - artMat.current.emissiveIntensity) * k;
    }
    if (frameMat.current) {
      const want = isSelected ? 0.7 : isHovered ? 0.9 : 0.12;
      frameMat.current.emissiveIntensity += (want - frameMat.current.emissiveIntensity) * k;
    }
    if (lampMat.current) {
      lampMat.current.opacity = flashlight ? 0 : (dimmed ? 0.35 : 1) * lamp;
    }
    if (secretMat.current) {
      secretMat.current.opacity = secretFound
        ? 0.25
        : 0.55 + Math.sin(clock.elapsedTime * 2 + index) * 0.25;
    }
  });

  const bar = (x: number, y: number, w: number, h: number) => (
    <mesh position={[x, y, 0.07]}>
      <boxGeometry args={[w, h, 0.16]} />
      <meshStandardMaterial
        ref={undefined}
        color="#b99a65"
        metalness={0.55}
        roughness={0.4}
        emissive="#b99a65"
        emissiveIntensity={flashlight ? 0.02 : isHovered || isSelected ? 0.6 : 0.1}
      />
    </mesh>
  );

  const stop = (e: ThreeEvent<PointerEvent | MouseEvent>) => e.stopPropagation();

  return (
    <group position={slot.position} rotation={[0, slot.rotationY, 0]}>
      <group
        onPointerOver={(e) => {
          stop(e);
          onHover(exhibit.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          stop(e);
          if (e.delta > 8) return;
          onSelect(exhibit.id);
        }}
      >
        {/* backing */}
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[FRAME_W, FRAME_H, 0.08]} />
          <meshStandardMaterial color="#1b1208" roughness={0.9} />
        </mesh>
        {/* frame bars */}
        {bar(0, FRAME_H / 2 - BAR / 2, FRAME_W, BAR)}
        {bar(0, -FRAME_H / 2 + BAR / 2, FRAME_W, BAR)}
        {bar(-FRAME_W / 2 + BAR / 2, 0, BAR, FRAME_H)}
        {bar(FRAME_W / 2 - BAR / 2, 0, BAR, FRAME_H)}
        {/* painting */}
        <mesh position={[0, 0, 0.075]}>
          <planeGeometry args={[artW, artH]} />
          <meshStandardMaterial
            ref={artMat}
            map={map}
            emissive="#ffffff"
            emissiveMap={map}
            emissiveIntensity={0.5}
            roughness={0.7}
          />
        </mesh>
        {/* glass sheen */}
        <mesh position={[0, 0, 0.09]} raycast={() => null}>
          <planeGeometry args={[ART_W, ART_H]} />
          <meshBasicMaterial
            color={accent}
            transparent
            opacity={isHovered || isSelected ? 0.07 : 0.0}
          />
        </mesh>
      </group>

      {/* lamp and light cone */}
      <mesh position={[0, FRAME_H / 2 + 0.28, 0.28]} raycast={() => null}>
        <boxGeometry args={[0.7, 0.07, 0.14]} />
        <meshBasicMaterial ref={lampMat} color="#ffe3a8" transparent />
      </mesh>
      <mesh position={[0, 0.4, 0.34]} rotation={[0.18, 0, 0]} raycast={() => null}>
        <coneGeometry args={[1.25, 2.6, 24, 1, true]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={dimmed || flashlight ? 0.0 : 0.05}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* plaque */}
      <mesh position={[0, -FRAME_H / 2 - 0.3, 0.06]} raycast={() => null}>
        <planeGeometry args={[1.3, 0.38]} />
        <meshStandardMaterial
          map={plaque}
          emissive="#ffffff"
          emissiveMap={plaque}
          emissiveIntensity={flashlight ? 0.02 : 0.35}
        />
      </mesh>

      {/* hidden archive note */}
      {exhibit.artistNote && (
        <mesh
          position={[FRAME_W / 2 + 0.22, -FRAME_H / 2 + 0.25, 0.05]}
          rotation={[0, 0, 0.35]}
          onPointerOver={(e) => {
            stop(e);
            document.body.style.cursor = 'help';
          }}
          onPointerOut={() => (document.body.style.cursor = 'auto')}
          onClick={(e) => {
            stop(e);
            if (e.delta > 8) return;
            onSecret(exhibit.id);
          }}
        >
          <planeGeometry args={[0.2, 0.26]} />
          <meshBasicMaterial ref={secretMat} color="#B99A65" transparent opacity={0.6} />
        </mesh>
      )}

      {isHovered && !selectedId && (
        <Html position={[0, FRAME_H / 2 + 0.55, 0.3]} center style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded border border-gold/60 bg-void/85 px-2 py-1 font-label text-[11px] tracking-widest text-ivory">
            {exhibit.accession} · VIEW ARTWORK
          </div>
        </Html>
      )}
    </group>
  );
}
