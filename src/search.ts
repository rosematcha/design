export interface TieredSearchItem {
  id: string;
  group: string;
  label: string;
  secondary?: string;
  meta?: string;
}

export interface TieredSearchOptions {
  input: HTMLInputElement;
  dropdown: HTMLElement;
  clearButton?: HTMLButtonElement | null;
  items: TieredSearchItem[];
  groupOrder?: string[];
  /** Most rows rendered per group. Typing more narrows the rest. */
  limit?: number;
  onSelect: (item: TieredSearchItem) => void;
}

export interface TieredSearchController {
  open(): void;
  close(): void;
  setItems(nextItems: TieredSearchItem[]): void;
  destroy(): void;
}

function scoreField(raw: string | undefined, q: string, base: number): number {
  if (!raw) return 999;
  const text = raw.toLowerCase();
  const idx = text.indexOf(q);
  if (idx < 0) return 999;
  const rank = idx === 0 ? 0 : text[idx - 1] === ' ' ? 1 : 2;
  return base + rank;
}

/**
 * Ranks items by match quality: label prefix > label word-start > label substring
 * > secondary prefix > secondary substring.
 */
export function rankTieredMatches(
  items: TieredSearchItem[],
  query: string,
  groupOrder?: string[],
): Array<{ group: string; items: TieredSearchItem[] }> {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const scored = items
    .map((item) => {
      const best = Math.min(
        scoreField(item.label, q, 0),
        scoreField(item.secondary, q, 10),
        scoreField(item.meta, q, 20),
      );
      return { item, best };
    })
    .filter((entry) => entry.best < 999)
    .sort((a, b) => a.best - b.best || a.item.label.localeCompare(b.item.label));

  const order = groupOrder ?? [...new Set(items.map((i) => i.group))];
  return order
    .map((group) => ({
      group,
      items: scored.filter((s) => s.item.group === group).map((s) => s.item),
    }))
    .filter((g) => g.items.length > 0);
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (ch) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch] ?? ch,
  );
}

function highlight(text: string, q: string): string {
  const idx = text.toLowerCase().indexOf(q);
  if (idx < 0) return escapeHtml(text);
  return (
    escapeHtml(text.slice(0, idx)) +
    '<mark>' +
    escapeHtml(text.slice(idx, idx + q.length)) +
    '</mark>' +
    escapeHtml(text.slice(idx + q.length))
  );
}

/**
 * Inline top-bar tiered search controller.
 * Keeps results tightly anchored under the input with ArrowUp/Down/Enter/Escape navigation.
 */
