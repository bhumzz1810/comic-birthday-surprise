import { Component, HostListener, input, output } from '@angular/core';

@Component({
  selector: 'app-lightbox',
  template: `
    <div class="backdrop" (click)="close.emit()">
      <img [src]="src()" [alt]="alt()" (click)="$event.stopPropagation()" [class]="variant()" />
      <button class="x" aria-label="Close" (click)="close.emit()">✕</button>
    </div>
  `,
  styles: `
    .backdrop {
      position: fixed; inset: 0; z-index: 2000; display: grid; place-items: center;
      background: rgba(5, 3, 12, 0.82); backdrop-filter: blur(6px); animation: fade 0.25s ease;
    }
    img { max-width: 90vw; max-height: 82dvh; border-radius: 14px; animation: pop 0.35s cubic-bezier(.2,1.4,.4,1); box-shadow: 0 20px 60px #000a; }
    img.comic { border-radius: 0; border: 6px solid #fff; outline: 4px solid #111; transform: rotate(-1.5deg); }
    .x { position: absolute; top: 16px; right: 16px; width: 42px; height: 42px; border-radius: 50%; border: 0; background: #fff2; color: #fff; font-size: 1.1rem; }
    @keyframes fade { from { opacity: 0; } }
    @keyframes pop { from { transform: scale(0.6); opacity: 0; } }
  `,
})
export class Lightbox {
  readonly src = input.required<string>();
  readonly alt = input('Photo');
  readonly variant = input<'soft' | 'comic'>('soft');
  readonly close = output<void>();

  @HostListener('document:keydown.escape')
  onEsc() {
    this.close.emit();
  }
}
