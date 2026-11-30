import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { SURPRISE } from '../../surprise';
import { HeroTheme } from '../../themes/hero/hero';

@Component({
  selector: 'app-play',
  imports: [HeroTheme],
  template: `
    <app-hero-theme [surprise]="surprise" (started)="startMusic()" (duck)="duckMusic($event)" />
    @if (surprise.music) {
      <audio #audio [src]="surprise.music" loop preload="auto"></audio>
      @if (playing() !== null) {
        <button class="mute" (click)="toggleMusic()" [attr.aria-label]="playing() ? 'Pause music' : 'Play music'">
          {{ playing() ? '♫' : '🔇' }}
        </button>
      }
    }
  `,
  styles: `
    :host { display: block; min-height: 100dvh; }
    .mute {
      position: fixed; right: 14px; bottom: 14px; z-index: 1000; width: 44px; height: 44px; border-radius: 50%;
      border: 1px solid #ffffff40; background: #00000066; color: #fff; font-size: 1.1rem; backdrop-filter: blur(6px);
    }
  `,
})
export class PlayPage {
  readonly surprise = SURPRISE;
  readonly playing = signal<boolean | null>(null);
  private audio = viewChild<ElementRef<HTMLAudioElement>>('audio');
  private ducked = false;

  startMusic() {
    const el = this.audio()?.nativeElement;
    if (!el) return;
    el.volume = 0.5;   // 0 = silent, 1 = full volume
    el.play().then(
      () => this.playing.set(true),
      () => this.playing.set(false),
    );
  }

  /** Pause background music while a video plays, resume afterwards. */
  duckMusic(on: boolean) {
    const el = this.audio()?.nativeElement;
    if (!el) return;
    if (on && !el.paused) {
      el.pause();
      this.ducked = true;
    } else if (!on && this.ducked) {
      this.ducked = false;
      el.play().catch(() => {});
    }
  }

  toggleMusic() {
    const el = this.audio()?.nativeElement;
    if (!el) return;
    if (el.paused) this.startMusic();
    else {
      el.pause();
      this.playing.set(false);
    }
  }
}
