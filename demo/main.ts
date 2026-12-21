import { bindSwapButton } from '@rosematcha/design/button';
import { bindDateRange, bindStepper } from '@rosematcha/design/field';
import { bindFold } from '@rosematcha/design/fold';
import { icon } from '@rosematcha/design/icons';
import { bindMenu } from '@rosematcha/design/menu';
import { bindTabs } from '@rosematcha/design/tabs';
import {
  CHAINS,
  compactDates,
  DATES,
  FILMS,
  formatDate,
  plural,
  SECTIONS,
  showtimes,
  THEATERS,
} from './data.js';

interface VisibleFilm {
  readonly i: number;
  readonly title: string;
  readonly section: string;
  readonly notes: string;
  readonly theaters: readonly number[];
  readonly dates: readonly string[];
  readonly links: readonly string[];
}

type MenuKey = 'chains' | 'tables' | 'flags';

interface MenuSpec {
  readonly key: MenuKey;
  readonly word: string;
  readonly items: readonly (readonly [string, string])[];
  readonly hasBulk: boolean;
}

const FLAGS: readonly (readonly [string, string])[] = [
  ['wide', 'Hide wide releases'],
  ['single', 'Hide single-theater films'],
  ['captions', 'Show open captions'],
  ['years', 'Keep years in titles'],
];

const VIEWS = ['Film', 'Day', 'Venue', 'Markdown'] as const;
const SORTS = ['Each table’s own order', 'By title', 'Soonest first'] as const;

const MENUS: Record<string, MenuSpec> = {
  chains: {
    key: 'chains',
    word: 'chains',
    items: CHAINS.map((c) => [c, c] as const),
    hasBulk: true,
  },
  tables: {
    key: 'tables',
    word: 'tables',
    items: SECTIONS.map((section) => [section.id, section.heading] as const),
    hasBulk: true,
  },
  more: {
    key: 'flags',
    word: 'options',
    items: FLAGS,
    hasBulk: false,
  },
};

const state = {
  from: 0,
  to: 6,
  miles: 15,
  place: '',
  chains: new Set<string>(CHAINS),
  tables: new Set<string>(SECTIONS.map((s) => s.id)),
  flags: new Set<string>(),
  sort: 0,
  view: 0,
  open: new Set<string>([
    ...SECTIONS.filter((s) => s.openByDefault).map((s) => s.id),
    ...DATES.map((d) => `day${d}`),
    ...THEATERS.map((_, i) => `venue${String(i)}`),
  ]),
  expanded: new Set<string>(),
};

function requireEl<T extends Element>(
  selector: string,
  ctor: abstract new (...args: never[]) => T,
): T {
  const el = document.querySelector(selector);
  if (!(el instanceof ctor)) throw new Error(`Missing element: ${selector}`);
  return el;
}

function shortDate(iso: string): string {
  return formatDate(iso, { month: 'short', day: 'numeric' });
}

function escapeHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
}

function whereLabel(): string {
  return state.place.trim() || 'San Antonio';
}

function toVisibleFilm(
  film: (typeof FILMS)[number],
  near: readonly number[],
  dates: readonly string[],
): VisibleFilm | null {
  if (!state.tables.has(film.section)) return null;
  const theaters = film.theaters.filter((t) => near.includes(t));
  if (theaters.length === 0) return null;
  const filmDates =
    film.section === 'coming'
      ? []
      : film.dates
          .map((d) => DATES[d] ?? '')
          .filter((iso) => dates.includes(iso));
  if (film.section !== 'coming' && filmDates.length === 0) return null;
  return { ...film, theaters, dates: filmDates };
}

function applyFlags(film: VisibleFilm): VisibleFilm | null {
  if (state.flags.has('wide') && film.theaters.length >= 4) return null;
  if (state.flags.has('single') && film.theaters.length <= 1) return null;
  const title = state.flags.has('years')
    ? film.title
    : film.title.replace(/ \(\d{4}\)$/, '');
  const notes =
    !state.flags.has('captions') && film.notes.startsWith('Open captions')
      ? ''
      : film.notes;
  return { ...film, title, notes };
}

