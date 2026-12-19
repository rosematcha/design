export const ICON_PATHS = {
  // Original 12 Arc icons (arc/icons.js)
  check: 'M3 12Q6 14 8 17Q9 19 10 17Q15 9 21 5',
  bookmark:
    'M5 20Q4 12 5 6Q5.5 3 9 3H15Q19 3 19 7V20Q19 21 18 20L13 17Q12 16 11 17L6 20Q5 21 5 20Z',
  copy: 'M8 12Q8 8 12 8H17Q21 8 21 12V17Q21 21 17 21H12Q8 21 8 17Z M3.5 15Q3 12 3 8Q3 3 8 3Q12 3 15 3.5',
  favorite: 'M12 20C-5 11 4-2 12 8C19-2 29 10 12 20Z',
  add: 'M4 13Q10 11 20 12M12 4Q11 11 12.5 20',
  close: 'M5 5Q13 12 19 19M19 5Q11 11 5 19',
  next: 'M3 14Q10 11 21 12M14 5Q18 8 21 12Q17 15 14 19',
  expand: 'M4 9Q8 12 11 16Q12 17 13 16Q17 11 20 8',
  search: 'M17 10C17 1 4 0 3 10C2 19 17 20 17 10Z M15 15Q18 17 21 21',
  edit: 'M3 21L5 15L16 4C19 1 23 5 20 8L9 19Z M14 6Q15 9 18 10',
  retry: 'M4 10C7-1 23 2 20 14Q17 24 5 17M3 4Q3 8 4 10Q7 10 10 9',
  download:
    'M12 3Q11 10 12 15M6 10Q9 12 12 15Q15 11 18 9M4 17Q4 21 9 21H15Q20 21 20 17',

  // Navigation (arc-more)
  home: 'M3 11Q8 7 12 3Q16 7 21 11M5 10Q4.5 16 5 19Q5 21 8 21H16Q19 21 19 18Q19.5 14 19 10M9.5 21Q9.3 19 9.5 17Q9.5 14.5 12 14.5Q14.5 14.5 14.5 17Q14.7 19 14.5 21',
  back: 'M21 14Q14 11 3 12M10 5Q6 8 3 12Q7 15 10 19',
  collapse: 'M4 15Q8 12 11 8Q12 7 13 8Q17 13 20 16',
  menu: 'M4 6Q11 5 20 6M4 12.5Q12 11.5 20 12M4 18Q13 19 20 18',
  more: 'M4.5 12.4Q5 11.6 5.6 12M11.5 12Q12 11.3 12.6 11.8M18.4 12.4Q19 11.6 19.5 12.1',
  external:
    'M10 5.5Q4.5 5 4.5 9.5V15Q4.5 19.5 9 19.5H14.5Q19 19.5 18.5 14M15 3.5Q18.5 3 20.5 3.5Q21 5.5 20.5 9M20 4Q15 8 11 13',
  'sign-out':
    'M10 4H8Q4 4 4 8V16Q4 20 8 20H10M10 12.5Q15 11.5 21 12M17 8Q19 10 21 12Q19 14 17 16',

  // Organization (arc-more, including Sort and Calendar from optical)
  folder:
    'M3 8Q3 4 7 4H9Q11 4 12 6Q12.5 7 14 7H17Q21 7 21 11V15Q21 19 17 19H7Q3 19 3 15Z',
  tag: 'M3 5Q3 3 5 3H11Q12.5 3 13.5 4L20 11Q22 13 20 15L15 20Q13 22 11 20L4 13.5Q3 12.5 3 11ZM7.8 8.2Q8.2 7.6 8.6 8',
  filter: 'M3 6Q12 5 21 6M6 12Q12 11.5 18 12.5M9.5 18Q12 17.5 14.5 18',
  sort: 'M7 4Q6.5 12 7 20M3 16Q5 18 7 20Q9 18 11 16M17 20Q17.5 12 17 4M13 8Q15 6 17 4Q19 6 21 8',
  list: 'M4.2 6.2Q4.5 5.7 4.9 6M9 6Q14 5.5 20 6M4.2 12.2Q4.5 11.7 4.9 12M9 12Q15 12.5 20 12M4.2 18.2Q4.5 17.7 4.9 18M9 18Q14 17.5 20 18',
  grid: 'M3 5Q3 3 5 3H8Q10 3 10 5V8Q10 10 8 10H5Q3 10 3 8ZM14 5Q14 3 16 3H19Q21 3 21 5V8Q21 10 19 10H16Q14 10 14 8ZM3 16Q3 14 5 14H8Q10 14 10 16V19Q10 21 8 21H5Q3 21 3 19ZM14 16Q14 14 16 14H19Q21 14 21 16V19Q21 21 19 21H16Q14 21 14 19Z',
  calendar:
    'M3 9Q3 5 7 5H17Q21 5 21 9V17Q21 21 17 21H7Q3 21 3 17ZM3.5 10.5Q12 9.5 20.5 10.5M8 3Q7.7 5 8 6.5M16 3Q16.3 5 16 6.5',
  location: 'M12 21Q5 14 5 9.5C5 1 19 1 19 9.5Q19 14 12 21ZM11.6 9.7Q12 9.1 12.5 9.5',
  archive:
    'M3 5.5Q3 4 5 4H19Q21 4 21 5.5V7.5Q21 9 19 9H5Q3 9 3 7.5ZM5 9Q4.5 14 5 17Q5 20 8 20H16Q19 20 19 17Q19.5 14 19 9M10 13.5Q12 13 14 13.5',

  // Settings (arc-more)
  settings: 'M3 7Q12 6 21 7M9 4Q8.6 7 9 10M3 17Q12 18 21 17M15 14Q15.4 17 15 20',
  user: 'M16 7C16 1.5 8 2 8 7C8 12.5 16 12 16 7ZM4 21Q4 16 12 16Q20 16 20 21',
  lock: 'M5 13Q5 10 8 10H16Q19 10 19 13V18Q19 21 16 21H8Q5 21 5 18ZM8 10Q7 3 12 3Q17 3 16 10M12 14.5Q11.7 15.5 12 16.5',
  bell: 'M5 17Q7 14 7 10C7 1.5 17 1.5 17 10Q17 14 19 17Q12 18 5 17ZM10 20.5Q12 21.5 14 20.5',
  show: 'M2.5 12Q7 5 12 5Q17 5 21.5 12Q17 19 12 19Q7 19 2.5 12ZM14.5 12C14.5 8.7 9.5 8.7 9.5 12C9.5 15.3 14.5 15.3 14.5 12Z',
  moon: 'M20 14Q13 16 10 11Q8 7 10.5 3.5Q3 5 3.5 12.5Q4.5 20.5 12 20.5Q18 20.5 20 14Z',

  // Status (arc-more, using film/study.html's newer dot coordinate on info)
  info: 'M21 12C21 0 3.5 0 3 12C2.5 24 21 24 21 12ZM12 11Q11.7 14 12 16.5M11.8 7.6Q12 7.2 12.3 7.5',
  warning:
    'M12 3.5Q13 3.5 14 5.5L21 17.5Q22 20 19.5 20H4.5Q2 20 3 17.5L10 5.5Q11 3.5 12 3.5ZM12 8.5Q11.7 10.5 12 12.5M11.8 16Q12 15.6 12.3 15.9',
  help: 'M21 12C21 0 3.5 0 3 12C2.5 24 21 24 21 12ZM9 9.5Q9 7 12 7Q15 7 15 9.5Q15 11 12 12.5V13.5M11.8 17Q12 16.6 12.3 16.9',
  clock: 'M21 12C21 0 3.5 0 3 12C2.5 24 21 24 21 12ZM12 7Q11.7 10 12 12.5Q14 13.5 16 15',
  comment:
    'M4 9Q4 4 9 4H15Q20 4 20 9V12Q20 17 15 17H11Q8 19 5 21Q6 18.5 6.5 16Q4 15 4 12Z',

  // Actions (arc-more, including Remove and Star from optical)
  remove: 'M4 12.5Q11 11 20 12',
  trash:
    'M4 7Q12 6 20 7M9 6.5Q9 3 12 3Q15 3 15 6.5M6 7Q6 14 7 18.5Q7.5 21 10 21H14Q16.5 21 17 18.5Q18 14 18 7',
  upload:
    'M12 16Q11 9 12 3M6 9Q9 6 12 3Q15 6 18 9M4 17Q4 21 9 21H15Q20 21 20 17',
  share: 'M14 4Q18 7 21 10Q18 13 14 16M21 10Q13 9.5 9 10Q3 11 3 19',
  send: 'M21 3Q11 6 3 10.5Q7 12.5 10 14Q11.5 17 13.5 21Q18 12 21 3ZM10 14Q15 9 21 3',
  link: 'M11 6.5L12.5 5Q15.5 2.5 18.5 5.5Q21.5 8.5 19 11.5L17.5 13M13 17.5L11.5 19Q8.5 21.5 5.5 18.5Q2.5 15.5 5 12.5L6.5 11M9 15Q12.5 12.5 15 9',
  mail: 'M3 9Q3 5 7 5H17Q21 5 21 9V15Q21 19 17 19H7Q3 19 3 15ZM4 8Q8 11 11 13Q12 13.7 13 13Q16 11 20 8',
  star: 'M12 3Q13.5 7 15 9Q18.5 9.5 21 10Q18.5 12.5 16.5 14.5Q17 18 17.5 21Q14.5 19.5 12 18Q9.5 19.5 6.5 21Q7 18 7.5 14.5Q5.5 12.5 3 10Q5.5 9.5 9 9Q10.5 7 12 3Z',
  play: 'M7 5Q6.5 12 7 19Q7 21 9 20Q14 17 19 13.5Q21 12 19 10.5Q14 7 9 4Q7 3 7 5Z',
} as const;

export type IconName = keyof typeof ICON_PATHS;

export interface IconOptions {
  active?: boolean;
  label?: string;
  className?: string;
}

function escapeAttr(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
}

export function icon(name: IconName, options: IconOptions = {}): string {
  const fill = options.active ? 'currentColor' : 'none';
  const a11y = options.label
    ? `role="img" aria-label="${escapeAttr(options.label)}"`
    : 'aria-hidden="true"';
  const cls = options.className ? ` class="${escapeAttr(options.className)}"` : '';
  return `<svg ${a11y}${cls} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.325" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" fill="${fill}" d="${ICON_PATHS[name]}"/></svg>`;
}
