export interface TabsOptions {
  onChange?: (index: number, tab: HTMLElement) => void;
}

export interface TabsHandle {
  getSelected: () => number;
  select: (index: number) => void;
  refresh: () => void;
  destroy: () => void;
}

function roundTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

// Blunt swell: level stroke, slightly thicker in the middle, drawn at the word's pixel width.
export function bluntSwellPath(width: number): string {
  const mid = roundTenth(width / 2);
  return `M-3 -.9Q${String(mid)} -2 ${String(width + 3)} -.9Q${String(width + 4.3)} 0 ${String(width + 3)} .9Q${String(mid)} 2 -3 .9Q-4.3 0 -3 -.9Z`;
}

export function bluntSwellSvg(width: number): string {
  const totalWidth = width + 16;
  return `<svg class="rm-tab-line" aria-hidden="true" data-w="${String(width)}" width="${String(totalWidth)}" height="16" viewBox="-8 -9 ${String(totalWidth)} 16"><path d="${bluntSwellPath(width)}" fill="currentColor" stroke="currentColor" stroke-width=".6" stroke-linejoin="round"/></svg>`;
}

export function drawUnderline(tablist: HTMLElement): void {
  const span = tablist.querySelector<HTMLElement>(
    '[role="tab"][aria-selected="true"] > span',
  );
  if (!span) return;
  const width = Math.round(span.offsetWidth);
  const existing = span.querySelector<SVGSVGElement>('svg.rm-tab-line');
  if (existing && existing.dataset['w'] === String(width)) return;
  for (const svg of tablist.querySelectorAll('svg.rm-tab-line')) {
    svg.remove();
  }
  span.insertAdjacentHTML('beforeend', bluntSwellSvg(width));
}

function nextTabIndex(length: number, current: number, key: string): number {
  if (key === 'Home') return 0;
  if (key === 'End') return length - 1;
  if (key === 'ArrowRight') return (current + 1) % length;
  return (current - 1 + length) % length;
}

export function bindTabs(
  tablist: HTMLElement,
  options: TabsOptions = {},
): TabsHandle {
  const getTabs = (): HTMLElement[] =>
    Array.from(tablist.querySelectorAll<HTMLElement>('[role="tab"]'));

  const initialTabs = getTabs();
  let selected = Math.max(
    0,
    initialTabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'),
  );

  const sync = (): void => {
    const tabs = getTabs();
    tabs.forEach((tab, index) => {
      const isSelected = index === selected;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });
    drawUnderline(tablist);
  };

  const select = (index: number, focus = false): void => {
    const tabs = getTabs();
    const target = tabs[index];
    if (!target) return;
    selected = index;
    sync();
    if (focus) target.focus();
    options.onChange?.(selected, target);
  };

  const onClick = (event: MouseEvent): void => {
    const tab = (event.target as Element | null)?.closest<HTMLElement>('[role="tab"]');
    if (!tab) return;
    const index = getTabs().indexOf(tab);
    if (index >= 0) select(index);
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    const tab = (event.target as Element | null)?.closest<HTMLElement>('[role="tab"]');
    if (!tab) return;
    const tabs = getTabs();
    if (tabs.length === 0) return;
    event.preventDefault();
    select(nextTabIndex(tabs.length, selected, event.key), true);
  };

  const onResize = (): void => {
    drawUnderline(tablist);
  };

  tablist.addEventListener('click', onClick);
  tablist.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize);
  sync();
  if ('fonts' in document) {
    void document.fonts.ready.then(() => {
      drawUnderline(tablist);
    });
  }

  return {
    getSelected: () => selected,
    select: (index: number) => {
      select(index);
    },
    refresh: () => {
      drawUnderline(tablist);
    },
    destroy: () => {
      tablist.removeEventListener('click', onClick);
      tablist.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    },
  };
}
