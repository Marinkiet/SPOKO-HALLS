import type { Artwork, MotifId } from '../types';

type Palette = Artwork['art']['palette'];

/** Deterministic pseudo random in [0,1). */
function rand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const dust = (p: Palette, n: number, seed: number, maxY = 520) =>
  Array.from({ length: n }, (_, i) => {
    const x = rand(seed + i) * 380 + 10;
    const y = rand(seed + i * 3.1) * maxY;
    const r = rand(seed + i * 7.7) * 1.5 + 0.5;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${p[2]}" opacity="${(0.2 + rand(i + seed) * 0.5).toFixed(2)}"/>`;
  }).join('');

/** A wobbly closed contour around (cx, cy). */
function blob(cx: number, cy: number, r: number, seed: number, k = 0.18): string {
  const n = 28;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + (rand(seed + i * 1.3) - 0.5) * 2 * k);
    return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr * 0.82).toFixed(1)}`;
  });
  return `M${pts.join(' L')} Z`;
}

const motifs: Record<MotifId, (p: Palette) => string> = {
  moth: (p) => `
    ${dust(p, 30, 1, 300)}
    <circle cx="200" cy="170" r="110" fill="#efe9dc" opacity="0.9"/>
    <circle cx="170" cy="150" r="14" fill="#d9d1c0" opacity="0.6"/><circle cx="235" cy="205" r="20" fill="#d9d1c0" opacity="0.5"/>
    <g fill="${p[3]}" stroke="${p[2]}" stroke-width="3">
      <path d="M200 230 C130 130 40 140 30 230 C25 300 90 330 160 290 C190 275 198 255 200 230 Z"/>
      <path d="M200 230 C270 130 360 140 370 230 C375 300 310 330 240 290 C210 275 202 255 200 230 Z"/>
      <path d="M200 270 C150 300 100 380 130 440 C170 430 195 360 200 270 Z"/>
      <path d="M200 270 C250 300 300 380 270 440 C230 430 205 360 200 270 Z"/>
    </g>
    <ellipse cx="200" cy="290" rx="18" ry="86" fill="${p[1]}" stroke="${p[2]}" stroke-width="3"/>
    <circle cx="200" cy="226" r="26" fill="${p[1]}" stroke="${p[2]}" stroke-width="3"/>
    <ellipse cx="190" cy="224" rx="5" ry="7" fill="${p[3]}"/><ellipse cx="210" cy="224" rx="5" ry="7" fill="${p[3]}"/>
    <path d="M194 238 h12 M196 242 v5 M200 242 v5 M204 242 v5" stroke="${p[2]}" stroke-width="1.6"/>
    <g fill="${p[2]}" opacity="0.85"><circle cx="90" cy="230" r="30"/><circle cx="310" cy="230" r="30"/></g>
    <g fill="${p[3]}"><circle cx="90" cy="230" r="15"/><circle cx="310" cy="230" r="15"/></g>
    <path d="M190 210 Q150 150 110 120 M210 210 Q250 150 290 120" fill="none" stroke="${p[2]}" stroke-width="2.5"/>`,
  nave: (p) => {
    const arches = Array.from({ length: 8 }, (_, i) => {
      const k = 1 - i * 0.115;
      const w = 170 * k;
      const top = 70 + i * 34;
      const bot = 470 - i * 14;
      const a = `M${200 - w} ${bot} V${top + 80 * k} Q${200 - w} ${top} 200 ${top - 20 * k} Q${200 + w} ${top} ${200 + w} ${top + 80 * k} V${bot}`;
      return `<path d="${a}" fill="none" stroke="${i % 2 ? p[1] : p[2]}" stroke-width="${6 - i * 0.5}" opacity="${1 - i * 0.08}"/>`;
    }).join('');
    const ribs = Array.from({ length: 6 }, (_, i) => {
      const y = 120 + i * 60;
      return `<path d="M60 ${y + 20} Q200 ${y - 30} 340 ${y + 20}" fill="none" stroke="${p[1]}" stroke-width="3" opacity="0.8"/>`;
    }).join('');
    return `<rect x="170" y="150" width="60" height="250" fill="${p[2]}" opacity="0.9"/>
      <path d="M170 400 L230 400 L330 520 L70 520 Z" fill="${p[2]}" opacity="0.22"/>
      ${arches}${ribs}
      <path d="M200 430 V170" stroke="${p[0]}" stroke-width="6"/>`;
  },
  lantern: (p) => `
    ${dust(p, 26, 3)}
    <path d="M200 0 V90" stroke="${p[2]}" stroke-width="3" stroke-dasharray="8 4"/>
    <circle cx="200" cy="100" r="12" fill="none" stroke="${p[2]}" stroke-width="4"/>
    <circle cx="200" cy="300" r="190" fill="${p[2]}" opacity="0.07"/>
    <circle cx="200" cy="300" r="130" fill="${p[2]}" opacity="0.1"/>
    <path d="M150 140 Q200 100 250 140 L238 160 H162 Z" fill="${p[3]}" stroke="${p[2]}" stroke-width="4"/>
    <rect x="156" y="160" width="88" height="250" rx="6" fill="${p[1]}" opacity="0.5" stroke="${p[2]}" stroke-width="4"/>
    <path d="M200 160 V410 M156 235 H244 M156 330 H244" stroke="${p[2]}" stroke-width="3" opacity="0.7"/>
    <path d="M200 380 C170 340 170 300 200 255 C230 300 230 340 200 380 Z" fill="${p[2]}"/>
    <path d="M200 372 C186 345 188 318 200 290 C212 318 214 345 200 372 Z" fill="#fff1c9"/>
    <path d="M146 410 H254 L240 440 H160 Z" fill="${p[3]}" stroke="${p[2]}" stroke-width="4"/>
    <path d="M120 470 Q200 440 280 470" fill="none" stroke="${p[2]}" stroke-width="2" opacity="0.6"/>
    <g stroke="${p[2]}" stroke-width="1.5" fill="none" opacity="0.6">
      <circle cx="176" cy="200" r="8"/><circle cx="224" cy="200" r="8"/><circle cx="200" cy="215" r="8"/>
    </g>`,
  tideclock: (p) => {
    const ticks = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const x1 = 200 + Math.sin(a) * 120;
      const y1 = 200 - Math.cos(a) * 120;
      const x2 = 200 + Math.sin(a) * 100;
      const y2 = 200 - Math.cos(a) * 100;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${p[2]}" stroke-width="${i % 3 === 0 ? 6 : 3}"/>`;
    }).join('');
    const waves = Array.from(
      { length: 9 },
      (_, i) =>
        `<path d="M0 ${300 + i * 26} Q50 ${290 + i * 26} 100 ${300 + i * 26} T200 ${300 + i * 26} T300 ${300 + i * 26} T400 ${300 + i * 26}" fill="none" stroke="${p[2]}" stroke-width="2" opacity="${0.55 - i * 0.04}"/>`,
    ).join('');
    return `${dust(p, 22, 4, 220)}
      <circle cx="200" cy="200" r="150" fill="#e9e3d8" opacity="0.12"/>
      <circle cx="200" cy="200" r="132" fill="${p[1]}" stroke="${p[2]}" stroke-width="7"/>
      ${ticks}
      <line x1="200" y1="200" x2="150" y2="150" stroke="${p[2]}" stroke-width="7" stroke-linecap="round"/>
      <line x1="200" y1="200" x2="270" y2="215" stroke="${p[2]}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="200" cy="200" r="9" fill="${p[2]}"/>
      <rect x="0" y="290" width="400" height="230" fill="${p[3]}"/>
      ${waves}
      <path d="M120 295 Q200 330 280 295" fill="${p[1]}" opacity="0.9"/>
      <path d="M160 470 L190 440 L215 470 Z" fill="${p[2]}" opacity="0.7"/>`;
  },
  orchard: (p) => {
    const tree = (x: number, base: number, h: number, seed: number) => {
      const top = base - h;
      let branches = '';
      for (let i = 0; i < 5; i++) {
        const y = top + 30 + i * (h / 8);
        const dir = i % 2 ? 1 : -1;
        const len = 30 + rand(seed + i) * 40;
        branches += `<path d="M${x} ${y} Q${x + dir * len * 0.5} ${y - 30} ${x + dir * len} ${y - 50} M${x + dir * len * 0.6} ${y - 30} l${dir * 10} -24 M${x + dir * len * 0.85} ${y - 42} l${dir * 4} -22" fill="none" stroke="${p[3]}" stroke-width="${5 - i * 0.5}" stroke-linecap="round"/>`;
      }
      return `<path d="M${x - 7} ${base} L${x - 3} ${top} L${x + 3} ${top} L${x + 7} ${base} Z" fill="${p[3]}"/>${branches}`;
    };
    return `${dust(p, 28, 5, 260)}
      <circle cx="260" cy="150" r="90" fill="#e9e3d8" opacity="0.92"/>
      <circle cx="235" cy="130" r="12" fill="#cfc7b6" opacity="0.7"/>
      <path d="M0 400 Q120 350 220 390 T400 380 V520 H0 Z" fill="${p[1]}"/>
      ${tree(70, 410, 220, 1)}${tree(170, 440, 270, 2)}${tree(290, 430, 240, 3)}${tree(360, 400, 180, 4)}
      <path d="M0 470 Q200 430 400 470 V520 H0 Z" fill="${p[3]}"/>`;
  },
  stairs: (p) => {
    const steps = Array.from({ length: 12 }, (_, i) => {
      const x = 90 + i * 14;
      const y = 470 - i * 28;
      const w = 130 - i * 6;
      return `<path d="M${x} ${y} h${w} v-10 h-${w} Z" fill="${p[2]}" opacity="${0.95 - i * 0.04}"/>
        <path d="M${x} ${y} v14 h${w} v-14" fill="${p[1]}" stroke="${p[2]}" stroke-width="1.5"/>`;
    }).join('');
    return `${dust(p, 40, 6, 400)}
      <circle cx="200" cy="120" r="90" fill="${p[2]}" opacity="0.08"/>
      ${steps}
      <rect x="236" y="70" width="64" height="106" rx="30" ry="30" fill="${p[3]}" stroke="${p[2]}" stroke-width="4"/>
      <rect x="244" y="86" width="48" height="90" rx="22" fill="${p[2]}" opacity="0.4"/>
      <circle cx="286" cy="140" r="3.5" fill="${p[2]}"/>
      <path d="M0 440 Q100 400 200 430 T400 420 V520 H0 Z" fill="${p[1]}" opacity="0.5"/>
      <path d="M0 480 Q120 450 240 480 T400 470 V520 H0 Z" fill="${p[1]}" opacity="0.8"/>`;
  },
  static: (p) => {
    const bands = Array.from({ length: 22 }, (_, i) => {
      const y = i * 24;
      const dx = (rand(i + 9) - 0.5) * 60;
      const w = 160 + rand(i + 3) * 200;
      const c = rand(i) > 0.7 ? p[2] : rand(i + 40) > 0.5 ? p[1] : '#e9e3d8';
      return `<rect x="${(200 - w / 2 + dx).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${10 + rand(i + 5) * 8}" fill="${c}" opacity="${(0.15 + rand(i + 2) * 0.5).toFixed(2)}"/>`;
    }).join('');
    const halos = [140, 270, 390]
      .map(
        (y, i) =>
          `<ellipse cx="${200 + (i - 1) * 30}" cy="${y}" rx="${62 - i * 6}" ry="${20}" fill="none" stroke="${p[2]}" stroke-width="5"/>
           <path d="M${130 + (i - 1) * 30} ${y + 34} h140 v70 h-140 Z" fill="${p[3]}" stroke="${p[1]}" stroke-width="3"/>
           <rect x="${150 + (i - 1) * 30}" y="${y + 50}" width="100" height="6" fill="${p[2]}" opacity="0.8"/>`,
      )
      .join('');
    return `${bands}${halos}`;
  },
  contour: (p) => {
    const rings = Array.from({ length: 14 }, (_, i) => {
      const r = 170 - i * 11;
      return `<path d="${blob(200 + (i % 3) * 3, 260, r, 10 + i * 0.4, 0.2 - i * 0.008)}" fill="${i % 4 === 0 ? p[1] : 'none'}" stroke="${p[2]}" stroke-width="${i === 0 ? 4 : 1.8}" opacity="${0.35 + i * 0.045}"/>`;
    }).join('');
    return `${dust(p, 60, 7)}
      ${rings}
      <path d="${blob(200, 260, 20, 99, 0.3)}" fill="${p[3]}"/>
      <path d="M40 470 C120 430 160 500 260 450 S350 440 365 470" fill="none" stroke="${p[3]}" stroke-width="3"/>`;
  },
  garden: (p) => {
    const flower = (x: number, y: number, s: number, bow: number) => `
      <path d="M${x} 480 C${x} 400 ${x + bow} ${y + 60} ${x + bow} ${y}" fill="none" stroke="${p[3]}" stroke-width="${5 * s}" stroke-linecap="round"/>
      <path d="M${x + bow - 24 * s} ${y} Q${x + bow} ${y + 70 * s} ${x + bow + 24 * s} ${y} Q${x + bow} ${y - 14 * s} ${x + bow - 24 * s} ${y} Z" fill="${p[3]}" stroke="${p[2]}" stroke-width="2"/>
      <path d="M${x + bow} ${y + 6} v${26 * s}" stroke="${p[2]}" stroke-width="2.5"/>
      <circle cx="${x + bow}" cy="${y + 34 * s}" r="${4 * s}" fill="${p[2]}"/>`;
    return `${dust(p, 36, 8, 380)}
      <circle cx="200" cy="110" r="70" fill="${p[2]}" opacity="0.12"/>
      <circle cx="200" cy="110" r="46" fill="#e9e3d8" opacity="0.85"/>
      <path d="M0 470 Q200 440 400 470 V520 H0 Z" fill="${p[3]}"/>
      <path d="M120 520 Q200 440 260 400 T330 330" fill="none" stroke="${p[1]}" stroke-width="22" opacity="0.5" stroke-linecap="round"/>
      ${flower(70, 250, 1.1, 24)}${flower(140, 200, 1.3, -26)}${flower(215, 280, 1.0, 30)}
      ${flower(290, 190, 1.35, -22)}${flower(350, 270, 1.0, 20)}`;
  },
};

export function artworkSvg(artwork: Artwork, seed = 3): string {
  const p = artwork.art.palette;
  const id = artwork.id.replace(/[^a-z0-9]/g, '');
  const inner = motifs[artwork.art.motif ?? 'static'](p);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520" width="600" height="780">
<defs>
  <radialGradient id="g${id}" cx="50%" cy="38%" r="80%"><stop offset="0" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[0]}"/></radialGradient>
  <radialGradient id="v${id}" cx="50%" cy="50%" r="72%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.7"/></radialGradient>
  <filter id="w${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="2" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter>
  <filter id="n${id}"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" result="t"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.16"/></feComponentTransfer></filter>
</defs>
<rect width="400" height="520" fill="url(#g${id})"/>
<g filter="url(#w${id})">${inner}</g>
<rect width="400" height="520" filter="url(#n${id})"/>
<rect width="400" height="520" fill="url(#v${id})"/>
</svg>`;
}

const cache = new Map<string, string>();

export function artworkUrl(artwork: Artwork): string {
  if (artwork.art.image) return artwork.art.image;
  let url = cache.get(artwork.id);
  if (!url) {
    url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(artworkSvg(artwork))}`;
    cache.set(artwork.id, url);
  }
  return url;
}
