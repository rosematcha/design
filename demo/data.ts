// Fictional films and venues ported from the film page study.
interface Theater {
  readonly name: string;
  readonly chain: string;
  readonly miles: number;
}

interface SectionDef {
  readonly id: string;
  readonly heading: string;
  readonly openByDefault: boolean;
}

interface FilmRecord {
  readonly i: number;
  readonly title: string;
  readonly section: string;
  readonly notes: string;
  readonly theaters: readonly number[];
  readonly dates: readonly number[];
  readonly links: readonly string[];
}

export const THEATERS: readonly Theater[] = [
  { name: 'Lantern Southtown', chain: 'Lantern', miles: 2.1 },
  { name: 'Rialto Picture House', chain: 'Independent', miles: 3.4 },
  { name: 'Orpheum 14', chain: 'Orpheum', miles: 6.8 },
  { name: 'Bijou Northside', chain: 'Bijou', miles: 9.2 },
  { name: 'Orpheum Crossroads', chain: 'Orpheum', miles: 12.5 },
  { name: 'Starlite Drive-In', chain: 'Independent', miles: 14 },
  { name: 'Bijou Stone Ridge', chain: 'Bijou', miles: 18.3 },
];

export const CHAINS: readonly string[] = [
  'Lantern',
  'Orpheum',
  'Bijou',
  'Independent',
];

export const DATES: readonly string[] = [
  '2026-12-18',
  '2026-12-19',
  '2026-12-20',
  '2026-12-21',
  '2026-12-22',
  '2026-12-23',
  '2026-12-24',
];

export const SECTIONS: readonly SectionDef[] = [
  { id: 'opens', heading: 'Opens this week', openByDefault: true },
  { id: 'last', heading: 'Last chance', openByDefault: true },
  { id: 'events', heading: 'Special screenings and events', openByDefault: true },
  { id: 'free', heading: 'Free screenings', openByDefault: true },
  { id: 'main', heading: 'Everything else', openByDefault: false },
  { id: 'coming', heading: 'Coming soon', openByDefault: false },
];

const ALL_DAYS: readonly number[] = [0, 1, 2, 3, 4, 5, 6];

type RawFilm = readonly [
  title: string,
  section: string,
  notes: string,
  theaters: readonly number[],
  dates: readonly number[],
  links?: readonly string[],
];

const RAW_FILMS: readonly RawFilm[] = [
  ['The Salt Year', 'opens', 'Opens Friday · 70MM at Rialto', [1, 2, 3], ALL_DAYS],
  ['Paper Lanterns', 'opens', 'Opens Friday', [0, 2, 3, 4], ALL_DAYS],
  ['Low Tide Radio', 'opens', 'Opens Wednesday', [2, 4], [5, 6]],
  ['Every Other Sunday', 'last', 'Last theater · ends Thursday', [1], ALL_DAYS],
  ['Glass Orchard', 'last', 'Down to 2 theaters · ends Monday', [0, 3], [0, 1, 2, 3]],
  ['Northbound (1974)', 'events', 'One night · 35MM · Tuesday 7:30p', [1], [4]],
  [
    'The Quiet Engine: Director’s Cut',
    'events',
    'Two nights · Q&A Saturday',
    [0, 2],
    [1, 2],
    ['Lantern', 'Orpheum'],
  ],
  ['Midnight Matinee: Signal Lost', 'events', 'One night · Saturday 11:59p', [0], [1]],
  ['A Field in Winter', 'free', 'Free · Sunday 2:00p', [1], [2]],
  ['Harbor Lights', 'main', '', [0, 2, 3, 4, 6], ALL_DAYS],
  ['Copperhead Road Trip', 'main', '', [2, 3, 4, 5, 6], ALL_DAYS],
  ['Small Hours', 'main', 'IMAX at Orpheum 14', [0, 2, 4], ALL_DAYS],
  ['The Long Arithmetic', 'main', '', [2, 3, 4, 6], ALL_DAYS],
  ['Tin Comet', 'main', 'Open captions Sunday at Bijou Northside', [2, 3, 4], ALL_DAYS],
  ['Second Winter', 'coming', 'Opens December 25', [0, 2, 3, 4], []],
  ['Marrow & Gold', 'coming', 'Opens December 25 · IMAX', [2, 4], []],
];

export const FILMS: readonly FilmRecord[] = RAW_FILMS.map(
  ([title, section, notes, theaters, dates, links], i) => ({
    i,
    title,
    section,
    notes,
    theaters,
    dates,
    links: links ?? [],
  }),
);

const SLOTS = [
  '1:10p',
  '4:05p',
  '7:00p',
  '9:45p',
  '11:20a',
  '2:30p',
  '5:15p',
  '8:10p',
] as const;

function clockMinutes(slot: string): number {
  const [h = 0, m = 0] = slot.slice(0, -1).split(':').map(Number);
  return ((h % 12) + (slot.endsWith('p') ? 12 : 0)) * 60 + m;
}

export function showtimes(film: { i: number; notes: string; dates: readonly string[] }, theater: number): string {
  const fixed = /\d+:\d\d[ap]/.exec(film.notes);
  if (fixed) return fixed[0];
  const count = film.dates.length < 3 ? 1 : theater % 2 ? 2 : 3;
  return Array.from(
    { length: count },
    (_, k) => SLOTS[(film.i * 3 + theater + k * 2) % SLOTS.length] ?? '7:00p',
  )
    .sort((a, b) => clockMinutes(a) - clockMinutes(b))
    .join(', ');
}

export function formatDate(iso: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(`${iso}T12:00`).toLocaleDateString('en-US', options);
}

export function plural(count: number, word: string): string {
  return `${String(count)} ${word}${count === 1 ? '' : 's'}`;
}

export function compactDates(dates: readonly string[]): string {
  let lastMonth = '';
  return dates
    .map((iso) => {
      const month = formatDate(iso, { month: 'short' });
      const day = String(Number(iso.slice(8)));
      const label = month === lastMonth ? day : `${month} ${day}`;
      lastMonth = month;
      return label;
    })
    .join(', ');
}
