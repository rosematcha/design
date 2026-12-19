import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindBarChart } from '../src/bar-chart.js';
import { bindLineChart, nudgePoint, penStroke } from '../src/line-chart.js';
import { must } from './helpers.js';

function createSizedPlot(): HTMLElement {
  document.body.innerHTML = '<div class="rm-chart-plot"></div><button id="outside">Outside</button>';
  const plot = must(document, '.rm-chart-plot', HTMLElement);
  Object.defineProperty(plot, 'clientWidth', { value: 384, configurable: true });
  Object.defineProperty(plot, 'clientHeight', { value: 260, configurable: true });
  return plot;
}

describe('Line chart and Ribbon bar chart', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('data-contrast');
  });

  it('nudges corner points toward the inside of the angle and draws weight+taper strokes', () => {
    // Peak at (50, 0) between (0, 50) and (100, 50) should nudge downward (+y).
    const [nx, ny] = nudgePoint(
      [
        [0, 50],
        [50, 0],
        [100, 50],
      ],
      1,
    );
    expect(Math.abs(nx)).toBeLessThan(1e-6);
    expect(ny).toBeGreaterThan(2);

    const stroke = penStroke(
      [
        [0, 50],
        [50, 10],
        [100, 40],
      ],
      0,
      'var(--chart-one)',
    );
    expect(stroke).toContain('<g fill="var(--chart-one)">');
    expect(stroke.match(/<path /g)).toHaveLength(2);

    const highContrastSecond = penStroke(
      [
        [0, 50],
        [50, 10],
      ],
      1,
      'var(--chart-two)',
      true,
    );
    expect(highContrastSecond).toContain('stroke-dasharray="7 6"');
  });

  it('shows line chart points on selection by default and clears on Escape', () => {
    const plot = createSizedPlot();
    const onSelect = vi.fn();
    const handle = bindLineChart(plot, {
      labels: ['Mon', 'Tue', 'Wed'],
      series: [{ name: 'In person', values: [30, 70, 50] }],
      onSelect,
    });

    expect(plot.querySelectorAll('.rm-chart-point')).toHaveLength(0);
    handle.select(1);
    expect(plot.querySelectorAll('.rm-chart-point')).toHaveLength(1);
    expect(plot.querySelector('.rm-chart-point-current')).not.toBeNull();
    expect(plot.querySelector('.rm-chart-band')).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(handle.getSelected()).toBe(-1);
    expect(plot.querySelectorAll('.rm-chart-point')).toHaveLength(0);
    expect(onSelect).toHaveBeenLastCalledWith(-1);
    handle.destroy();
  });

  it('places the Ribbon bar selection band behind the grid and supports keyboard arrows and outside click', () => {
    const plot = createSizedPlot();
    const outside = must(document, '#outside', HTMLButtonElement);
    const handle = bindBarChart(plot, {
      labels: ['Mon', 'Tue', 'Wed'],
      series: [
        { name: 'In person', values: [40, 80, 60] },
        { name: 'Online', values: [20, 50, 35] },
      ],
    });

    handle.select(0);
    const svg = must(plot, 'svg', SVGSVGElement);
    const markup = svg.innerHTML;
    const bandIndex = markup.indexOf('rm-chart-band');
    const gridIndex = markup.indexOf('var(--line)');
    expect(bandIndex).toBeGreaterThan(-1);
    expect(bandIndex).toBeLessThan(gridIndex);

    const hits = Array.from(plot.querySelectorAll<HTMLButtonElement>('.rm-chart-hit'));
    hits[0]?.focus();
    hits[0]?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(handle.getSelected()).toBe(1);
    expect(document.activeElement).toBe(hits[1]);

    outside.click();
    expect(handle.getSelected()).toBe(-1);
    handle.destroy();
  });
});
