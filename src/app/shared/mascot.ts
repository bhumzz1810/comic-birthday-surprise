import { Component, DestroyRef, effect, inject, input, signal } from '@angular/core';

type Move = 'fly' | 'peek-left' | 'peek-right' | 'drop' | 'pop';

const MOVES: Move[] = ['fly', 'peek-right', 'drop', 'pop', 'peek-left'];
const DURATION: Record<Move, number> = { fly: 4200, 'peek-left': 3600, 'peek-right': 3600, drop: 5200, pop: 3400 };

/**
 * "Boltu": an original tiny sidekick mascot (a round yellow hero with a red cape and the
 * birthday hero's emblem on his belly). Every few seconds he appears from a screen edge in one of
 * five moves and says a line that fits the current page. Tap him and he giggles.
 */
@Component({
  selector: 'app-mascot',
  template: `
    @if (move(); as m) {
      <div class="stage" [class]="'stage ' + m" [style.--top.%]="top()" aria-live="polite">
        <button class="buddy" [class.spin]="giggle()" (click)="tap()" aria-label="Boltu, the birthday sidekick">
          @if (m === 'drop') {
            <svg class="chute" viewBox="0 0 140 90" aria-hidden="true">
              <path d="M8 46 Q70 -18 132 46 Z" fill="#e2232e" stroke="#0a0a12" stroke-width="4" stroke-linejoin="round" />
              <path d="M36 46 Q50 6 70 2 Q90 6 104 46 Z" fill="#fff4dc" stroke="#0a0a12" stroke-width="3" />
              <path d="M70 2 V46" stroke="#0a0a12" stroke-width="3" />
              <path d="M10 46 L58 88 M130 46 L82 88 M70 46 V86" stroke="#0a0a12" stroke-width="2" fill="none" />
            </svg>
          }
          <svg class="body" viewBox="0 0 120 130" aria-hidden="true">
            <!-- jet flames (fly) -->
            <g class="flames">
              <path d="M34 108 q-6 16 0 22 q6 -6 0 -22z" fill="#ff9f1c" stroke="#0a0a12" stroke-width="2" />
              <path d="M86 108 q-6 16 0 22 q6 -6 0 -22z" fill="#ff9f1c" stroke="#0a0a12" stroke-width="2" />
            </g>
            <!-- cape -->
            <path class="cape" d="M28 52 Q14 96 22 112 L98 112 Q106 96 92 52 Z" fill="#e2232e" stroke="#0a0a12" stroke-width="4" stroke-linejoin="round" />
            <!-- feet -->
            <ellipse cx="46" cy="110" rx="11" ry="7" fill="#0f1c4d" stroke="#0a0a12" stroke-width="3" />
            <ellipse cx="74" cy="110" rx="11" ry="7" fill="#0f1c4d" stroke="#0a0a12" stroke-width="3" />
            <!-- body -->
            <ellipse cx="60" cy="66" rx="38" ry="42" fill="#ffd23f" stroke="#0a0a12" stroke-width="4" />
            <!-- headband with knot tails -->
            <path d="M24 46 Q60 30 96 46 L95 55 Q60 40 25 55 Z" fill="#0f1c4d" stroke="#0a0a12" stroke-width="3" stroke-linejoin="round" />
            <path class="tails" d="M95 48 l16 -8 l-4 10 l8 4 l-18 2 z" fill="#0f1c4d" stroke="#0a0a12" stroke-width="2.5" stroke-linejoin="round" />
            <!-- eyes -->
            <g class="eyes">
              <ellipse cx="46" cy="64" rx="7.5" ry="9.5" fill="#0a0a12" />
              <ellipse cx="74" cy="64" rx="7.5" ry="9.5" fill="#0a0a12" />
              <circle cx="48.5" cy="60" r="3" fill="#fff" />
              <circle cx="76.5" cy="60" r="3" fill="#fff" />
            </g>
            <ellipse cx="35" cy="77" rx="6" ry="3.5" fill="#ff8fa3" opacity="0.8" />
            <ellipse cx="85" cy="77" rx="6" ry="3.5" fill="#ff8fa3" opacity="0.8" />
            <path d="M53 78 Q60 85 67 78" fill="none" stroke="#0a0a12" stroke-width="3" stroke-linecap="round" />
            <!-- belly emblem -->
            <polygon points="60,86 72,98 60,110 48,98" fill="#e2232e" stroke="#0a0a12" stroke-width="2.5" stroke-linejoin="round" />
            <polygon points="62,89 55,99 60,99 57,107 65,96 60,96" fill="#ffd23f" />
            <!-- arms: left rests, right waves -->
            <ellipse cx="22" cy="80" rx="7" ry="10" fill="#ffd23f" stroke="#0a0a12" stroke-width="3" transform="rotate(20 22 80)" />
            <g class="wave"><ellipse cx="100" cy="60" rx="7" ry="11" fill="#ffd23f" stroke="#0a0a12" stroke-width="3" transform="rotate(-30 100 60)" /></g>
          </svg>
        </button>
        @if (line()) {
          <span class="bubble">{{ line() }}</span>
        }
      </div>
    }
  `,
  styles: `
    :host { position: fixed; inset: 0; z-index: 900; pointer-events: none; overflow: hidden; }
    .stage { position: absolute; width: 96px; }
    .buddy { pointer-events: auto; display: block; width: 100%; padding: 0; border: 0; background: none; cursor: pointer; }
    .buddy.spin .body { animation: spin 0.6s ease; }
    svg { display: block; width: 100%; overflow: visible; filter: drop-shadow(3px 3px 0 #0a0a12); }
    .chute { width: 150%; margin: 0 -25% -10px; }
    .flames { display: none; }
    .cape { transform-origin: 60px 52px; animation: flap 0.5s ease-in-out infinite alternate; }
    .tails { transform-origin: 95px 50px; animation: flap 0.35s ease-in-out infinite alternate; }
    .wave { transform-origin: 92px 70px; animation: wave 0.5s ease-in-out infinite alternate; }
    .eyes { animation: blink 3.2s infinite; transform-origin: 60px 64px; }
    .bubble {
      position: absolute; bottom: calc(100% + 6px); left: 50%; translate: -50% 0; width: max-content; max-width: 190px;
      padding: 0.35rem 0.7rem; border: 3px solid #0a0a12; border-radius: 16px; background: #fff; color: #0a0a12;
      font: 700 0.88rem/1.2 'Comic Neue', 'Comic Sans MS', sans-serif; text-align: center; box-shadow: 3px 3px 0 #0a0a12;
      animation: pop-in 0.35s cubic-bezier(0.2, 1.6, 0.4, 1) 0.5s both;
    }

    /* 1. fly across with jet flames */
    .fly { top: var(--top); left: 0; animation: fly 4.2s ease-in-out both; }
    .fly .flames { display: block; animation: flicker 0.12s infinite alternate; }
    .fly .body { rotate: 12deg; }
    .fly .bubble { animation-delay: 1.2s; }

    /* 2. peek from the right / left edge and wave */
    .peek-right { top: var(--top); right: 0; animation: peek-r 3.6s ease both; }
    .peek-right .buddy { rotate: -18deg; }
    .peek-right .bubble { left: auto; right: 70%; translate: 0 0; }
    .peek-left { top: var(--top); left: 0; animation: peek-l 3.6s ease both; }
    .peek-left .buddy { rotate: 18deg; }
    .peek-left .bubble { left: 70%; translate: 0 0; }

    /* 3. parachute down from the top */
    .drop { left: calc(var(--top) * 0.9); top: 0; animation: drop 5.2s ease-in-out both; }
    .drop .buddy { animation: sway 1.4s ease-in-out infinite alternate; transform-origin: 50% 0; }

    /* 4. pop up from the bottom */
    .pop { left: calc(var(--top) * 1.1); bottom: 0; animation: pop 3.4s cubic-bezier(0.3, 1.4, 0.5, 1) both; }

    @keyframes fly { from { transform: translateX(-130px) translateY(0); } 50% { transform: translateX(calc(50vw - 48px)) translateY(-18px); } to { transform: translateX(calc(100vw + 40px)) translateY(10px); } }
    @keyframes peek-r { 0%, 100% { transform: translateX(110%); } 18%, 82% { transform: translateX(28%); } }
    @keyframes peek-l { 0%, 100% { transform: translateX(-110%); } 18%, 82% { transform: translateX(-28%); } }
    @keyframes drop { from { transform: translateY(-220px); } 45%, 70% { transform: translateY(30vh); } to { transform: translateY(-260px); } }
    @keyframes pop { 0%, 100% { transform: translateY(120%); } 15%, 80% { transform: translateY(-14px); } }
    @keyframes sway { from { rotate: -8deg; } to { rotate: 8deg; } }
    @keyframes flap { from { transform: skewX(-4deg); } to { transform: skewX(5deg) scaleY(1.04); } }
    @keyframes wave { from { transform: rotate(-12deg); } to { transform: rotate(22deg); } }
    @keyframes blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(0.1); } }
    @keyframes flicker { to { opacity: 0.6; transform: scaleY(1.2); } }
    @keyframes spin { to { transform: rotate(360deg) scale(1.1); } }
    @keyframes pop-in { from { opacity: 0; scale: 0.4; } }
  `,
})
export class Mascot {
  /** Lines Boltu says on the current page (one is picked at random). */
  readonly lines = input<string[]>([]);
  /** Turn appearances off (e.g. during the code-rain countdown). */
  readonly enabled = input(true);

