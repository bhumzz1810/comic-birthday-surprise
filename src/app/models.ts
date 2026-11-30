export type ThemeId = 'hero' | 'starry' | 'comic';

export interface Song {
  title: string;
  artist?: string;
  /** Spotify / YouTube / any link to open when the song is tapped. */
  url?: string;
}

export interface Video {
  src: string;
  poster?: string;
  caption?: string;
}

export interface Surprise {
  id: string;
  theme: ThemeId;
  /** Birthday person's name. */
  name: string;
  /** Superhero codename for the Hero theme, e.g. "K-Strike". */
  heroName?: string;
  /** Who the surprise is from (optional). */
  from?: string;
  /** Short lines typed out on the card (starry) / used as captions (comic). */
  messages: string[];
  /** Long letter text. */
  letter?: string;
  songs: Song[];
  /** Photo URLs (relative to the API origin). */
  photos: string[];
  /** Optional caption per photo (same order as `photos`). */
  captions?: string[];
  /** How many of the first photos are the special "where it all began" photos (Hero theme). */
  highlights?: number;
  /** Signature under the letter (defaults to `from`). */
  signature?: string;
  /** Index into `photos` used for the comic cover (Hero theme). */
  coverIndex?: number;
  /** Short video clips (Hero theme: "Classified footage" mission). */
  videos?: Video[];
  /** Optional background music URL. */
  music?: string | null;
  createdAt?: string;
}

export interface CreateResult {
  id: string;
  editKey: string;
  path: string;
}
