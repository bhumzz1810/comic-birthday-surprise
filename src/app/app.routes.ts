import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/play/play').then((m) => m.PlayPage), title: "Khushu's Birthday Mission 🎂" },
  { path: 'card', loadComponent: () => import('./pages/card/card').then((m) => m.CardPage), title: 'Top secret 🔒' },
  { path: '**', redirectTo: '' },
];
