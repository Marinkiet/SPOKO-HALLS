export type WingId = 'gothic' | 'surreal' | 'contemporary';

export type MotifId =
  | 'moth'
  | 'nave'
  | 'lantern'
  | 'tideclock'
  | 'orchard'
  | 'stairs'
  | 'static'
  | 'contour'
  | 'garden';

/** `display` means shown for viewing only: not for sale and no enquiries. */
export type Availability = 'available' | 'reserved' | 'sold' | 'display';

export interface Artwork {
  id: string;
  /** Catalogue number shown on the wall plaque, e.g. KX-001. */
  accession: string;
  title: string;
  artist: string;
  artistBio: string;
  year: number;
  medium: string;
  dimensions: string;
  wing: WingId;
  /** Short artist statement about the work. */
  statement: string;
  /** Asking price in South African rand. Omit for "price on request". */
  priceZar?: number;
  availability: Availability;
  /** Optional hidden detail revealed in the gallery. */
  artistNote?: string;
  /** Source credit shown on the artwork page, e.g. for works from a free image library. */
  credit?: string;
  art: {
    /** Generated demonstration motif. Omit when `image` is set. */
    motif?: MotifId;
    /** Public URL of a real image, e.g. /artworks/01.jpg. Takes priority over `motif`. */
    image?: string;
    /** Public URL of a short looping video, e.g. /videos/01.mp4. `image` is then its poster. */
    video?: string;
    /** Width and height of `image` in pixels, used to size the frame without distortion. */
    imageSize?: [number, number];
    /** [background, mid, accent, ink] */
    palette: [string, string, string, string];
  };
  audio: {
    /** Drone fundamental in Hz */
    base: number;
    /** Low-pass cutoff in Hz */
    bright: number;
    /** Detune of the second oscillator in cents */
    detune: number;
  };
}

export interface Wing {
  id: WingId;
  name: string;
  blurb: string;
  color: string;
}
