# 🎂 Khushu's Birthday Mission

An animated, comic-book birthday surprise built with **Angular** for my little brother Khushu, a.k.a. the hero **K-Strike**. He scans a "Top Secret" QR card with his phone, and a mission begins.

## ✨ The experience

1. **📱 Incoming alert:** a flip phone buzzes on a rooftop at night: "Incoming alert for Khushu!"
2. **🌧️ Code rain:** red and blue digital rain counts down **3 · 2 · 1**, then particles spell **HAPPY · BIRTHDAY · KHUSHU** and form his emblem.
3. **📰 Comic cover:** "K-STRIKE, Issue #1, Birthday special", with his photo printed in a halftone comic style.
4. **🏢 Hero HQ:** a mission board with a progress bar:
   - **📁 Case File:** his life as a comic page, opening with *Chapter 0 · Where it all began*, with a caption on every panel.
   - **📼 Classified Footage:** home videos on an old-TV-style player with a REC light, scanlines and tape labels.
   - **🔒 Classified Letter:** a folder stamped CLASSIFIED opens, and a letter in Marathi types itself out, then gets an APPROVED stamp.
   - **🎂 Rooftop Cake:** blow out the candles for WHOOSH! and confetti.
5. **⚡ Final mission:** every photo flies into the shape of his emblem in 3D, with the two "where it all began" photos at its centre.

**🟡 Boltu, the sidekick:** an original mascot that jets across the screen, peeks in from the sides, parachutes down and pops up on every page, with a line for each page.

**🔐 Scan card:** `/#/card` draws a printable QR card. The QR code uses error-correction level H, so the emblem in the middle doesn't stop it scanning.

## 🛠️ Built with

- **Angular 22**: standalone components, signals, `@defer`, lazy routes, zoneless change detection
- **Canvas 2D**: particle text, digital rain and the emblem made of particles (`shared/engines.ts`)
- **CSS**: 3D transforms, clip-path transitions, keyframe animation, halftone patterns
- **SVG**: hand-built emblem, mascot, cake and phone
- **qrcode**: drawing a custom QR code on canvas (`shared/scan-card.ts`)
- No backend: it's a static site that runs on GitHub Pages

## 🚀 Run it

Requires **Node.js 22.22+ or 24+**.

```bash
npm install
npm start          # http://localhost:4200
```

- Mission: `http://localhost:4200/`
- Scan card: `http://localhost:4200/#/card`

## 🌐 Deploy (GitHub Pages)

1. Push this repo to GitHub.
2. Open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Each push to `main` builds and publishes the site to `https://<your-username>.github.io/<repo-name>/`.
4. Set that address as `PUBLIC_URL` in `src/app/surprise.ts`, push again, then open `/#/card` and print or download the card.

## ✏️ Make it your own

Everything about the surprise is in **`src/app/surprise.ts`**: name, codename, messages, letter, songs, photo captions, cover photo, videos and music. Media files go in `public/media/`.

| What | Where |
|---|---|
| Story content | `src/app/surprise.ts` |
| Emblem shape | `src/app/shared/emblem.ts` |
| Mascot (look, moves, timing) | `src/app/shared/mascot.ts` |
| Mascot lines per page | `mascotLines` in `src/app/themes/hero/hero.ts` |
| Countdown words | `runRain()` in `src/app/themes/hero/hero.ts` |
| Colours | CSS variables at the top of `src/app/themes/hero/hero.scss` |

```
src/app/
  surprise.ts          ← the content
  pages/play/          the mission (+ background music)
  pages/card/          the printable QR scan card
  themes/hero/         all the scenes: alert, rain, cover, HQ, missions, finale
  shared/              emblem, canvas engines, mascot, QR card, lightbox, timers
public/media/          photos and videos
```

Made with ❤️ by Bhumu Dada.