function buildListing(): {
  films: VisibleFilm[];
  dates: readonly string[];
  near: number[];
} {
  const dates = DATES.slice(state.from, state.to + 1);
  const near = THEATERS.map((_, i) => i).filter((i) => {
    const theater = THEATERS[i];
    return (
      theater !== undefined &&
      theater.miles <= state.miles &&
      state.chains.has(theater.chain)
    );
  });

  const films: VisibleFilm[] = [];
  for (const film of FILMS) {
    const visible = toVisibleFilm(film, near, dates);
    const filtered = visible ? applyFlags(visible) : null;
    if (filtered) films.push(filtered);
  }

  if (state.sort === 1) films.sort((a, b) => a.title.localeCompare(b.title));
  if (state.sort === 2) {
    films.sort((a, b) => (a.dates[0] ?? '9').localeCompare(b.dates[0] ?? '9'));
  }

  return { films, dates, near };
}

function filmTitleHtml(film: VisibleFilm): string {
  const links =
    film.links.length > 0
      ? `<span class="links">${film.links.map((label) => `<a href="#" onclick="return false">${label}</a>`).join('')}</span>`
      : '';
  return `<a href="#" onclick="return false">${film.title}</a>${links}`;
}

function detailHtml(film: VisibleFilm, reach: string): string {
  const theaterNames = film.theaters
    .map((index) => THEATERS[index]?.name ?? '')
    .join(', ');
  const datePart =
    film.dates.length > 0
      ? `<span>${plural(film.dates.length, 'Date').slice(2)}</span><b>${compactDates(film.dates)}</b>`
      : '';
  return `<div class="rm-row-detail"><span class="rm-row-summary">${reach}</span><span>${plural(film.theaters.length, 'Theater').slice(2)}</span><b>${theaterNames}</b>${datePart}</div>`;
}

function filmRowHtml(film: VisibleFilm): string {
  const id = `${film.section}${String(film.i)}`;
  const open = state.expanded.has(id);
  const reach =
    plural(film.theaters.length, 'theater') +
    (film.dates.length > 0 ? `, ${plural(film.dates.length, 'day')}` : '');
  return `<div class="rm-item${open ? ' rm-open' : ''}"><div class="rm-row"><div class="rm-row-title">${filmTitleHtml(film)}</div><div class="rm-row-notes">${film.notes}</div><button class="rm-row-toggle" type="button" data-id="${id}" aria-expanded="${String(open)}" aria-label="${reach}, ${film.title}"><span>${reach}</span>${icon('expand')}</button></div>${open ? detailHtml(film, reach) : ''}</div>`;
}

function pairRowHtml(film: VisibleFilm, text: string): string {
  return `<div class="rm-item"><div class="rm-row"><div class="rm-row-title">${filmTitleHtml(film)}</div><div class="rm-row-notes">${text}</div></div></div>`;
}

function foldHtml(
  id: string,
  heading: string,
  count: number,
  body: string,
  twoColumns = false,
): string {
  const open = state.open.has(id);
  const rowsClass = twoColumns ? 'rm-rows rm-rows-two' : 'rm-rows';
  return `<section class="rm-fold" data-fold="${id}"><button type="button" aria-expanded="${String(open)}">${icon('expand')}${heading}<small>${String(count)}</small></button><div class="rm-fold-body"><div><div class="${rowsClass}">${body}</div></div></div></section>`;
}

function buildMarkdown(films: readonly VisibleFilm[]): string {
  return SECTIONS.map((section) => {
    const rows = films.filter((f) => f.section === section.id);
    if (rows.length === 0) return '';
    const table = rows
      .map((f) => `| [${f.title}](https://example.com/${String(f.i)}) | ${f.notes} |`)
      .join('\n');
    return `## ${section.heading}\n\n| Movie | Notes |\n| --- | --- |\n${table}`;
  })
    .filter(Boolean)
    .join('\n\n');
}

function menuSummary(spec: MenuSpec): string {
  const size = state[spec.key].size;
  if (spec.key === 'flags') return size > 0 ? plural(size, 'option') : 'Options';
  if (size === spec.items.length) return `All ${spec.word}`;
  if (size > 0) return `${String(size)} of ${String(spec.items.length)} ${spec.word}`;
  return `No ${spec.word}`;
}

