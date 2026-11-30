import { Component, DestroyRef, ElementRef, computed, inject, input, output, signal } from '@angular/core';
import { Surprise } from '../../models';
import { Lightbox } from '../../shared/lightbox';
import { useTimers, useTypewriter } from '../../shared/timers';
import { RainPalette, RainText } from '../../shared/engines';
import { Emblem, HERO_COLORS, drawEmblem, emblemLayout, initialOf } from '../../shared/emblem';
import { Mascot } from '../../shared/mascot';

type Stage = 'alert' | 'rain' | 'cover' | 'hq' | 'playlist' | 'casefile' | 'footage' | 'letter' | 'cake' | 'finale';
type Mission = 'playlist' | 'casefile' | 'footage' | 'letter' | 'cake';

const HERO_RAIN: RainPalette = {
  bg: '#05060f',
  fade: 'rgba(5, 6, 15, 0.13)',
  rain: [HERO_COLORS.red, HERO_COLORS.red, '#ff4d57', HERO_COLORS.blue],
  sparkle: HERO_COLORS.cream,
  glow: HERO_COLORS.red,
  core: '#ffeaea',
  font: '{size}px Bangers, Impact, sans-serif',
};

const SFX = ['POW!', 'ZAP!', 'WHOOSH!', 'BOOM!', 'KA-BLAM!', 'WHAM!', 'ZING!'];

const PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#0f1c4d"/><circle cx="150" cy="150" r="90" fill="#e2232e"/><text x="150" y="185" font-size="100" text-anchor="middle" fill="#ffd23f" font-family="Impact">★</text></svg>`,
  );

