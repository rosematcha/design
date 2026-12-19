export interface ChartGeometry {
  left: number;
  width: number;
  height: number;
  step: number;
  x: (index: number) => number;
  y: (value: number) => number;
}

export function createChartGeometry(
  width: number,
  height: number,
  count: number,
  maxValue: number,
): ChartGeometry {
  const left = 34;
  const safeCount = Math.max(1, count);
  const safeMax = maxValue > 0 ? maxValue : 100;
  const step = (width - left) / safeCount;
  return {
    left,
    width,
    height,
    step,
    x: (index: number) => left + step * (index + 0.5),
    y: (value: number) => height - 34 - ((height - 56) * value) / safeMax,
  };
}

export function renderGridAndLabels(
  geom: ChartGeometry,
  labels: readonly string[],
  selected: number,
  maxValue: number,
  ticks = 4,
): string {
  let out = '';
  for (let i = 0; i <= ticks; i++) {
    const value = Math.round((maxValue * i) / ticks);
    const py = geom.y(value);
    out += `<path d="M${String(geom.left)} ${String(py)}L${String(geom.width)} ${String(py)}" stroke="var(--line)" stroke-width="1" stroke-linecap="round"/>`;
    out += `<text x="24" y="${String(py + 5)}" text-anchor="end">${String(value)}</text>`;
  }
  labels.forEach((label, index) => {
    const cls = index === selected ? ' class="rm-chart-active"' : '';
    out += `<text x="${String(geom.x(index))}" y="${String(geom.height - 10)}" text-anchor="middle"${cls}>${label}</text>`;
  });
  return out;
}

interface ChartInteractionOptions {
  count: () => number;
  getSelected: () => number;
  onSelect: (index: number) => void;
  outsideIgnoreSelector?: string;
}

interface DragState {
  pointerId: number;
  startX: number;
  sliding: boolean;
}

function sampleColumn(plot: HTMLElement, clientX: number, count: number): number {
  const rect = plot.getBoundingClientRect();
  if (rect.width <= 0 || count <= 0) return -1;
  const px = ((clientX - rect.left) * plot.clientWidth) / rect.width;
  const span = plot.clientWidth - 34;
  if (span <= 0) return 0;
  return Math.max(0, Math.min(count - 1, Math.floor(((px - 34) * count) / span)));
}

export function bindChartInteraction(
  plot: HTMLElement,
  options: ChartInteractionOptions,
): () => void {
  let drag: DragState | null = null;

  const chooseFromX = (clientX: number, toggleOnSame: boolean): void => {
    const column = sampleColumn(plot, clientX, options.count());
    if (column < 0) return;
    options.onSelect(toggleOnSame && options.getSelected() === column ? -1 : column);
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { pointerId: event.pointerId, startX: event.clientX, sliding: false };
    try {
      plot.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointer events in tests may not have an active pointer id.
    }
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (Math.abs(event.clientX - drag.startX) > 5) drag.sliding = true;
    if (drag.sliding) chooseFromX(event.clientX, false);
  };

  const onPointerUp = (event: PointerEvent): void => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    chooseFromX(event.clientX, !drag.sliding);
    drag = null;
  };

  const onPointerCancel = (event: PointerEvent): void => {
    if (drag && drag.pointerId === event.pointerId) drag = null;
  };

  const onDocClick = (event: MouseEvent): void => {
    const target = event.target as Element | null;
    if (target?.closest('.rm-chart-plot') === plot) return;
    if (options.outsideIgnoreSelector && target?.closest(options.outsideIgnoreSelector)) {
      return;
    }
    if (options.getSelected() !== -1) options.onSelect(-1);
  };

  const moveHitFocus = (target: HTMLButtonElement, key: string): void => {
    const hits = Array.from(plot.querySelectorAll<HTMLButtonElement>('.rm-chart-hit'));
    if (hits.length === 0) return;
    const step = key === 'ArrowRight' ? 1 : hits.length - 1;
    const next = (hits.indexOf(target) + step) % hits.length;
    options.onSelect(next);
    hits[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && options.getSelected() !== -1) {
      options.onSelect(-1);
      return;
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const target = event.target;
    if (!(target instanceof HTMLButtonElement) || !target.classList.contains('rm-chart-hit')) {
      return;
    }
    if (!plot.contains(target)) return;
    event.preventDefault();
    moveHitFocus(target, event.key);
  };

  plot.addEventListener('pointerdown', onPointerDown);
  plot.addEventListener('pointermove', onPointerMove);
  plot.addEventListener('pointerup', onPointerUp);
  plot.addEventListener('pointercancel', onPointerCancel);
  document.addEventListener('click', onDocClick, true);
  document.addEventListener('keydown', onKeyDown, true);

  return () => {
    plot.removeEventListener('pointerdown', onPointerDown);
    plot.removeEventListener('pointermove', onPointerMove);
    plot.removeEventListener('pointerup', onPointerUp);
    plot.removeEventListener('pointercancel', onPointerCancel);
    document.removeEventListener('click', onDocClick, true);
    document.removeEventListener('keydown', onKeyDown, true);
  };
}
