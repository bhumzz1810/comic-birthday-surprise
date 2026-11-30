import { DestroyRef, inject, signal } from '@angular/core';

/** setTimeout helpers that are cleared automatically when the component is destroyed. */
export function useTimers() {
  const ids = new Set<ReturnType<typeof setTimeout>>();
  inject(DestroyRef).onDestroy(() => ids.forEach(clearTimeout));
  const after = (ms: number, fn: () => void) => {
    const id = setTimeout(() => {
      ids.delete(id);
      fn();
    }, ms);
    ids.add(id);
  };
  const wait = (ms: number) => new Promise<void>((r) => after(ms, r));
  return { after, wait };
}

/**
 * A typewriter that types each line, holds it, deletes it and moves to the next (looping).
 * Returns a signal with the currently visible text.
 */
export function useTypewriter(opts: { loop?: boolean; hold?: number; speed?: number } = {}) {
  const { after } = useTimers();
  const text = signal('');
  const done = signal(false);
  let token = 0;
  let current: string[] = [];

  /** Jump to the end: show the last line in full and stop typing. */
  function finish() {
    if (done() || !current.length) return;
    token++;
    text.set(current[current.length - 1]);
    done.set(true);
  }

  function run(lines: string[]) {
    current = lines;
    const my = ++token;
    done.set(false);
    text.set('');
    if (!lines.length) return;
    let li = 0;
    let ci = 0;
    let deleting = false;
    const speed = opts.speed ?? 55;
    const tick = () => {
      if (my !== token) return;
      const line = lines[li];
      if (!deleting) {
        ci++;
        text.set(line.slice(0, ci));
        if (ci >= line.length) {
          const last = li === lines.length - 1;
          if (last && !opts.loop) return done.set(true);
          deleting = lines.length > 1 || !!opts.loop;
          if (!deleting) return done.set(true);
          return after(opts.hold ?? 2200, tick);
        }
        after(speed + Math.random() * 40, tick);
      } else {
        ci--;
        text.set(line.slice(0, ci));
        if (ci <= 0) {
          deleting = false;
          li = (li + 1) % lines.length;
          return after(350, tick);
        }
        after(22, tick);
      }
    };
    after(300, tick);
  }

  return { text, done, run, finish };
}