function renderListBody(
  films: readonly VisibleFilm[],
  dates: readonly string[],
  near: readonly number[],
): string {
  const now = films.filter((f) => f.section !== 'coming');
  if (films.length === 0) {
    return `<div class="rm-empty"><span class="rm-empty-msg">${icon('info')}<span>Nothing playing in that window within ${String(state.miles)} miles of ${escapeHtml(whereLabel())}.</span></span></div>`;
  }
  if (state.view === 3) return `<pre>${escapeHtml(buildMarkdown(films))}</pre>`;
  if (state.view === 0) {
    return SECTIONS.map((section) => {
      const rows = films.filter((f) => f.section === section.id);
      return rows.length > 0
        ? foldHtml(section.id, section.heading, rows.length, rows.map(filmRowHtml).join(''))
        : '';
    }).join('');
  }
  if (state.view === 1) {
    return dates
      .map((iso) => {
        const rows = now.filter((f) => f.dates.includes(iso));
        if (rows.length === 0) return '';
        const heading = formatDate(iso, { weekday: 'long', month: 'long', day: 'numeric' });
        const body = rows
          .map((film) => {
            const venues = film.theaters
              .map(
                (t) =>
                  `<span class="at"><b>${THEATERS[t]?.name ?? ''}</b> ${showtimes(film, t)}</span>`,
              )
              .join('');
            return pairRowHtml(film, venues);
          })
          .join('');
        return foldHtml(`day${iso}`, heading, rows.length, body, true);
      })
      .join('');
  }
  return near
    .map((theaterIndex) => {
      const theater = THEATERS[theaterIndex];
      if (!theater) return '';
      const rows = now.filter((f) => f.theaters.includes(theaterIndex));
      if (rows.length === 0) return '';
      const heading = `${theater.name}, ${String(theater.miles)} mi`;
      const body = rows
        .map((film) =>
          pairRowHtml(film, `${compactDates(film.dates)}, ${showtimes(film, theaterIndex)}`),
        )
        .join('');
      return foldHtml(`venue${String(theaterIndex)}`, heading, rows.length, body, true);
    })
    .join('');
}

const datesEl = requireEl('#dates', HTMLElement);
const stepperEl = requireEl('#stepper', HTMLElement);
const placeEl = requireEl('#place', HTMLElement);
const sortEl = requireEl('#sort', HTMLElement);
const tablistEl = requireEl('#tabs', HTMLElement);
const copyBtn = requireEl('#copy', HTMLButtonElement);
const statusEl = requireEl('.status', HTMLElement);
const listEl = requireEl('#list', HTMLElement);

datesEl.innerHTML =
  icon('calendar') +
  ['from', 'to']
    .map(
      (key, idx) =>
        `${idx ? '<span>to</span>' : ''}<label class="rm-date"><span></span><input type="date" data-date="${key}" min="${DATES[0] ?? ''}" max="${DATES[6] ?? ''}" aria-label="${idx ? 'To' : 'From'}" value="${DATES[idx ? state.to : state.from] ?? ''}"></label>`,
    )
    .join('');

stepperEl.innerHTML = `<button type="button" data-step="-5" aria-label="Fewer miles">${icon('remove')}</button><output></output><button type="button" data-step="5" aria-label="More miles">${icon('add')}</button>`;
placeEl.innerHTML = `${icon('location')}<input type="text" placeholder="San Antonio" aria-label="Measure from">`;
sortEl.innerHTML = `${icon('sort')}<select aria-label="Sort">${SORTS.map((label, idx) => `<option value="${String(idx)}">${label}</option>`).join('')}</select>${icon('expand')}`;
tablistEl.innerHTML = VIEWS.map(
  (view, idx) =>
    `<button role="tab" type="button" aria-selected="${String(idx === 0)}" tabindex="${idx === 0 ? '0' : '-1'}" aria-controls="list"><span>${view}</span></button>`,
).join('');
copyBtn.innerHTML = `<span class="rm-swap">${icon('copy')}${icon('check')}</span><span class="rm-swap"><span>Copy markdown</span><span aria-hidden="true">Copied</span></span><span class="rm-sr" role="status"></span>`;

for (const menuEl of document.querySelectorAll<HTMLElement>('.rm-menu')) {
  const id = menuEl.dataset['menu'] ?? '';
  const spec = MENUS[id];
  if (!spec) continue;
  const bulk = spec.hasBulk
    ? '<div class="rm-menu-bulk"><button type="button" data-all="1">All</button><button type="button" data-all="">None</button></div>'
    : '';
  const items = spec.items
    .map(
      ([value, label]) =>
        `<label class="rm-checkbox"><input type="checkbox" value="${value}">${icon('check')}${label}</label>`,
    )
    .join('');
  menuEl.innerHTML = `<button type="button" aria-expanded="false"><span></span>${icon('expand')}</button><div class="rm-menu-panel" inert>${bulk}${items}</div>`;
  bindMenu(menuEl);
}

const swapCopy = bindSwapButton(copyBtn, { duration: 1600, doneLabel: 'Copied' });

