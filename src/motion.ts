export interface OdometerController {
  set(value: number, direction?: -1 | 0 | 1): void;
  destroy(): void;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Lift animation for newly entering filtered items only.
 * Never replay on already-visible items or initial page load.
 */
export function lift(el: HTMLElement): void {
  if (prefersReducedMotion()) return;
  if (el.classList.contains('rm-lift')) {
    el.classList.remove('rm-lift');
    el.getBoundingClientRect();
  }
  el.classList.add('rm-lift');
}

/**
 * Nudge numeral motion for Personal projects: pure directional lift with zero tilt.
 * Up: -4px, scale(1.035), 190ms. Down: +3px, scale(0.985), 150ms.
 */
export function nudge(el: HTMLElement, direction: 'up' | 'down' = 'up'): void {
  if (prefersReducedMotion()) return;
  const cls = direction === 'up' ? 'rm-nudge-up' : 'rm-nudge-down';
  el.classList.remove('rm-nudge-up', 'rm-nudge-down');
  el.getBoundingClientRect();
  el.classList.add(cls);
}

interface SlotState {
  el: HTMLSpanElement;
  cells: Map<number, HTMLSpanElement>;
  coord: number;
  pos: number;
  glyph: string | null;
}

/**
 * Mechanical digit-column odometer for Professional projects.
 * Only changing digits roll vertically inside clipped tabular-nums slots.
 */
export function createOdometer(container: HTMLElement, slots = 4): OdometerController {
  const tau = 38;
  container.classList.add('rm-odometer');
  container.textContent = '';

  const cols: SlotState[] = Array.from({ length: slots }, () => {
    const el = document.createElement('span');
    el.className = 'rm-odometer-slot';
    container.append(el);
    return { el, cells: new Map(), coord: 0, pos: 0, glyph: null };
  });

  let last = typeof performance !== 'undefined' ? performance.now() : 0;
  let raf = 0;
  let current = 0;

  function put(col: SlotState, coord: number, glyph: string): void {
    let cell = col.cells.get(coord);
    if (!cell) {
      cell = document.createElement('span');
      cell.className = 'rm-odometer-cell';
      col.el.append(cell);
      col.cells.set(coord, cell);
    }
    cell.textContent = glyph;
  }

  function draw(col: SlotState): void {
    const lo = Math.min(Math.floor(col.pos), col.coord);
    const hi = Math.max(Math.ceil(col.pos), col.coord);
    for (const [c, cell] of col.cells) {
      if (c < lo || c > hi) {
        cell.remove();
        col.cells.delete(c);
        continue;
      }
      const pct = String((c - col.pos) * 100);
      cell.style.transform = `translateY(${pct}%)`;
    }
    col.el.classList.toggle('rm-odometer-gone', col.glyph === '' && col.pos === col.coord);
  }

  function step(col: SlotState, dt: number): boolean {
    const gap = col.coord - col.pos;
    col.pos = Math.abs(gap) < 0.004 ? col.coord : col.pos + gap * (1 - Math.exp(-dt / tau));
    draw(col);
    return col.pos !== col.coord;
  }

  function frame(now: number): void {
    const dt = Math.min(now - last, 64);
    last = now;
    const active = cols.map((col) => step(col, dt)).some(Boolean);
    raf = active ? requestAnimationFrame(frame) : 0;
  }

  function set(value: number, direction?: -1 | 0 | 1): void {
    const dir = direction ?? (Math.sign(value - current) as -1 | 0 | 1);
    current = value;
    const text = String(Math.round(value)).padStart(slots, ' ');
    const instant = prefersReducedMotion() || dir === 0 || typeof requestAnimationFrame !== 'function';
    cols.forEach((col, k) => {
      const glyph = text[k]?.trim() ?? '';
      if (glyph === col.glyph) return;
      col.coord += col.glyph === null ? 0 : dir;
      col.glyph = glyph;
      put(col, col.coord, glyph);
      if (instant) col.pos = col.coord;
      draw(col);
    });
    if (!raf && !instant) {
      last = typeof performance !== 'undefined' ? performance.now() : 0;
      raf = requestAnimationFrame(frame);
    }
  }

  function destroy(): void {
    if (raf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    container.textContent = '';
  }

  set(0, 0);
  return { set, destroy };
}
