import { Component, ElementRef, effect, input, signal, viewChild } from '@angular/core';
import QRCode from 'qrcode';
import { HERO_COLORS, drawEmblem, initialOf } from './emblem';

const W = 900;
const H = 1260;

/**
 * A printable "Top Secret" card with a QR code that opens the surprise.
 * The QR uses error-correction level H so the emblem in the middle doesn't stop it scanning.
 */
@Component({
  selector: 'app-scan-card',
  template: `
    <canvas #c role="img" [attr.aria-label]="'QR code card for ' + name()"></canvas>
    @if (showActions()) {
      <div class="actions">
        <button (click)="download()">⬇ Download PNG</button>
        <button (click)="print()">🖨 Print</button>
      </div>
    }
  `,
  styles: `
    :host { display: grid; gap: 0.8rem; justify-items: center; }
    canvas { width: 100%; max-width: 420px; height: auto; border-radius: 14px; box-shadow: 0 20px 50px #0008; }
    .actions { display: flex; gap: 0.6rem; flex-wrap: wrap; justify-content: center; }
    button {
      padding: 0.6rem 1rem; border: 3px solid #0a0a12; background: #ffd23f; color: #0a0a12;
      font: 1.05rem 'Bangers', Impact, sans-serif; letter-spacing: 0.05em; box-shadow: 3px 3px 0 #0a0a12; cursor: pointer;
    }
  `,
})
export class ScanCard {
  readonly url = input.required<string>();
  readonly name = input.required<string>();
  readonly codename = input('');
  readonly fileId = input('');
  readonly showActions = input(true);

  readonly W = W;
  readonly H = H;
  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('c');
  private fontsReady = signal(false);

  constructor() {
    Promise.all([
      document.fonts?.load('80px Bangers'),
      document.fonts?.load('700 30px "Comic Neue"'),
    ])
      .catch(() => null)
      .finally(() => this.fontsReady.set(true));
    effect(() => {
      this.fontsReady();
      this.draw(this.url(), this.name(), this.codename(), this.fileId());
    });
  }

