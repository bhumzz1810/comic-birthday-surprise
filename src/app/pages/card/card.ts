import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PUBLIC_URL, SURPRISE } from '../../surprise';
import { ScanCard } from '../../shared/scan-card';

/** Printable "Top Secret" QR card: show it on a laptop or print it, and he scans it with his phone. */
@Component({
  selector: 'app-card-page',
  imports: [ScanCard, RouterLink],
  template: `
    <main>
      <app-scan-card [url]="link" [name]="s.name" [codename]="s.heroName || ''" fileId="K-01" />
      <p class="tip">Scan with a phone camera, or <a routerLink="/">open the mission here</a>.</p>
    </main>
  `,
  styles: `
    main { min-height: 100dvh; display: grid; place-content: center; justify-items: center; gap: 1rem; padding: 1.5rem;
      background: radial-gradient(circle at 50% 30%, #1c2a73, #070b22 70%); }
    app-scan-card { width: min(92vw, 420px); }
    .tip { margin: 0; color: #c9cdf0; text-align: center; }
    a { color: #ffd23f; }
  `,
})
export class CardPage {
  readonly s = SURPRISE;
  /** The QR opens the mission's start page. */
  readonly link = PUBLIC_URL || location.href.split('#')[0];
}
