import { useSyncExternalStore } from 'react';
import { ARTWORKS, WINGS } from '../data/artworks';
import { roomSpans, roomStartAngle } from '../lib/guide';
import { ARC, HALF_W, R, slotFor } from '../lib/layout';
import { playerStore } from '../lib/playerStore';
import { playUiCue } from '../lib/soundscape';

const S = 3.1;
const toMap = (x: number, z: number): [number, number] => [(x + 3) * S, (z + 19.5) * S];

function point(a: number, off = 0): [number, number] {
  const r = R + off;
  return toMap(r * Math.sin(a), r * Math.cos(a));
}

function arcPath(a0: number, a1: number, off = 0): string {
  const steps = Math.max(2, Math.ceil((a1 - a0) / 0.08));
  const pts = Array.from({ length: steps + 1 }, (_, i) => point(a0 + ((a1 - a0) * i) / steps, off));
  return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}`;
}

interface Props {
  viewed: string[];
  candles: string[];
}

/**
 * An old-blueprint plan of the house: the three rooms, every work (hollow = not yet seen,
 * filled = seen, flame = lit candle), the door, and a flickering dot for the visitor.
 */
export function FloorPlan({ viewed, candles }: Props) {
  const angle = useSyncExternalStore(playerStore.subscribe, playerStore.getAngle);
  const spans = roomSpans();
  const [px, py] = point(angle);
  const [tx, ty] = point(angle + 0.12);
  const [dx, dy] = point(ARC);

  return (
    <div className="panel-aged panel-sm rounded-sm p-2.5 backdrop-blur-sm">
      <p className="mb-1 font-label text-[10px] tracking-[0.25em] text-gold">THE HOUSE</p>
      <svg
        viewBox="0 0 90 130"
        className="mx-auto block h-44 w-auto"
        role="img"
        aria-label={`Floor plan. You are ${Math.round((angle / ARC) * 100)} percent of the way along the hallway. ${viewed.length} of ${ARTWORKS.length} works seen.`}
      >
        {spans.map((s) => {
          const wing = WINGS.find((w) => w.id === s.wing)!;
          return (
            <path
              key={s.wing}
              d={arcPath(s.from, s.to)}
              fill="none"
              stroke={wing.color}
              strokeOpacity="0.28"
              strokeWidth={2 * HALF_W * S}
              strokeLinecap="butt"
            />
          );
        })}
        <path
          d={arcPath(0, ARC)}
          fill="none"
          stroke="#E9E3D8"
          strokeOpacity="0.2"
          strokeDasharray="2 3"
        />
        {ARTWORKS.map((w, i) => {
          const slot = slotFor(i, ARTWORKS.length);
          const [x, y] = point(slot.angle, slot.side === 'inner' ? -HALF_W + 0.1 : HALF_W - 0.1);
          const seen = viewed.includes(w.id);
          const lit = candles.includes(w.id);
          return (
            <g key={w.id}>
              <circle
                cx={x}
                cy={y}
                r="1.9"
                fill={seen ? '#B99A65' : 'none'}
                stroke={seen ? '#B99A65' : '#E9E3D8'}
                strokeWidth="0.8"
              />
              {lit && (
                <circle cx={x} cy={y - 3.4} r="1.5" fill="#ffb64a" className="candle-flame" />
              )}
            </g>
          );
        })}
        <rect
          x={dx - 4}
          y={dy - 1}
          width="8"
          height="2"
          fill="#B99A65"
          transform={`rotate(${(ARC * 180) / Math.PI} ${dx} ${dy})`}
        />
        <line x1={px} y1={py} x2={tx} y2={ty} stroke="#E9E3D8" strokeWidth="1" />
        <circle cx={px} cy={py} r="3.2" fill="#E9E3D8" className="plan-you" />
      </svg>
      <div className="mt-1 flex flex-col gap-1">
        {WINGS.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => {
              playUiCue('room');
              playerStore.goTo(roomStartAngle(w.id));
            }}
            aria-label={`Go to ${w.name}`}
            className="gilt-outline whitespace-nowrap px-1.5 py-1 text-left font-label text-[10px] tracking-[0.05em]"
          >
            <span style={{ color: w.color }}>&#9679;</span>{' '}
            {w.name.replace(/^The | Room$/g, '').toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}