function syncMenus(): void {
  for (const menuEl of document.querySelectorAll<HTMLElement>('.rm-menu')) {
    const spec = MENUS[menuEl.dataset['menu'] ?? ''];
    if (!spec) continue;
    const summary = menuEl.firstElementChild?.querySelector('span');
    if (summary) summary.textContent = menuSummary(spec);
    for (const input of menuEl.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')) {
      input.checked = state[spec.key].has(input.value);
    }
  }
}

function renderStatus(now: readonly VisibleFilm[], near: readonly number[]): void {
  const seen = new Set(now.flatMap((film) => film.theaters));
  const prefix =
    now.length > 0
      ? `${plural(now.length, 'movie')}, ${plural(seen.size, 'theater')}. `
      : '';
  const warn =
    state.chains.has('Orpheum') &&
    state.to >= 5 &&
    near.some((t) => THEATERS[t]?.chain === 'Orpheum')
      ? `<span class="rm-warning">${icon('warning')}Orpheum has not posted Wednesday showtimes yet.</span>`
      : '';
  statusEl.innerHTML = `<span>${prefix}Listings from Friday 6:10 pm</span>${warn}`;
}

function bindRenderedFolds(): void {
  for (const foldEl of listEl.querySelectorAll<HTMLElement>('.rm-fold')) {
    const id = foldEl.dataset['fold'];
    if (!id) continue;
    bindFold(foldEl, (open) => {
      if (open) state.open.add(id);
      else state.open.delete(id);
    });
  }
}

function render(): void {
  const { films, dates, near } = buildListing();
  const now = films.filter((f) => f.section !== 'coming');
  syncMenus();
  renderStatus(now, near);
  listEl.innerHTML = renderListBody(films, dates, near);
  bindRenderedFolds();
}

bindDateRange(datesEl, {
  format: shortDate,
  onChange: ({ from, to }) => {
    const fromIndex = DATES.indexOf(from);
    const toIndex = DATES.indexOf(to);
    if (fromIndex >= 0) state.from = fromIndex;
    if (toIndex >= 0) state.to = toIndex;
    render();
  },
});

bindStepper(stepperEl, {
  min: 5,
  max: 50,
  step: 5,
  value: state.miles,
  format: (v) => `${String(v)} mi`,
  onChange: (value) => {
    state.miles = value;
    render();
  },
});

bindTabs(tablistEl, {
  onChange: (index) => {
    state.view = index;
    render();
  },
});

const placeInput = requireEl('#place input', HTMLInputElement);
placeInput.addEventListener('input', () => {
  state.place = placeInput.value;
  if (listEl.querySelector('.rm-empty')) render();
});

const sortSelect = requireEl('#sort select', HTMLSelectElement);
sortSelect.addEventListener('change', () => {
  state.sort = Number(sortSelect.value);
  render();
});

copyBtn.addEventListener('click', () => {
  const text = buildMarkdown(buildListing().films);
  void navigator.clipboard.writeText(text).catch(() => undefined);
  swapCopy.trigger();
});

function handleBulkClick(bulkBtn: HTMLButtonElement): void {
  const menuEl = bulkBtn.closest<HTMLElement>('.rm-menu');
  const spec = MENUS[menuEl?.dataset['menu'] ?? ''];
  if (!spec) return;
  state[spec.key] = new Set(
    bulkBtn.dataset['all'] ? spec.items.map(([id]) => id) : [],
  );
  render();
}

function handleRowToggle(rowBtn: HTMLButtonElement): void {
  const id = rowBtn.dataset['id'];
  if (!id) return;
  const topBefore = rowBtn.getBoundingClientRect().top;
  if (state.expanded.has(id)) state.expanded.delete(id);
  else state.expanded.add(id);
  render();
  const replacement = listEl.querySelector<HTMLButtonElement>(`[data-id="${id}"]`);
  if (!replacement) return;
  replacement.focus({ preventScroll: true });
  window.scrollBy(0, replacement.getBoundingClientRect().top - topBefore);
}

document.addEventListener('click', (event) => {
  const target = event.target as Element | null;
  const bulkBtn = target?.closest<HTMLButtonElement>('[data-all]');
  if (bulkBtn) {
    handleBulkClick(bulkBtn);
    return;
  }
  const rowBtn = target?.closest<HTMLButtonElement>('[data-id]');
  if (rowBtn) handleRowToggle(rowBtn);
});

document.addEventListener('change', (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.type !== 'checkbox') return;
  const menuEl = input.closest<HTMLElement>('.rm-menu');
  const spec = MENUS[menuEl?.dataset['menu'] ?? ''];
  if (!spec) return;
  if (input.checked) state[spec.key].add(input.value);
  else state[spec.key].delete(input.value);
  render();
});

render();