export function createTieredSearch(options: TieredSearchOptions): TieredSearchController {
  const { input, dropdown, groupOrder, onSelect } = options;
  const limit = options.limit ?? 8;
  const clearBtn =
    options.clearButton ??
    input.parentElement?.querySelector<HTMLButtonElement>('.rm-search-clear') ??
    null;
  let currentItems = options.items;
  let byId = new Map(currentItems.map((item) => [item.id, item]));
  let activeIndex = -1;
  let flatIds: string[] = [];
  const uid = `rm-s-${Math.random().toString(36).slice(2, 7)}`;

  if (!dropdown.id) dropdown.id = `${uid}-drop`;
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', dropdown.id);
  dropdown.setAttribute('role', 'listbox');
  dropdown.hidden = true;

  function syncClear(): void {
    if (clearBtn) clearBtn.hidden = input.value.length === 0;
  }
  syncClear();

  function setActive(index: number): void {
    const nodes = [...dropdown.querySelectorAll<HTMLElement>('.rm-search-opt')];
    if (!nodes.length) {
      activeIndex = -1;
      input.removeAttribute('aria-activedescendant');
      return;
    }
    activeIndex = ((index % nodes.length) + nodes.length) % nodes.length;
    nodes.forEach((node, i) => {
      node.setAttribute('aria-selected', String(i === activeIndex));
    });
    const current = nodes[activeIndex];
    if (current) {
      input.setAttribute('aria-activedescendant', current.id);
      if (typeof current.scrollIntoView === 'function') {
        current.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  function render(): void {
    syncClear();
    const q = input.value.trim().toLowerCase();
    if (!q) {
      close();
      return;
    }
    const groups = rankTieredMatches(currentItems, q, groupOrder);
    flatIds = [];
    if (!groups.length) {
      dropdown.innerHTML = `<p class="rm-search-empty">No matches for "${escapeHtml(input.value.trim())}"</p>`;
      dropdown.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      setActive(-1);
      return;
    }
    dropdown.innerHTML = groups
      .map((g) => {
        const rows = g.items
          .slice(0, limit)
          .map((item) => {
            flatIds.push(item.id);
            const sub = item.secondary
              ? ` <span class="rm-search-meta">${highlight(item.secondary, q)}</span>`
              : '';
            const meta = item.meta
              ? `<span class="rm-search-meta">${escapeHtml(item.meta)}</span>`
              : '';
            return `<div class="rm-search-opt" role="option" id="${uid}-opt-${String(flatIds.length - 1)}" data-id="${escapeHtml(item.id)}" aria-selected="false"><span>${highlight(item.label, q)}${sub}</span>${meta}</div>`;
          })
          .join('');
        return `<div role="group"><div class="rm-search-group">${escapeHtml(g.group)}</div>${rows}</div>`;
      })
      .join('');
    dropdown.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    setActive(0);
  }

  function open(): void {
    if (input.value.trim()) render();
  }

  function close(): void {
    dropdown.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    activeIndex = -1;
  }

  function pick(id: string): void {
    const item = byId.get(id);
    if (!item) return;
    close();
    onSelect(item);
  }

  function handleEscape(e: KeyboardEvent): void {
    if (!dropdown.hidden) {
      e.preventDefault();
      close();
    } else if (input.value) {
      e.preventDefault();
      input.value = '';
      syncClear();
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  function handleArrow(e: KeyboardEvent, delta: 1 | -1): void {
    e.preventDefault();
    if (dropdown.hidden) open();
    else setActive(activeIndex + delta);
  }

  const onInput = (): void => {
    render();
  };
  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'ArrowDown') {
      handleArrow(e, 1);
    } else if (e.key === 'ArrowUp') {
      handleArrow(e, -1);
    } else if (e.key === 'Enter' && !dropdown.hidden && activeIndex >= 0) {
      const id = flatIds[activeIndex];
      if (id) {
        e.preventDefault();
        pick(id);
      }
    } else if (e.key === 'Escape') {
      handleEscape(e);
    }
  };
  const onDropClick = (e: MouseEvent): void => {
    const opt = (e.target as HTMLElement | null)?.closest<HTMLElement>('.rm-search-opt');
    const id = opt?.dataset['id'];
    if (id) pick(id);
  };
  const onDocPointerDown = (e: PointerEvent): void => {
    const target = e.target as Node | null;
    if (!dropdown.hidden && target && !dropdown.contains(target) && target !== input) {
      close();
    }
  };

  const onClearClick = (): void => {
    input.value = '';
    syncClear();
    close();
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  };

  // Keep focus in the input while the pointer works the list.
  const onDropMouseDown = (e: MouseEvent): void => {
    e.preventDefault();
  };
  const onDropPointerMove = (e: PointerEvent): void => {
    const opt = (e.target as HTMLElement | null)?.closest<HTMLElement>('.rm-search-opt');
    const index = opt ? flatIds.indexOf(opt.dataset['id'] ?? '') : -1;
    if (index >= 0 && index !== activeIndex) setActive(index);
  };
  const onFocusOut = (e: FocusEvent): void => {
    const next = e.relatedTarget as Node | null;
    if (!dropdown.hidden && next !== input && (!next || !dropdown.contains(next))) {
      close();
    }
  };

  input.addEventListener('input', onInput);
  input.addEventListener('keydown', onKeyDown);
  input.addEventListener('focusout', onFocusOut);
  dropdown.addEventListener('mousedown', onDropMouseDown);
  dropdown.addEventListener('pointermove', onDropPointerMove);
  dropdown.addEventListener('click', onDropClick);
  clearBtn?.addEventListener('click', onClearClick);
  document.addEventListener('pointerdown', onDocPointerDown);

  return {
    open,
    close,
    setItems(nextItems: TieredSearchItem[]): void {
      currentItems = nextItems;
      byId = new Map(nextItems.map((item) => [item.id, item]));
      if (!dropdown.hidden) render();
    },
    destroy(): void {
      input.removeEventListener('input', onInput);
      input.removeEventListener('keydown', onKeyDown);
      input.removeEventListener('focusout', onFocusOut);
      dropdown.removeEventListener('mousedown', onDropMouseDown);
      dropdown.removeEventListener('pointermove', onDropPointerMove);
      dropdown.removeEventListener('click', onDropClick);
      clearBtn?.removeEventListener('click', onClearClick);
      document.removeEventListener('pointerdown', onDocPointerDown);
    },
  };
}
