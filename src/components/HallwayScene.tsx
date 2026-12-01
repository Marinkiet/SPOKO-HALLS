import { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { R, type FocusTarget } from '../lib/layout';
import { ArtworkCollection } from './ArtworkCollection';
import { ArtistEntranceDoor } from './ArtistEntranceDoor';
import { Dust, HallwayArchitecture } from './HallwayArchitecture';
import { HallwayNavigation, type NavInput } from './HallwayNavigation';
import { Lighting, createFlicker } from './Lighting';
import { SpiritGuide } from './SpiritGuide';

interface Props {
  focus: FocusTarget | null;
  hoveredId: string | null;
  doorHovered: boolean;
  flashlight: boolean;
  guide: boolean;
  viewed: string[];
  foundSecrets: string[];
  input: React.MutableRefObject<NavInput>;
  reducedMotion: boolean;
  onHover: (id: string | null) => void;
  onDoorHover: (h: boolean) => void;
  onSelect: (id: string) => void;
  onDoor: () => void;
  onSecret: (id: string) => void;
  onAngle: (angle: number) => void;
}

export function HallwayScene(props: Props) {
  const flicker = useMemo(createFlicker, []);
  const selectedId = props.focus?.kind === 'exhibit' ? props.focus.id : null;
  const doorFocused = props.focus?.kind === 'door';

  return (
    <Canvas
      className="!touch-none"
      dpr={[1, 1.75]}
      camera={{ fov: 62, near: 0.1, far: 60, position: [0, 1.7, R] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      aria-label="SPOKO-HALLS gallery. Use W, S, A, D or the arrow keys to walk, and click an artwork to view it."
      role="application"
    >
      <color attach="background" args={['#0a0912']} />
      <fog attach="fog" args={['#0f0c1a', 4, 21]} />
      <Suspense fallback={null}>
        <Lighting
          flashlight={props.flashlight}
          accent={props.focus?.accent ?? null}
          flicker={flicker}
          reducedMotion={props.reducedMotion}
        />
        <HallwayArchitecture />
        <ArtworkCollection
          selectedId={selectedId}
          hoveredId={props.hoveredId}
          foundSecrets={props.foundSecrets}
          flicker={flicker}
          flashlight={props.flashlight}
          onHover={props.onHover}
          onSelect={props.onSelect}
          onSecret={props.onSecret}
        />
        <ArtistEntranceDoor
          flashlight={props.flashlight}
          focused={doorFocused}
          hovered={props.doorHovered}
          onHover={props.onDoorHover}
          onSelect={props.onDoor}
        />
        <SpiritGuide
          enabled={props.guide}
          viewed={props.viewed}
          paused={props.focus !== null}
          reducedMotion={props.reducedMotion}
        />
        <Dust reducedMotion={props.reducedMotion} dim={props.flashlight} />
        <HallwayNavigation
          focus={props.focus}
          input={props.input}
          reducedMotion={props.reducedMotion}
          onAngle={props.onAngle}
        />
      </Suspense>
    </Canvas>
  );
}
