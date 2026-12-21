import {
  bindChartInteraction,
  createChartGeometry,
  renderGridAndLabels,
  type ChartGeometry,
} from './internal/chart-interaction.js';

export type Point2D = readonly [number, number];

export interface LineSeries {
  name: string;
  values: readonly number[];
  visible?: boolean;
  color?: string;
}

export interface LineChartConfig {
  labels: readonly string[];
  series: readonly LineSeries[];
  maxValue?: number;
  selected?: number;
  showAllPoints?: boolean;
  outsideIgnoreSelector?: string;
  onSelect?: (index: number) => void;
}

export interface LineChartHandle {
  getSelected: () => number;
  select: (index: number) => void;
  update: (patch?: Partial<LineChartConfig>) => void;
  destroy: () => void;
}

const BENDS = [1, -0.6, -1, 0.8, 0.6, -0.9] as const;
const DEFAULT_COLORS = [
  'var(--series-1)',
  'var(--series-2)',
  'var(--series-3)',
  'var(--series-4)',
  'var(--series-5)',
  'var(--series-6)',
  'var(--series-7)',
  'var(--series-8)',
] as const;
const NUDGE_AMOUNT = 1.5;

// Optical corner nudge: shifts a dot slightly inside the angle so it sits on the ink.
export function nudgePoint(
  points: readonly Point2D[],
  index: number,
  amount = NUDGE_AMOUNT,
): [number, number] {
  const current = points[index];
  if (!current) return [0, 0];
  let dx = 0;
  let dy = 0;
  for (const neighborIndex of [index - 1, index + 1]) {
    const neighbor = points[neighborIndex];
    if (!neighbor) continue;
    const vx = neighbor[0] - current[0];
    const vy = neighbor[1] - current[1];
    const len = Math.hypot(vx, vy);
    if (len === 0) continue;
    dx += vx / len;
    dy += vy / len;
  }
  return [dx * amount, dy * amount];
}

function segmentPath(
  from: Point2D,
  to: Point2D,
  index: number,
  lastSegmentIndex: number,
  seriesIndex: number,
): string {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  const rawBend = BENDS[index % BENDS.length] ?? 1;
  const sign = seriesIndex % 2 === 1 ? -1 : 1;
  const bend = rawBend * sign * Math.min(2.2, len * 0.024);
  const weight = 1.16;
  const start = (index === 0 ? 0.52 : 1.4) * weight;
  const end = (index === lastSegmentIndex ? 0.4 : 1.4) * weight;
  const broad = 2.35 * weight;
  const thin = 0.62 * weight;
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const top = `C${String(len * 0.26)} ${String(bend - broad)} ${String(len * 0.68)} ${String(bend - thin)} ${String(len)} ${String(-end)}`;
  const bottom = `C${String(len * 0.68)} ${String(bend + thin)} ${String(len * 0.26)} ${String(bend + broad)} 0 ${String(start)}`;
  return `<path transform="translate(${String(from[0])} ${String(from[1])}) rotate(${String(angle)})" d="M0 ${String(-start)} ${top} Q${String(len + end * 2)} 0 ${String(len)} ${String(end)} ${bottom} Q${String(-start * 2)} 0 0 ${String(-start)}Z"/>`;
}

