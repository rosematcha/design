export type SortDirection = 'ascending' | 'descending';

export interface TableSortOptions {
  initialColumn?: number;
  initialDirection?: SortDirection;
  defaultDirections?: readonly SortDirection[];
  onSort?: (column: number, direction: SortDirection) => void;
}

export interface TableSortHandle {
  setSort: (column: number, direction: SortDirection) => void;
  destroy: () => void;
}

function nextSortDirection(
  index: number,
  activeColumn: number,
  current: SortDirection,
  defaults?: readonly SortDirection[],
): SortDirection {
  if (index === activeColumn) {
    return current === 'ascending' ? 'descending' : 'ascending';
  }
  return defaults?.[index] ?? 'ascending';
}

export function bindTableSort(
  table: HTMLTableElement,
  options: TableSortOptions = {},
): TableSortHandle {
  const headers = Array.from(table.querySelectorAll<HTMLTableCellElement>('thead th'));
  let activeColumn = options.initialColumn ?? 0;
  let direction: SortDirection = options.initialDirection ?? 'ascending';

  const sync = (): void => {
    headers.forEach((th, index) => {
      if (index === activeColumn) th.setAttribute('aria-sort', direction);
      else th.removeAttribute('aria-sort');
    });
  };

  const setSort = (column: number, nextDirection: SortDirection): void => {
    activeColumn = column;
    direction = nextDirection;
    sync();
    options.onSort?.(activeColumn, direction);
  };

  const onClick = (event: MouseEvent): void => {
    const th = (event.target as Element | null)
      ?.closest('th button')
      ?.closest<HTMLTableCellElement>('th');
    if (!th) return;
    const index = headers.indexOf(th);
    if (index < 0) return;
    setSort(
      index,
      nextSortDirection(index, activeColumn, direction, options.defaultDirections),
    );
  };

  table.addEventListener('click', onClick);
  sync();

  return {
    setSort,
    destroy: () => {
      table.removeEventListener('click', onClick);
    },
  };
}

export interface ExpandableRowsHandle {
  destroy: () => void;
}

function toggleDetailRow(button: HTMLButtonElement): boolean {
  const targetId = button.getAttribute('aria-controls');
  const detail = targetId ? document.getElementById(targetId) : null;
  const nextOpen = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', String(nextOpen));
  button.closest('.rm-item')?.classList.toggle('rm-open', nextOpen);
  if (detail) detail.hidden = !nextOpen;
  return nextOpen;
}

export function bindExpandableRows(
  container: HTMLElement,
  onToggle?: (button: HTMLButtonElement, open: boolean) => void,
): ExpandableRowsHandle {
  const onClick = (event: MouseEvent): void => {
    const button = (event.target as Element | null)?.closest<HTMLButtonElement>(
      'button[aria-expanded][aria-controls]',
    );
    if (!button || !container.contains(button)) return;
    const topBefore = button.getBoundingClientRect().top;
    const nextOpen = toggleDetailRow(button);
    onToggle?.(button, nextOpen);
    const delta = button.getBoundingClientRect().top - topBefore;
    if (delta !== 0) window.scrollBy(0, delta);
  };

  container.addEventListener('click', onClick);

  return {
    destroy: () => {
      container.removeEventListener('click', onClick);
    },
  };
}