  private draw(url: string, name: string, codename: string, fileId: string) {
    const el = this.canvas().nativeElement;
    // Size the canvas here (not via a template binding): resizing a canvas clears it,
    // so a late binding could wipe the drawing.
    if (el.width !== W) el.width = W;
    if (el.height !== H) el.height = H;
    const ctx = el.getContext('2d')!;
    const c = HERO_COLORS;
    const bangers = (px: number) => `${px}px Bangers, Impact, sans-serif`;
    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // Background: navy + rays + halftone.
    ctx.fillStyle = c.navy;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, 640);
    ctx.fillStyle = '#ffffff0d';
    for (let a = 0; a < 360; a += 14) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 1400, (a * Math.PI) / 180, ((a + 7) * Math.PI) / 180);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#ffffff12';
    for (let y = 6; y < H; y += 16) for (let x = (y / 16) % 2 ? 6 : 14; x < W; x += 16) ctx.fillRect(x, y, 3, 3);

    // Frame
    ctx.lineWidth = 14;
    ctx.strokeStyle = c.ink;
    ctx.strokeRect(7, 7, W - 14, H - 14);

    // "TOP SECRET" stamp
    ctx.save();
    ctx.translate(W / 2, 100);
    ctx.rotate(-0.04);
    ctx.fillStyle = c.red;
    ctx.fillRect(-250, -48, 500, 96);
    ctx.lineWidth = 8;
    ctx.strokeStyle = c.ink;
    ctx.strokeRect(-250, -48, 500, 96);
    ctx.fillStyle = c.cream;
    ctx.font = bangers(72);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TOP SECRET', 0, 6);
    ctx.restore();

    // Title
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    let size = 96;
    const title = `AGENT ${name.toUpperCase()}`;
    ctx.font = bangers(size);
    while (ctx.measureText(title).width > W - 120 && size > 40) ctx.font = bangers((size -= 4));
    ctx.lineWidth = 12;
    ctx.strokeStyle = c.ink;
    ctx.strokeText(title, W / 2, 250);
    ctx.fillStyle = c.yellow;
    ctx.fillText(title, W / 2, 250);
    ctx.font = '700 32px "Comic Neue", "Comic Sans MS", sans-serif';
    ctx.fillStyle = c.cream;
    ctx.fillText('Your birthday mission is waiting…', W / 2, 300);

    // QR panel
    const P = 620;
    const px = (W - P) / 2;
    const py = 340;
    ctx.fillStyle = c.ink;
    ctx.fillRect(px + 14, py + 14, P, P);
    ctx.fillStyle = '#fff';
    ctx.fillRect(px, py, P, P);
    ctx.lineWidth = 8;
    ctx.strokeRect(px, py, P, P);
    this.drawQr(ctx, url, px, py, P);

    // Scan badge
    ctx.save();
    ctx.translate(W / 2, 1060);
    ctx.rotate(0.03);
    ctx.fillStyle = c.yellow;
    ctx.beginPath();
    const spikes = 18;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 ? 300 : 350;
      const a = (i / (spikes * 2)) * Math.PI * 2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.26);
    }
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = c.ink;
    ctx.stroke();
    ctx.fillStyle = c.red;
    ctx.font = bangers(54);
    ctx.textBaseline = 'middle';
    ctx.fillText('SCAN TO ACTIVATE', 0, 4);
    ctx.restore();

    // Footer
    ctx.font = bangers(36);
    ctx.fillStyle = c.cream;
    ctx.textBaseline = 'alphabetic';
    const footer = [codename && `CODENAME: ${codename.toUpperCase()}`, fileId && `FILE #${fileId.toUpperCase()}`].filter(Boolean).join('  ·  ');
    ctx.fillText(footer, W / 2, 1200);

    // Corner sound effects
    const sfx = (t: string, x: number, y: number, r: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(r);
      ctx.font = bangers(64);
      ctx.lineWidth = 10;
      ctx.strokeStyle = c.ink;
      ctx.strokeText(t, 0, 0);
      ctx.fillStyle = c.red;
      ctx.fillText(t, 0, 0);
      ctx.restore();
    };
    sfx('ZAP!', 96, 960, -0.3);
    sfx('POW!', W - 96, 420, 0.25);
    ctx.restore();
  }

  private drawQr(ctx: CanvasRenderingContext2D, url: string, x: number, y: number, size: number) {
    const qr = QRCode.create(url || ' ', { errorCorrectionLevel: 'H' });
    const n = qr.modules.size;
    // 4-module quiet zone on every side, inside the white panel — scanners need it.
    const cell = size / (n + 8);
    x += cell * 4;
    y += cell * 4;
    const c = HERO_COLORS;
    const isFinder = (r: number, col: number) =>
      (r < 7 && col < 7) || (r < 7 && col >= n - 7) || (r >= n - 7 && col < 7);

    // Leave a clear patch in the middle for the emblem (~ 7% of the area; level H tolerates ~30%).
    const hole = Math.ceil(n * 0.27) | 1;
    const h0 = (n - hole) / 2;
    const inHole = (r: number, col: number) => r >= h0 && r < h0 + hole && col >= h0 && col < h0 + hole;

    ctx.fillStyle = c.navy;
    for (let r = 0; r < n; r++) {
      for (let col = 0; col < n; col++) {
        if (!qr.modules.get(r, col) || isFinder(r, col) || inHole(r, col)) continue;
        ctx.beginPath();
        ctx.roundRect(x + col * cell + cell * 0.06, y + r * cell + cell * 0.06, cell * 0.88, cell * 0.88, cell * 0.32);
        ctx.fill();
      }
    }

    const finder = (r: number, col: number) => {
      const fx = x + col * cell;
      const fy = y + r * cell;
      const round = (rx: number, ry: number, w: number, rad: number, fill: string) => {
        ctx.beginPath();
        ctx.roundRect(rx, ry, w, w, rad);
        ctx.fillStyle = fill;
        ctx.fill();
      };
      round(fx, fy, cell * 7, cell * 1.8, c.navy);
      round(fx + cell, fy + cell, cell * 5, cell * 1.2, '#fff');
      round(fx + cell * 2, fy + cell * 2, cell * 3, cell * 0.8, c.redDark);
    };
    finder(0, 0);
    finder(0, n - 7);
    finder(n - 7, 0);

    const cx = x + (n * cell) / 2;
    const cy = y + (n * cell) / 2;
    drawEmblem(ctx, cx, cy, hole * cell * 0.98, initialOf(this.name()));
  }

  download() {
    this.canvas().nativeElement.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${this.name() || 'birthday'}-mission-card.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, 'image/png');
  }

  print() {
    const data = this.canvas().nativeElement.toDataURL('image/png');
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(
      `<title>Mission card</title><style>body{margin:0;display:grid;place-items:center;min-height:100vh}img{width:12cm}</style><img src="${data}" onload="print()">`,
    );
    w.document.close();
  }
}