@Component({
  selector: 'app-hero-theme',
  imports: [Lightbox, Emblem, Mascot],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class HeroTheme {
  readonly surprise = input.required<Surprise>();
  readonly started = output<void>();
  /** true while a video with sound is playing, so the page can pause background music. */
  readonly duck = output<boolean>();

  private timers = useTimers();
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private rain?: RainText;

  readonly stage = signal<Stage>('alert');
  readonly phoneOpen = signal(false);
  readonly done = signal<Set<Mission>>(new Set());
  readonly folderOpen = signal(false);
  readonly candlesOut = signal(false);
  readonly zoom = signal<string | null>(null);
  readonly typer = useTypewriter({ loop: false, speed: 26 });

  readonly name = computed(() => this.surprise().name);
  readonly codename = computed(() => this.surprise().heroName || `Captain ${initialOf(this.name())}`);
  readonly photos = computed(() => (this.surprise().photos.length ? this.surprise().photos : [PLACEHOLDER]));

  /** Missions only appear when there's content for them (no songs → no playlist, etc.). */
  readonly missions = computed(() => {
    const s = this.surprise();
    const all: { id: Mission; icon: string; title: string; brief: string; show: boolean }[] = [
      { id: 'casefile', icon: '📁', title: 'Case File', brief: 'The origin story, with evidence', show: true },
      { id: 'footage', icon: '📼', title: 'Classified Footage', brief: 'Tapes recovered from the archive', show: !!s.videos?.length },
      { id: 'playlist', icon: '🎧', title: 'Mission Playlist', brief: 'Tracks picked for your patrol', show: s.songs.length > 0 },
      { id: 'letter', icon: '🔒', title: 'Classified Letter', brief: 'Top secret. Eyes only.', show: true },
      { id: 'cake', icon: '🎂', title: 'Rooftop Cake', brief: 'Midnight. Candles. One wish.', show: true },
    ];
    return all.filter((m) => m.show);
  });
  readonly allDone = computed(() => this.missions().every((m) => this.done().has(m.id)));

  readonly coverPhoto = computed(() => {
    const s = this.surprise();
    return s.photos[s.coverIndex ?? 0] ?? s.photos[0] ?? null;
  });

  readonly videos = computed(() => this.surprise().videos ?? []);
  readonly tape = signal(0);

  /**
   * Comic page: photos in panels (with their captions as comic caption boxes),
   * plus sound-effect panels mixed in. Without captions, the messages are used as caption panels.
   */
  /** The special first photos ("where it all began"), shown big before the comic page. */
  readonly origins = computed(() => {
    const s = this.surprise();
    const n = Math.min(s.highlights ?? 0, s.photos.length);
    return s.photos.slice(0, n).map((src, i) => ({ src, caption: s.captions?.[i] || '' }));
  });

  /** What the sidekick mascot says on each page. */
  readonly mascotLines = computed(() => {
    const n = this.name();
    const from = this.surprise().from;
    const lines: Record<Stage, string[]> = {
      alert: ['Psst… answer the phone!', `${n}, you've got a mission!`],
      rain: [],
      cover: ["That's you on the cover, hero!", 'Issue #1. Collector’s edition!'],
      hq: ['Pick a mission, boss!', `All missions = big surprise, ${n}!`, 'Reporting for duty! 🫡'],
      casefile: ['Look how tiny you were!', 'Classified cuteness detected!', 'Tap a photo to zoom in!'],
      footage: ['Haha, caught on tape!', 'Press play, agent!', 'This tape is legendary 😂'],
      playlist: ['Sing it loud, hero! 🎤', 'Volume up!'],
      letter: [from ? `${from} wrote this for you ❤️` : 'Top secret letter ❤️', 'Read it slowly…'],
      cake: ['Make a wish!', 'Blow out the candles! 🎂'],
      finale: [`Happy birthday, ${n}! 🎉`, 'Best. Hero. Ever.', 'Replay? I’ll be here!'],
    };
    return lines[this.stage()];
  });

  readonly signature = computed(() => this.surprise().signature || this.surprise().from || '');

  readonly comicPage = computed(() => {
    const full = this.surprise();
    const skip = this.origins().length;
    const s = { ...full, photos: full.photos.slice(skip), captions: full.captions?.slice(skip) };
    const hasCaptions = !!s.captions?.some(Boolean);
    const items: { kind: 'photo' | 'caption' | 'sfx'; value: string; span: string; caption?: string }[] = [];
    const spans = ['wide', '', 'tall', '', '', 'wide', '', 'tall'];
    s.photos.forEach((src, i) => {
      items.push({ kind: 'photo', value: src, span: spans[i % spans.length], caption: s.captions?.[i] || '' });
      if (!hasCaptions && i % 3 === 1 && s.messages[(i / 3) | 0]) items.push({ kind: 'caption', value: s.messages[(i / 3) | 0], span: '' });
      if (i % 4 === 3) items.push({ kind: 'sfx', value: SFX[(i / 4) % SFX.length | 0], span: '' });
    });
    return items;
  });

  /**
   * Finale: photos form the emblem's diamond rim. The "where it all began" photos sit big in
   * the centre (heart of the emblem) and land last; without them, a bolt of photos fills the centre.
   */
  readonly finaleTiles = computed(() => {
    const origins = this.origins();
    const rest = this.photos().slice(origins.length);
    const pool = rest.length ? rest : this.photos();
    const rim = emblemLayout(20, origins.length ? 0 : 7).map((p, i) => ({
      ...p,
      z: Math.round((Math.random() - 0.5) * 50),
      rot: Math.round((Math.random() - 0.5) * 14),
      src: pool[i % pool.length],
      delay: i * 65,
      origin: false,
    }));
    const n = origins.length;
    const centre = origins.map((o, k) => ({
      x: n === 1 ? 0 : (k - (n - 1) / 2) * 0.42,
      y: (k % 2 ? 0.06 : -0.04),
      s: 2.1,
      z: 60,
      rot: k % 2 ? 5 : -5,
      src: o.src,
      delay: rim.length * 65 + 300 + k * 250,
      origin: true,
    }));
    return [...rim, ...centre];
  });

  readonly skyline = Array.from({ length: 16 }, (_, i) => ({
    w: 5 + Math.random() * 6,
    h: 22 + Math.random() * 50 + (i % 5 === 2 ? 18 : 0),
    antenna: Math.random() > 0.7,
  }));

  readonly confetti = Array.from({ length: 56 }, (_, i) => ({
    x: Math.round((Math.random() - 0.5) * 600),
    y: Math.round(-140 - Math.random() * 360),
    r: Math.round(Math.random() * 720 - 360),
    c: [HERO_COLORS.red, HERO_COLORS.blue, HERO_COLORS.yellow, HERO_COLORS.cream][i % 4],
    d: Math.round(Math.random() * 250),
  }));

  constructor() {
    inject(DestroyRef).onDestroy(() => this.rain?.destroy());
  }

  /* ---------- 1. phone alert ---------- */
  answer() {
    if (this.phoneOpen()) return;
    this.started.emit();
    this.phoneOpen.set(true);
    this.timers.after(1700, () => this.runRain());
  }

  /* ---------- 2. rain countdown → emblem ---------- */
  private async runRain() {
    this.stage.set('rain');
    // Make sure the comic font is ready before particles sample it.
    await Promise.race([document.fonts?.load('100px Bangers').catch(() => null), this.timers.wait(1200)]);
    // Wait until Angular has rendered the canvas for this stage.
    let canvas: HTMLCanvasElement | null = null;
    for (let i = 0; i < 40 && !canvas; i++) {
      canvas = this.host.nativeElement.querySelector<HTMLCanvasElement>('canvas.rain');
      if (!canvas) await this.timers.wait(50);
    }
    if (!canvas) return this.stage.set('cover');
    this.rain = new RainText(canvas, HERO_RAIN);
    this.rain.start();
    await this.timers.wait(900);
    for (const w of ['3', '2', '1', 'HAPPY', 'BIRTHDAY', this.name().toUpperCase()]) {
      this.rain.setText(w);
      await this.timers.wait(1400);
    }
    const letter = initialOf(this.name());
    this.rain.setShape((c, w, h) => drawEmblem(c, w / 2, h / 2, Math.min(w, h) * 0.62, letter, 'mask'));
    await this.timers.wait(2600);
    this.stage.set('cover');
    this.timers.after(800, () => {
      this.rain?.destroy();
      this.rain = undefined;
    });
  }

  /* ---------- 3. HQ & missions ---------- */
  open(m: Mission) {
    this.stage.set(m);
    this.done.update((s) => new Set(s).add(m));
    if (m === 'letter') {
      this.folderOpen.set(false);
      this.typer.run([]);
    }
    if (m === 'cake') this.candlesOut.set(false);
    if (m === 'footage') this.tape.set(0);
    window.scrollTo({ top: 0 });
  }

  toHq() {
    this.duck.emit(false);
    this.stage.set('hq');
    window.scrollTo({ top: 0 });
  }

  playTape(i: number) {
    this.tape.set(i);
    this.duck.emit(false);
  }

  openFolder() {
    if (this.folderOpen()) return;
    this.folderOpen.set(true);
    const s = this.surprise();
    const text = s.letter || `Agent ${s.name},\n\n${s.messages.join('\n')}`;
    this.timers.after(900, () => this.typer.run([text]));
  }

  blowCandles() {
    this.candlesOut.set(true);
  }

  finale() {
    if (!this.allDone()) return;
    this.stage.set('finale');
    window.scrollTo({ top: 0 });
  }

  replay() {
    this.phoneOpen.set(false);
    this.done.set(new Set());
    this.stage.set('alert');
  }
}
