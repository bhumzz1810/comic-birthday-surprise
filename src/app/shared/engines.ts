/** Canvas effects for the Starry theme. Plain TS (no Angular) so they're easy to reuse. */

interface Particle {
  x: number;
  y: number;
  tx: number;
  ty: number;
  alive: boolean;
  a: number;
}

function fitCanvas(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

export interface RainPalette {
  bg: string;
  /** Translucent fill painted every frame; lower alpha = longer trails. */
  fade: string;
  rain: string[];
  sparkle: string;
  glow: string;
  core: string;
  font: string;
}

export const PINK_RAIN: RainPalette = {
  bg: '#0b0410',
  fade: 'rgba(11, 4, 16, 0.13)',
  rain: ['#ff2d87'],
  sparkle: '#ffd1e6',
  glow: '#ff5fa8',
  core: '#ffc2dd',
  font: '700 {size}px Fredoka, system-ui, sans-serif',
};

/** Draws a white shape onto a sampling canvas of size w x h. */
export type ShapeDrawer = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

/**
 * "Digital rain" with particles that assemble into words or any custom shape.
 */
export class RainText {
  private ctx!: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private cols: number[] = [];
  private colSpeed: number[] = [];
  private colColor: string[] = [];
  private particles: Particle[] = [];
  private raf = 0;
  private readonly glyphs = '01♥ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾍ';
  private readonly fontSize = 12;
  private lastShape: ShapeDrawer | null = null;
  private onResize = () => this.resize();

  constructor(
    private canvas: HTMLCanvasElement,
    private palette: RainPalette = PINK_RAIN,
  ) {
    this.resize();
    window.addEventListener('resize', this.onResize);
  }

  private resize() {
    const r = fitCanvas(this.canvas);
    this.ctx = r.ctx;
    this.w = r.w;
    this.h = r.h;
    const n = Math.ceil(this.w / this.fontSize);
    this.cols = Array.from({ length: n }, () => Math.random() * -this.h);
    this.colSpeed = Array.from({ length: n }, () => 2 + Math.random() * 4);
    this.colColor = Array.from({ length: n }, () => this.palette.rain[(Math.random() * this.palette.rain.length) | 0]);
    this.ctx.fillStyle = this.palette.bg;
    this.ctx.fillRect(0, 0, this.w, this.h);
    if (this.lastShape) this.setShape(this.lastShape);
  }

  start() {
    const loop = () => {
      this.frame();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
  }

  /** Morph the particles into `text`. Use '♥' for a heart shape. */
  setText(text: string) {
    this.setShape(text === '♥' ? drawHeart : (c, w, h) => this.drawWord(c, w, h, text));
  }

  /** Morph the particles into whatever `draw` paints (in white) on a w x h canvas. */
  setShape(draw: ShapeDrawer) {
    this.lastShape = draw;
    const targets = this.sample(draw);
    // Shuffle targets so particles travel in interesting directions.
    for (let i = targets.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [targets[i], targets[j]] = [targets[j], targets[i]];
    }
    for (let i = 0; i < Math.max(targets.length, this.particles.length); i++) {
      const t = targets[i];
      let p = this.particles[i];
      if (!p) {
        p = { x: Math.random() * this.w, y: -10 - Math.random() * 80, tx: 0, ty: 0, alive: true, a: 0 };
        this.particles.push(p);
      }
      if (t) {
        p.tx = t[0];
        p.ty = t[1];
        p.alive = true;
      } else {
        // Extra particles drip away like rain.
        p.alive = false;
        p.tx = p.x + (Math.random() - 0.5) * 60;
        p.ty = this.h + 40;
      }
    }
  }

  private drawWord(c: CanvasRenderingContext2D, w: number, h: number, text: string) {
    let size = Math.min(h * 0.32, 220);
    const font = (s: number) => this.palette.font.replace('{size}', String(s));
    c.font = font(size);
    const maxW = w * 0.86;
    const mw = c.measureText(text).width;
    if (mw > maxW) {
      size *= maxW / mw;
      c.font = font(size);
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, w / 2, h / 2);
  }

  private sample(draw: ShapeDrawer): [number, number][] {
    const off = document.createElement('canvas');
    off.width = this.w;
    off.height = this.h;
    const c = off.getContext('2d')!;
    c.fillStyle = '#fff';
    c.strokeStyle = '#fff';
    draw(c, this.w, this.h);

    const data = c.getImageData(0, 0, this.w, this.h).data;
    const step = Math.max(4, Math.round(Math.min(this.w, this.h) / 110));
    const pts: [number, number][] = [];
    for (let y = 0; y < this.h; y += step) {
      for (let x = 0; x < this.w; x += step) {
        if (data[(y * this.w + x) * 4 + 3] > 128) pts.push([x, y]);
      }
    }
    return pts;
  }

  private frame() {
    const { ctx, w, h, palette } = this;
    ctx.fillStyle = palette.fade;
    ctx.fillRect(0, 0, w, h);

    // Rain
    ctx.font = `${this.fontSize}px monospace`;
    ctx.globalAlpha = 0.75;
    for (let i = 0; i < this.cols.length; i++) {
      const y = this.cols[i];
      const ch = this.glyphs[(Math.random() * this.glyphs.length) | 0];
      ctx.fillStyle = Math.random() > 0.96 ? palette.sparkle : this.colColor[i];
      ctx.fillText(ch, i * this.fontSize, y);
      this.cols[i] = y > h + Math.random() * 200 ? Math.random() * -80 : y + this.colSpeed[i];
    }
    ctx.globalAlpha = 1;

    // Particles
    const size = Math.max(3, Math.min(w, h) / 160);
    for (const p of this.particles) {
      p.x += (p.tx - p.x) * 0.085;
      p.y += (p.ty - p.y) * 0.085;
      p.a += ((p.alive ? 1 : 0) - p.a) * 0.08;
      if (p.a < 0.02) continue;
      ctx.globalAlpha = p.a * 0.35;
      ctx.fillStyle = palette.glow;
      ctx.fillRect(p.x - size, p.y - size, size * 3, size * 3);
      ctx.globalAlpha = p.a;
      ctx.fillStyle = palette.core;
      ctx.fillRect(p.x, p.y, size, size);
    }
    ctx.globalAlpha = 1;
  }
}

const drawHeart: ShapeDrawer = (c, w, h) => {
  const s = Math.min(w, h) * 0.022;
  c.beginPath();
  for (let t = 0; t <= Math.PI * 2; t += 0.02) {
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    c.lineTo(w / 2 + x * s, h / 2 - y * s);
  }
  c.fill();
};

/** Twinkling stars with the occasional shooting star. */
export class Starfield {
  private ctx!: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private stars: { x: number; y: number; r: number; p: number; s: number }[] = [];
  private shooting: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
  private raf = 0;
  private onResize = () => this.resize();

  constructor(private canvas: HTMLCanvasElement) {
    this.resize();
    window.addEventListener('resize', this.onResize);
  }

  private resize() {
    const r = fitCanvas(this.canvas);
    this.ctx = r.ctx;
    this.w = r.w;
    this.h = r.h;
    const n = Math.round((this.w * this.h) / 2600);
    this.stars = Array.from({ length: n }, () => ({
      x: Math.random() * this.w,
      y: Math.random() * this.h,
      r: Math.random() * 1.3 + 0.2,
      p: Math.random() * Math.PI * 2,
      s: 0.5 + Math.random() * 2,
    }));
  }

  start() {
    const loop = (t: number) => {
      this.frame(t / 1000);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
  }

  private frame(t: number) {
    const { ctx, w, h } = this;
    const g = ctx.createRadialGradient(w / 2, h * 0.6, 0, w / 2, h * 0.6, Math.max(w, h));
    g.addColorStop(0, '#1b1530');
    g.addColorStop(1, '#07060f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#fff';
    for (const s of this.stars) {
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * s.s + s.p));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (!this.shooting && Math.random() < 0.004) {
      this.shooting = { x: Math.random() * w * 0.7, y: Math.random() * h * 0.3, vx: 9, vy: 4, life: 1 };
    }
    const sh = this.shooting;
    if (sh) {
      const grad = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 10, sh.y - sh.vy * 10);
      grad.addColorStop(0, `rgba(255,255,255,${sh.life})`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sh.x, sh.y);
      ctx.lineTo(sh.x - sh.vx * 10, sh.y - sh.vy * 10);
      ctx.stroke();
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.life -= 0.015;
      if (sh.life <= 0) this.shooting = null;
    }
  }
}

/** Points on the classic heart curve, normalised to roughly [-1, 1]. */
export function heartPoints(n: number): { x: number; y: number }[] {
  // Sample densely, then pick n points evenly spaced by arc length so tiles don't bunch up.
  const dense: { x: number; y: number }[] = [];
  for (let i = 0; i <= 2000; i++) {
    const t = (i / 2000) * Math.PI * 2;
    dense.push({
      x: (16 * Math.sin(t) ** 3) / 17,
      y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17,
    });
  }
  const lens = [0];
  for (let i = 1; i < dense.length; i++) {
    lens.push(lens[i - 1] + Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y));
  }
  const total = lens[lens.length - 1];
  const out: { x: number; y: number }[] = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const target = (k / n) * total;
    while (lens[j] < target) j++;
    out.push(dense[j]);
  }
  return out;
}
