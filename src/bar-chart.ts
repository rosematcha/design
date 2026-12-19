import {
  bindChartInteraction,
  createChartGeometry,
  renderGridAndLabels,
  type ChartGeometry,
} from './internal/chart-interaction.js';

export interface BarSeries {
  name: string;
  values: readonly number[];
  visible?: boolean;
  color?: string;
  striped?: boolean;
}

export interface BarChartConfig {
  labels: readonly string[];
  series: readonly BarSeries[];
  maxValue?: number;
  selected?: number;
  outsideIgnoreSelector?: string;
  onSelect?: (index: number) => void;
}

export interface BarChartHandle {
  getSelected: () => number;
  select: (index: number) => void;
  update: (patch?: Partial<BarChartConfig>) => void;
  destroy: () => void;
}

const DEFAULT_COLORS = ['var(--chart-one)', 'var(--chart-two)'] as const;
let patternCounter = 0;

function renderBarPath(left: number, top: number, base: number, width: number): string {
  const radius = Math.min(4, Math.max(0, base - top), width / 2);
  return `M${String(left)} ${String(base)}V${String(top + radius)}q0 ${String(-radius)} ${String(radius)} ${String(-radius)}h${String(width - radius * 2)}q${String(radius)} 0 ${String(radius)} ${String(radius)}V${String(base)}Z`;
}

function renderBars(
  geom: ChartGeometry,
  seriesList: readonly BarSeries[],
  patternId: string,
): string {
  const visible = seriesList
    .map((series, index) => ({ series, index }))
    .filter((entry) => entry.series.visible !== false);
  if (visible.length === 0) return '';
  const barWidth = Math.min(28, geom.step * 0.3);
  const gap = 4;
  const totalWidth = visible.length * barWidth + (visible.length - 1) * gap;
  const base = geom.y(0);
  let out = '';

  visible.forEach(({ series, index }, slot) => {
    const color = series.color ?? DEFAULT_COLORS[index % DEFAULT_COLORS.length] ?? 'var(--chart-one)';
    const striped = series.striped ?? index % 2 === 1;
    const fill = striped ? `url(#${patternId})` : color;
    series.values.forEach((value, col) => {
      const left = geom.x(col) - totalWidth / 2 + slot * (barWidth + gap);
      out += `<path d="${renderBarPath(left, geom.y(value), base, barWidth)}" fill="${fill}" stroke="${color}"/>`;
    });
  });

  return out;
}

function syncHits(
  plot: HTMLElement,
  geom: ChartGeometry,
  labels: readonly string[],
  selected: number,
  onSelect: (index: number) => void,
): void {
  let hits = Array.from(plot.querySelectorAll<HTMLButtonElement>('.rm-chart-hit'));
  if (hits.length !== labels.length) {
    for (const hit of hits) hit.remove();
    hits = labels.map((label, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rm-chart-hit';
      btn.setAttribute('aria-label', label);
      btn.addEventListener('click', (event) => {
        if (event.detail === 0) onSelect(selected === index ? -1 : index);
      });
      plot.append(btn);
      return btn;
    });
  }
  hits.forEach((btn, index) => {
    btn.style.left = `${String(geom.left + geom.step * index)}px`;
    btn.style.width = `${String(geom.step)}px`;
    btn.setAttribute('aria-pressed', String(index === selected));
  });
}

export function bindBarChart(
  plot: HTMLElement,
  initial: BarChartConfig,
): BarChartHandle {
  let config: BarChartConfig = { ...initial };
  let selected = initial.selected ?? -1;
  patternCounter += 1;
  const patternId = `rm-stripe-${String(patternCounter)}`;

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
    const maxValue = config.maxValue ?? 100;
    const geom = createChartGeometry(width, height, config.labels.length, maxValue);
    let markup = `<defs><pattern id="${patternId}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="3.5" height="6" fill="var(--chart-two)"/></pattern></defs>`;
    // Ribbon band sits behind the grid lines.
    if (selected >= 0) {
      markup += `<rect class="rm-chart-band" x="${String(geom.x(selected) - geom.step * 0.45)}" y="8" width="${String(geom.step * 0.9)}" height="${String(height - 9)}" rx="4"/>`;
    }
    markup += renderGridAndLabels(geom, config.labels, selected, maxValue);
    markup += renderBars(geom, config.series, patternId);
    svg.innerHTML = markup;
    syncHits(plot, geom, config.labels, selected, select);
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
    update: (patch?: Partial<BarChartConfig>) => {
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
