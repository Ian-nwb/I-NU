/** Every subject has a notebook of its own: a color, a pattern, and a sign on the front. */
type Kind = 'dots' | 'grid' | 'stripes' | 'waves' | 'zigzag' | 'rings' | 'triangles' | 'plus' | 'bricks' | 'scales' | 'checks' | 'circuit' | 'stars' | 'rays' | 'bits' | 'leaves';

const P: Record<Kind, [w: number, h: number, body: string]> = {
  dots: [18, 18, '<circle cx="4.5" cy="4.5" r="2.2"/><circle cx="13.5" cy="13.5" r="2.2"/>'],
  grid: [16, 16, '<path d="M0 .5H16M.5 0V16" stroke-width="1.2"/>'],
  stripes: [16, 16, '<path d="M-4 12L12-4M0 24L24 0" stroke-width="4"/>'],
  waves: [40, 14, '<path d="M0 7C6-1 14-1 20 7S34 15 40 7" stroke-width="2.4"/>'],
  zigzag: [20, 14, '<path d="M0 11L10 3L20 11" stroke-width="2.6"/>'],
  rings: [34, 34, '<circle cx="17" cy="17" r="12" stroke-width="2.4"/><circle cx="17" cy="17" r="5" stroke-width="2.4"/>'],
  triangles: [26, 24, '<path d="M4 18L10 7L16 18ZM17 6L23 6L20 12Z" fill="#fff" stroke="none"/>'],
  plus: [22, 22, '<path d="M5.5 2V9M2 5.5H9M16.5 13V20M13 16.5H20" stroke-width="2.4"/>'],
  bricks: [32, 16, '<path d="M0 .8H32M0 8.8H32M8 .8V8.8M24 8.8V16" stroke-width="1.6"/>'],
  scales: [24, 12, '<path d="M0 0A12 12 0 0 0 24 0M-12 6A12 12 0 0 0 12 6A12 12 0 0 0 36 6" stroke-width="1.6"/>'],
  checks: [24, 24, '<path d="M0 0H12V12H0ZM12 12H24V24H12Z" fill="#fff" stroke="none"/>'],
  circuit: [44, 44, '<path d="M0 10H14L22 18V44M44 30H32L26 24V0M8 44V30" stroke-width="2"/><circle cx="8" cy="27" r="3" stroke-width="2"/><circle cx="36" cy="10" r="3" stroke-width="2"/><path d="M36 13V20" stroke-width="2"/>'],
  stars: [36, 36, '<path d="M9 3L10.8 7.2L15.4 7.6L12 10.6L13 15L9 12.6L5 15L6 10.6L2.6 7.6L7.2 7.2Z" fill="#fff" stroke="none"/><circle cx="26" cy="26" r="2.2" fill="#fff" stroke="none"/>'],
  rays: [120, 120, '<path d="M60 60L48-20H72ZM60 60L148 48V72ZM60 60L72 140H48ZM60 60L-28 72V48ZM60 60L110-22L136 2ZM60 60L142 110L118 136ZM60 60L10 142L-16 118ZM60 60L-22 10L2-16Z" fill="#fff" stroke="none"/>'],
  bits: [40, 32, '<path d="M5 4V12M13 4H19V12H13ZM27 4V12M35 4V12M2 20H8V28H2ZM16 20V28M24 20V28M31 20H37V28H31Z" stroke-width="2"/>'],
  leaves: [36, 36, '<path d="M6 16C6 8 12 4 18 4C18 12 14 16 6 16ZM22 34C22 26 28 22 34 22C34 30 30 34 22 34Z" fill="#fff" stroke="none"/>'],
};
const uri = (kind: Kind, strong: number): string => {
  const [w, h, body] = P[kind];
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g fill="none" stroke="#fff" opacity="${strong}">${body}</g></svg>`)}")`;
};