  readonly move = signal<Move | null>(null);
  readonly line = signal('');
  readonly top = signal(30);
  readonly giggle = signal(false);

  private timer?: ReturnType<typeof setTimeout>;
  private turn = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    // Restart the schedule whenever the page (lines) changes: first visit soon, then every 9–15 s.
    effect(() => {
      this.lines();
      const on = this.enabled();
      clearTimeout(this.timer);
      this.move.set(null);
      if (on) this.schedule(2200);
    });
  }

  private schedule(ms: number) {
    this.timer = setTimeout(() => this.appear(), ms);
  }

  private appear() {
    const m = MOVES[this.turn++ % MOVES.length];
    const lines = this.lines();
    this.top.set(m === 'fly' ? 36 + Math.random() * 26 : m.startsWith('peek') ? 30 + Math.random() * 35 : 10 + Math.random() * 60);
    this.line.set(lines.length ? lines[Math.floor(Math.random() * lines.length)] : '');
    this.move.set(m);
    this.timer = setTimeout(() => {
      this.move.set(null);
      this.giggle.set(false);
      this.schedule(9000 + Math.random() * 6000);
    }, DURATION[m]);
  }

  tap() {
    this.giggle.set(true);
    this.line.set('Hehe! That tickles! 🎉');
    setTimeout(() => this.giggle.set(false), 650);
  }
}