// Straight segments rendered as one hand-drawn weight + taper stroke.
export function penStroke(
  points: readonly Point2D[],
  seriesIndex: number,
  color: string,
  highContrast = false,
): string {
  if (points.length < 2) return '';
  if (highContrast && seriesIndex > 0) {
    const d = points
      .map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${String(px)} ${String(py)}`)
      .join(' ');
    return `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="7 6"/>`;
  }
  const last = points.length - 2;
  let ink = '';
  for (let i = 0; i <= last; i++) {
    const from = points[i];
    const to = points[i + 1];
    if (from && to) ink += segmentPath(from, to, i, last, seriesIndex);
  }
  return `<g fill="${color}">${ink}</g>`;
}

function renderDots(
  plot: HTMLElement,
  geom: ChartGeometry,
  config: LineChartConfig,
  selected: number,
): void {
  for (const node of plot.querySelectorAll('.rm-chart-point')) node.remove();
  config.series.forEach((series, seriesIndex) => {
    if (series.visible === false) return;
    const color = series.color ?? DEFAULT_COLORS[seriesIndex % DEFAULT_COLORS.length] ?? 'var(--chart-one)';
    const pts: Point2D[] = series.values.map((v, i) => [geom.x(i), geom.y(v)]);
    pts.forEach(([px, py], i) => {
      if (!config.showAllPoints && selected !== i) return;
      const dot = document.createElement('span');
      dot.className = `rm-chart-point${selected === i ? ' rm-chart-point-current' : ''}`;
      const [nx, ny] = nudgePoint(pts, i);
      dot.style.left = `${String(px + nx + 0.5)}px`;
      dot.style.top = `${String(py + ny)}px`;
      dot.style.background = color;
      plot.append(dot);
    });
  });
}

function syncHits(
  plot: HTMLElement,
  geom: ChartGeometry,
  labels: readonly string[],
  getSelected: () => number,
  onSelect: (index: number) => void,
): void {
  const selected = getSelected();
  let hits = Array.from(plot.querySelectorAll<HTMLButtonElement>('.rm-chart-hit'));
  if (hits.length !== labels.length) {
    for (const hit of hits) hit.remove();
    hits = labels.map((label, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rm-chart-hit';
      btn.setAttribute('aria-label', label);
      btn.addEventListener('click', (event) => {
        if (event.detail === 0) onSelect(getSelected() === index ? -1 : index);
      });
      plot.append(btn);
      return btn;
    });
  }
  hits.forEach((btn, index) => {
    btn.style.left = `${String(geom.left + geom.step * index)}px`;
    btn.style.width = `${String(geom.step)}px`;
    btn.setAttribute('aria-pressed', String(index === selected));
    btn.tabIndex = index === Math.max(selected, 0) ? 0 : -1;
  });
}

function deriveMax(seriesList: readonly LineSeries[]): number {
  let hi = 0;
  for (const s of seriesList) {
    if (s.visible === false) continue;
    for (const v of s.values) if (v > hi) hi = v;
  }
  return hi > 0 ? hi : 100;
}

export function bindLineChart(
  plot: HTMLElement,
  initial: LineChartConfig,
): LineChartHandle {
  let config: LineChartConfig = { ...initial };
  let selected = initial.selected ?? -1;

  let svg = Array.from(plot.children).find(
    (child): child is SVGSVGElement => child.tagName.toLowerCase() === 'svg',
  );
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    plot.prepend(svg);
  }

  const render = (): void => {
    const width = plot.clientWidth;
    const height = plot.clientHeight;
    if (!width || !height) return;
    const maxValue = config.maxValue ?? deriveMax(config.series);
    const geom = createChartGeometry(width, height, config.labels.length, maxValue);
    const highContrast = document.documentElement.hasAttribute('data-contrast');
    let markup =
      selected >= 0
        ? `<rect class="rm-chart-band" x="${String(geom.x(selected) - geom.step * 0.46)}" y="3" width="${String(geom.step * 0.92)}" height="${String(height - 4)}" rx="4"/>`
        : '';
    markup += renderGridAndLabels(geom, config.labels, selected, maxValue);
    config.series.forEach((series, index) => {
      if (series.visible === false) return;
      const color = series.color ?? DEFAULT_COLORS[index % DEFAULT_COLORS.length] ?? 'var(--series-1)';
      const pts: Point2D[] = series.values.map((v, i) => [geom.x(i), geom.y(v)]);
      markup += penStroke(pts, index, color, highContrast);
    });
    svg.innerHTML = markup;
    renderDots(plot, geom, config, selected);
    syncHits(plot, geom, config.labels, () => selected, select);
  };

  const select = (index: number): void => {
    if (selected === index) return;
    selected = index;
    render();
    config.onSelect?.(selected);
  };

  const interactionOpts = {
    count: () => config.labels.length,
    getSelected: () => selected,
    onSelect: select,
    ...(config.outsideIgnoreSelector !== undefined
      ? { outsideIgnoreSelector: config.outsideIgnoreSelector }
      : {}),
  };
  const unbindInteraction = bindChartInteraction(plot, interactionOpts);

  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(render) : null;
  observer?.observe(plot);
  render();

  return {
    getSelected: () => selected,
    select,
    update: (patch?: Partial<LineChartConfig>) => {
      if (patch) config = { ...config, ...patch };
      if (patch?.selected !== undefined) selected = patch.selected;
      render();
    },
    destroy: () => {
      unbindInteraction();
      observer?.disconnect();
    },
  };
}
