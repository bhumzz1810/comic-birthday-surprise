import { Component, computed, input } from '@angular/core';

/**
 * The hero's personal emblem: a diamond badge with a lightning bolt and their initial.
 * Geometry is defined once on a 200x200 grid and reused by SVG (UI), canvas (QR card)
 * and the particle / photo layouts.
 */
export const EMBLEM = {
  outer: [
    [100, 4],
    [196, 100],
    [100, 196],
    [4, 100],
  ],
  inner: [
    [100, 24],
    [176, 100],
    [100, 176],
    [24, 100],
  ],
  bolt: [
    [124, 30],
    [70, 108],
    [98, 108],
    [76, 172],
    [134, 88],
    [104, 88],
    [128, 30],
  ],
} as const;

export const HERO_COLORS = {
  red: '#e2232e',
  redDark: '#a5121b',
  navy: '#0f1c4d',
  blue: '#2f5bff',
  yellow: '#ffd23f',
  cream: '#fff4dc',
  ink: '#0a0a12',
};

const pts = (p: readonly (readonly number[])[]) => p.map((q) => q.join(',')).join(' ');

export function initialOf(name: string) {
  return (name.trim()[0] || '★').toUpperCase();
}

@Component({
  selector: 'app-emblem',
  template: `
    <svg viewBox="-6 -6 212 212" role="img" [attr.aria-label]="'Emblem ' + letter()">
      <polygon [attr.points]="outer" [attr.fill]="c.red" [attr.stroke]="c.ink" stroke-width="8" stroke-linejoin="round" />
      <polygon [attr.points]="inner" [attr.fill]="c.navy" [attr.stroke]="c.cream" stroke-width="4" stroke-linejoin="round" />
      <polygon [attr.points]="bolt" [attr.fill]="c.yellow" [attr.stroke]="c.ink" stroke-width="4" stroke-linejoin="round" />
      <text x="100" y="128" text-anchor="middle" font-family="Bangers, Impact, sans-serif" font-size="84"
        [attr.fill]="c.cream" [attr.stroke]="c.ink" stroke-width="5" paint-order="stroke">{{ letter() }}</text>
    </svg>
  `,
  styles: `:host { display: inline-block; } svg { width: 100%; height: 100%; overflow: visible; display: block; }`,
})
export class Emblem {
  readonly name = input('');
  readonly letter = computed(() => initialOf(this.name()));
  readonly c = HERO_COLORS;
  readonly outer = pts(EMBLEM.outer);
  readonly inner = pts(EMBLEM.inner);
  readonly bolt = pts(EMBLEM.bolt);
}

function poly(ctx: CanvasRenderingContext2D, p: readonly (readonly number[])[], ox: number, oy: number, s: number) {
  ctx.beginPath();
  p.forEach(([x, y], i) => (i ? ctx.lineTo(ox + x * s, oy + y * s) : ctx.moveTo(ox + x * s, oy + y * s)));
  ctx.closePath();
}

/**
 * Draw the emblem on a canvas. `size` is the full width; (cx, cy) the centre.
 * mode 'mask' paints a single-colour silhouette (used for particle sampling).
 */
export function drawEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  letter: string,
  mode: 'color' | 'mask' = 'color',
) {
  const s = size / 200;
  const ox = cx - 100 * s;
  const oy = cy - 100 * s;
  const c = HERO_COLORS;
  ctx.save();
  ctx.lineJoin = 'round';
  if (mode === 'mask') {
    // Outline diamond + bolt + letter, so the particles read as the emblem.
    ctx.lineWidth = 12 * s;
    poly(ctx, EMBLEM.outer, ox, oy, s);
    ctx.stroke();
    poly(ctx, EMBLEM.bolt, ox, oy, s);
    ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.font = `${130 * s}px Bangers, Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineWidth = 16 * s;
    ctx.strokeText(letter, cx, oy + 146 * s);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillText(letter, cx, oy + 146 * s);
    ctx.restore();
    return;
  }
  poly(ctx, EMBLEM.outer, ox, oy, s);
  ctx.fillStyle = c.red;
  ctx.fill();
  ctx.lineWidth = 8 * s;
  ctx.strokeStyle = c.ink;
  ctx.stroke();
  poly(ctx, EMBLEM.inner, ox, oy, s);
  ctx.fillStyle = c.navy;
  ctx.fill();
  ctx.lineWidth = 4 * s;
  ctx.strokeStyle = c.cream;
  ctx.stroke();
  poly(ctx, EMBLEM.bolt, ox, oy, s);
  ctx.fillStyle = c.yellow;
  ctx.fill();
  ctx.strokeStyle = c.ink;
  ctx.stroke();
  ctx.font = `${84 * s}px Bangers, Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = 5 * s;
  ctx.strokeStyle = c.ink;
  ctx.strokeText(letter, cx, oy + 128 * s);
  ctx.fillStyle = c.cream;
  ctx.fillText(letter, cx, oy + 128 * s);
  ctx.restore();
}

/** Points (normalised to [-1, 1]) for laying photos out in the emblem's shape: diamond rim + bolt. */
export function emblemLayout(rim = 20, bolt = 7): { x: number; y: number; s: number }[] {
  const out: { x: number; y: number; s: number }[] = [];
  const walk = (path: readonly (readonly number[])[], n: number, closed: boolean, scale: number) => {
    const p = closed ? [...path, path[0]] : path;
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = lens[lens.length - 1];
    for (let k = 0; k < n; k++) {
      const d = closed ? (k / n) * total : (k / (n - 1)) * total;
      let i = 1;
      while (i < lens.length - 1 && lens[i] < d) i++;
      const t = (d - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
      const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t;
      const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t;
      out.push({ x: (x - 100) / 100, y: (y - 100) / 100, s: scale });
    }
  };
  walk(EMBLEM.outer, rim, true, 1);
  // Bolt centre line: top tip → elbow → bottom tip.
  if (bolt > 1) walk(
    [
      [126, 34],
      [86, 98],
      [118, 98],
      [80, 166],
    ],
    bolt,
    false,
    0.9,
  );
  return out;
}
