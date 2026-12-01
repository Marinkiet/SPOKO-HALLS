import type { Artwork, Wing, WingId } from '../types';

/**
 * Photographs and videos from the free Pexels library (https://www.pexels.com/license/), shown for
 * viewing only. They are credited to their photographers and are not for sale here.
 * Web copies live in `public/artworks/`; the full-size originals stay in `img/`.
 * Titles, years and statements are placeholders until the collection is curated.
 * The earlier generated demonstration works are kept in `demo-artworks.ts`.
 */
export const WINGS: Wing[] = [
  {
    id: 'gothic',
    name: 'The Gothic Room',
    blurb: 'Candlelit ruin, ornament and reverence.',
    color: '#B99A65',
  },
  {
    id: 'surreal',
    name: 'The Surreal Room',
    blurb: 'Dream logic, impossible places, slow unease.',
    color: '#E9E3D8',
  },
  {
    id: 'contemporary',
    name: 'The Contemporary Room',
    blurb: 'Alternative, experimental and unconventional.',
    color: '#85818B',
  },
];

/** [file number, photographer, Pexels photo id, width px, height px] */
const PHOTOS: Array<[string, string, number, number, number]> = [
  ['01', 'Ablukadakiler', 23736848, 4000, 5328],
  ['02', 'Billitasville', 9861885, 2592, 3088],
  ['03', 'Conejodepapel', 20209064, 4000, 6000],
  ['04', 'Conun Drum', 37469445, 3215, 5356],
  ['05', 'Cottonbro', 3826434, 4000, 6000],
  ['06', 'Cyalat3r', 11803772, 3264, 4912],
  ['07', 'Diva', 31328359, 2592, 3888],
  ['08', 'Diva', 32361905, 3456, 5039],
  ['09', 'Dogu Tuncer', 17642330, 3648, 5472],
  ['10', 'Fernando Serrano', 15881671, 4000, 6000],
  ['11', 'Fidan Nazim Qizi', 11920152, 2309, 3464],
  ['12', 'Fotios Photos', 34229695, 4000, 6000],
  ['13', 'Francesco Ungaro', 28446968, 4160, 6240],
  ['14', 'Gabrielacheloni', 4421308, 2649, 3973],
  ['15', 'Hefehe', 14780058, 4082, 6124],
  ['16', 'Ilya Kovalchuk', 10877386, 3456, 5184],
  ['17', 'Jose Melo', 7127838, 2848, 4288],
  ['18', 'Kassiamelox', 14243539, 3456, 5184],
  ['19', 'Krivitskiy', 14505815, 3332, 6000],
  ['20', 'Nano Erdozain', 15360488, 3930, 5895],
  ['21', 'Natacha Panassol', 14264356, 3550, 5325],
  ['22', 'Sevgi Yaylabasi', 7520407, 3840, 5120],
  ['23', 'Trarete', 8502282, 1879, 3341],
  ['24', 'Versolaluce', 29554698, 4851, 3234],
  ['25', 'Wadimoo', 17926701, 4016, 6016],
  ['26', 'Zachtheshoota', 2953863, 3628, 5974],
];

type Source = Omit<Artwork, 'accession' | 'wing' | 'audio'>;

const PALETTE: Artwork['art']['palette'] = ['#101014', '#29213D', '#B99A65', '#08080c'];

const photoWorks: Source[] = PHOTOS.map(([n, photographer, pexelsId, w, h]) => ({
  id: `photo-${n}`,
  title: `Untitled ${n}`,
  artist: photographer,
  artistBio: 'Photographer, shared through the Pexels free library.',
  year: 2025,
  medium: 'Photograph',
  dimensions: `${w} \u00d7 ${h} px`,
  statement: `An untitled photograph by ${photographer}, on display from the Pexels library while the collection is curated.`,
  availability: 'display',
  credit: `Photograph by ${photographer} via Pexels (pexels.com/photo/${pexelsId}).`,
  art: { image: `/artworks/${n}.jpg`, imageSize: [w, h], palette: PALETTE },
}));

/**
 * Moving images from the free Pexels library, shown for viewing only. Web copies are made by
 * `scripts/prepare-videos.sh` from the originals in `img/`.
 * [file number, Pexels video id, original width, original height, web width, web height]
 */
const VIDEOS: Array<[string, number, number, number, number, number]> = [
  ['01', 15913238, 3840, 2160, 960, 540],
  ['02', 16378787, 2160, 3840, 540, 960],
  ['03', 19146562, 1080, 1920, 540, 960],
  ['04', 3139876, 720, 1280, 540, 960],
  ['05', 7189103, 2160, 4096, 506, 960],
  ['06', 9709009, 2160, 3840, 540, 960],
];

const videoWorks: Source[] = VIDEOS.map(([n, pexelsId, ow, oh, w, h]) => ({
  id: `video-${n}`,
  title: `Moving image ${n}`,
  artist: 'Pexels contributor',
  artistBio: 'Videographer, shared through the Pexels free library.',
  year: 2025,
  medium: 'Video, looped',
  dimensions: `${ow} \u00d7 ${oh} px`,
  statement:
    'A moving image on display from the Pexels library while the collection is curated. It plays silently on a loop when you are near it.',
  availability: 'display',
  credit: `Video via Pexels (pexels.com/video/${pexelsId}).`,
  art: {
    image: `/artworks/v${n}.jpg`,
    video: `/videos/${n}.mp4`,
    imageSize: [w, h],
    palette: PALETTE,
  },
}));

/** Where each video hangs in the final order, so they are spread through the rooms. */
const VIDEO_POSITIONS = [3, 9, 14, 19, 24, 29];

function hangingOrder(): Source[] {
  const order = [...photoWorks];
  videoWorks.forEach((v, i) => order.splice(VIDEO_POSITIONS[i], 0, v));
  return order;
}

/** Rooms are filled in order: gothic, then surreal, then contemporary. */
function wingFor(i: number, total: number): WingId {
  const third = Math.ceil(total / 3);
  return i < third ? 'gothic' : i < third * 2 ? 'surreal' : 'contemporary';
}

/** Order matters: works hang in this order, so rooms must stay grouped. */
export const ARTWORKS: Artwork[] = hangingOrder().map((work, i, all) => ({
  ...work,
  accession: `KX-${String(i + 1).padStart(3, '0')}`,
  wing: wingFor(i, all.length),
  audio: { base: 40 + ((i * 7) % 25), bright: 340 + ((i * 37) % 400), detune: 5 + ((i * 3) % 10) },
}));

export function artworkIndex(id: string): number {
  return ARTWORKS.findIndex((a) => a.id === id);
}

export function formatPrice(zar?: number): string {
  if (zar === undefined) return 'Price on request';
  return `R${zar.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}`;
}
