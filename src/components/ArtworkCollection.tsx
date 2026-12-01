import { ARTWORKS } from '../data/artworks';
import { slotFor } from '../lib/layout';
import { ArtworkFrame } from './ArtworkFrame';
import type { FlickerState } from './Lighting';

interface Props {
  selectedId: string | null;
  hoveredId: string | null;
  foundSecrets: string[];
  flicker: FlickerState;
  flashlight: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onSecret: (id: string) => void;
}

export function ArtworkCollection({ foundSecrets, ...rest }: Props) {
  return (
    <group>
      {ARTWORKS.map((exhibit, i) => (
        <ArtworkFrame
          key={exhibit.id}
          exhibit={exhibit}
          index={i}
          slot={slotFor(i, ARTWORKS.length)}
          secretFound={foundSecrets.includes(exhibit.id)}
          {...rest}
        />
      ))}
    </group>
  );
}