const BLUE = '#2a4ba8';
const MAROON = '#8a1a2e';
const TEAL = '#0f7268';
const VIOLET = '#5e429f';
const ORANGE = '#c24e14';
const PINK = '#c0326a';
const GREEN = '#3a7527';
const SKY = '#1f78b4';
const INK = '#2f3558';
const BROWN = '#7f4d2c';
const RED = '#b8263c';
const MUD = '#8a6a00';

const BOOK: Record<string, [color: string, kind: Kind, icon: string]> = {
  fop: [BLUE, 'grid', 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14'],
  itc: [TEAL, 'bits', 'M7 7h10v10H7zM10 10h4v4h-4zM9 7V3M12 7V3M15 7V3M9 21v-4M12 21v-4M15 21v-4M7 9H3M7 12H3M7 15H3M21 9h-4M21 12h-4M21 15h-4'],
  hsp: [ORANGE, 'plus', 'M14.5 9.5L20 4M12.5 8.5l3 3-9 9a2.1 2.1 0 0 1-3-3zM18 2.5L21.5 6'],
  ipr: [VIOLET, 'stripes', 'M6 3h9l4 4v14H6zM15 3v4h4M10.8 11.5l-2.3 3 2.3 3M14.2 11.5l2.3 3-2.3 3'],
  git: [RED, 'leaves', 'M6 7.6a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6zM6 21a2.3 2.3 0 1 0 0-4.6A2.3 2.3 0 0 0 6 21zM18 10.1a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6zM6 7.6v8.8M18 10.1c0 4.4-6.5 3.4-10.4 6.6'],
  dis: [PINK, 'rings', 'M9 17.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM15 17.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11z'],
  oop: [MAROON, 'checks', 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9'],
  dsa: [GREEN, 'leaves', 'M12 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM3.5 21.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 21.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM10.7 6L7.3 10.4M13.3 6l3.4 4.4M5.2 13.8l-1 3.8M7 13.8l1.3 3.8'],
  plt: [INK, 'circuit', 'M3 4h18v16H3zM7 9l3 3-3 3M12.5 15H17'],
  ite: [RED, 'waves', 'M7 2.5h10v19H7zM11 18.5h2M12 14c-3-2-3.6-3.2-2.8-4.4.8-1.1 2.2-.7 2.8.3.6-1 2-1.4 2.8-.3.8 1.2.2 2.4-2.8 4.4z'],
  ifm: [SKY, 'grid', 'M3 5h18v14H3zM3 10h18M3 14.5h18M9 5v14'],
  spi: [BROWN, 'scales', 'M12 3v18M7 21h10M4 7h16M4 7l-2.5 6h5zM20 7l-2.5 6h5zM1.5 13a2.5 2.5 0 0 0 5 0M17.5 13a2.5 2.5 0 0 0 5 0'],
  ade: [GREEN, 'dots', 'M7 2.5h10v19H7zM10.5 8.5v7l5-3.5z'],
  coa: [VIOLET, 'bits', 'M5 5h6a7 7 0 0 1 0 14H5zM2 9h3M2 15h3M18 12h4'],
  os: [PINK, 'checks', 'M12 2.8v8.4M7.4 5.8a8.2 8.2 0 1 0 9.2 0'],
  dbs: [BLUE, 'waves', 'M4 6c0-4 16-4 16 0v12c0 4-16 4-16 0zM4 6c0 4 16 4 16 0M4 12c0 4 16 4 16 0'],
  ne1: [TEAL, 'circuit', 'M9 3h6v5H9zM2.5 16h6v5h-6zM15.5 16h6v5h-6zM12 8v4M5.5 16v-4h13v4'],
  wst: [ORANGE, 'zigzag', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3.5 3 3.5 15 0 18M12 3c-3.5 3-3.5 15 0 18'],
  qua: [MUD, 'dots', 'M3 19h18M3 17c5 0 5-11 9-11s4 11 9 11M12 6v13'],
  mm1: [PINK, 'stars', 'M12 3a9 9 0 1 0 0 18c1.6 0 2-1 1.6-2.2-.5-1.5.3-2.6 1.9-2.6H18a3 3 0 0 0 3-3C21 7 17 3 12 3zM7.5 11.5h.01M10.5 7.5h.01M15 7.8h.01'],
  ne2: [SKY, 'rings', 'M3 13h18v6H3zM7 16h.01M10 16h.01M17 13V7.5M14 9.5a4 4 0 0 1 6 0M12.2 7a7 7 0 0 1 9.6 0'],
  sia: [RED, 'bricks', 'M4 8h4.6a2.2 2.2 0 1 1 3.8 0H17v4.6a2.2 2.2 0 1 1 0 3.8V21H4z'],
  aip: [TEAL, 'stars', 'M3.5 4h17v12.5H11l-5 4v-4H3.5zM12 6.3l1.2 2.7 2.8 1.2-2.8 1.2L12 14.1l-1.2-2.7L8 10.2 10.8 9z'],
  ipt: [MUD, 'zigzag', 'M9 3C6 3 7 7 7 9s-1 3-3 3c2 0 3 1 3 3s-1 6 2 6M15 3c3 0 2 4 2 6s1 3 3 3c-2 0-3 1-3 3s1 6-2 6'],
  pjm: [INK, 'stripes', 'M3 4v16h18M7 7h7M10 11h8M8 15h5'],
  sad: [GREEN, 'grid', 'M8 3h8v5H8zM12 8v3M12 11l5 4-5 4-5-4zM17 15h4v5'],
  ia1: [MAROON, 'scales', 'M12 3l8 3v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5'],
  hci: [ORANGE, 'triangles', 'M9 11V5a1.5 1.5 0 0 1 3 0v5l5.5 1.2a2 2 0 0 1 1.5 2.3L18 19a3 3 0 0 1-3 2.5h-2.5a4 4 0 0 1-3-1.5L5.5 15c-1-1.5 1-2.6 2-1.6L9 15'],
  mm2: [VIOLET, 'triangles', 'M12 3l9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5'],
  mo1: [SKY, 'checks', 'M7 2.5h10v19H7zM9.5 6h5M9.5 9h2v2h-2zM12.5 13h2v2h-2zM11 18.5h2'],
  ia2: [INK, 'zigzag', 'M8 8a4 4 0 0 1 8 0M7 8h10v6a5 5 0 0 1-10 0zM12 8v11M3 6l4 3M21 6l-4 3M3 13h4M17 13h4M4 20l4-3M20 20l-4-3'],
  we1: [SKY, 'rays', 'M3 4h18v16H3zM3 8h18M6 11h5v6H6zM14 11h4M14 14h4M14 17h2'],
  sam: [TEAL, 'bricks', 'M4 3h16v7H4zM4 14h16v7H4zM7.5 6.5h.01M7.5 17.5h.01M11 6.5h6M11 17.5h6'],
  mo2: [BLUE, 'stars', 'M5 2.5h9v19H5zM8.5 18.5h2M17.5 14.5a2.6 2.6 0 0 0 0-5.2 3.2 3.2 0 0 0-6 .9A2.2 2.2 0 0 0 12 14.5z'],
  we2: [BROWN, 'circuit', 'M4 4h16v6H4zM11 14H4v6h6M7.5 7h.01M16 12l-3.5 5H17l-2 4.5'],
  cap: ['#1c2440', 'rays', 'M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5'],
};
export const colorOf = (id: string): string => BOOK[id]![0];
export const iconOf = (id: string): string => BOOK[id]![2];
export const paperOf = (id: string, strong = 0.16): { backgroundColor: string; backgroundImage: string } => {
  const [backgroundColor, kind] = BOOK[id]!;
  return { backgroundColor, backgroundImage: uri(kind, strong) };
};
