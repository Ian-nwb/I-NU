/**
 * What a phone shows. For lessons in which the code makes a screen that cannot run in here: Android, Flutter, mockups.
 * Every part is a small piece of HTML, the looks are in theme.css under .phone.
 */
import type { Block, Screen } from './types.ts';

/** Icons may stand wherever text may stand. */
const safe = (s: string): string => (s.startsWith('<svg') ? s : s.replace(/&/g, '&amp;').replace(/</g, '&lt;'));
/** One phone. */
export const phone = (...parts: string[]): Block => ({ b: 'phone', screens: [{ html: parts.join('') }] });
/** Two or three next to each other, each with a line below it. */
export const phones = (...screens: (Screen | [name: string, ...parts: string[]])[]): Block => ({ b: 'phone', screens: screens.map((s) => (Array.isArray(s) ? { name: s[0], html: s.slice(1).join('') } : s)) });
/** A screen drawn with a pencil: a wireframe. For phones(). */
export const sketch = (name: string, ...parts: string[]): Screen => ({ name, html: parts.join(''), sketch: true });

/** The bar at the top. */
export const bar = (title: string, right = ''): string => `<header><b>${safe(title)}</b><i>${safe(right)}</i></header>`;
/** Text. cls: big, small, mid (centered), red, gray. */
export const tx = (t: string, cls = ''): string => `<p class="${cls}">${safe(t)}</p>`;
/** A button. cls: line, red, off, wide. */
export const btn = (t: string, cls = ''): string => `<button tabindex="-1" type="button" class="${cls}">${safe(t)}</button>`;
/** A field to type in, with a complaint below it if something is wrong. */
export const field = (label: string, value = '', wrong = ''): string => `<label class="${wrong ? 'bad' : ''}"><small>${safe(label)}</small><span>${safe(value) || '&nbsp;'}</span></label>${wrong ? `<p class="small red">${safe(wrong)}</p>` : ''}`;
/** A line in a list: title, small text, something on the right. */
export const item = (title: string, sub = '', right = ''): string => `<div class="item"><div><b>${safe(title)}</b>${sub ? `<small>${safe(sub)}</small>` : ''}</div><i>${safe(right)}</i></div>`;
export const card = (...inner: string[]): string => `<div class="card">${inner.join('')}</div>`;
/** Next to each other. cls: between, even, mid. */
export const across = (cls: string, ...inner: string[]): string => `<div class="across ${cls}">${inner.join('')}</div>`;
/** The round button at the bottom right. */
export const fab = (t = '+'): string => `<div class="fab">${safe(t)}</div>`;
/** The bar at the bottom. `on` is the one that is open. */
export const tabs = (on: number, ...names: (string | [svg: string, name: string])[]): string => `<footer>${names.map((n, i) => `<span class="${i === on ? 'on' : ''}">${typeof n === 'string' ? safe(n) : `${n[0]}${safe(n[1])}`}</span>`).join('')}</footer>`;
export const check = (t: string, on: boolean): string => `<div class="check ${on ? 'on' : ''}"><i>${on ? '✓' : ''}</i>${safe(t)}</div>`;
export const wait = (t = ''): string => `<div class="wait"><i></i>${t ? `<small>${safe(t)}</small>` : ''}</div>`;
/** A message at the bottom that goes away by itself. */
export const snack = (t: string): string => `<div class="snack">${safe(t)}</div>`;
/** A colored box, to show where something lies. cls: a blue, r red, g gold, s gray. */
export const box = (t: string, cls = 'a', h = 34, w = ''): string => `<div class="box ${cls}" style="height:${h}px${w ? `;width:${w}` : ''}">${safe(t)}</div>`;

/** What Flutter draws while you are developing when something is too wide. */
export const stripes = (t: string): string => `<div class="stripes"><p>${safe(t)}</p><i></i></div>`;

/** Small icons, drawn for this app. */
const ICONS = {
  bus: '<rect x="4" y="3.5" width="16" height="14" rx="2.5"/><path d="M4 11.5h16M8 17.5V20M16 17.5V20"/>',
  home: '<path d="M3 11.5 12 4l9 7.5M6 9.5V20h12V9.5"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
  add: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5 9.5 17 19 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  trash: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
  star: '<path d="m12 3.5 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9L6.7 20l1.1-6L3.4 9.8l6-.8Z"/>',
  heart: '<path d="M12 20S4 15 4 9.2C4 6.5 6 5 8 5c1.8 0 3.2 1 4 2.5C12.8 6 14.2 5 16 5c2 0 4 1.5 4 4.2C20 15 12 20 12 20Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  cart: '<path d="M3 4.5h2.5L8 15.5h10L20.5 8H6.3"/><circle cx="9.5" cy="19.5" r="1.2"/><circle cx="16.5" cy="19.5" r="1.2"/>',
  pencil: '<path d="M5 19l1-4L16 5l3 3L9 18Z"/>',
  bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 1.5h-15ZM10 21h4"/>',
  camera: '<rect x="3.5" y="7" width="17" height="12" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8.5 7 10 4.5h4L15.5 7"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15 12 21 12 21Z"/><circle cx="12" cy="10" r="2.3"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5 7.5 7.5 0 1 0 19 14.5Z"/>',
  water: '<path d="M12 3.5S6 10 6 14.5a6 6 0 0 0 12 0C18 10 12 3.5 12 3.5Z"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5ZM12 6.5v13"/>',
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="m8 11 3-3h3l2 3h3M12.5 8 11 14l3.5 3v4M11 14l-1 3-3 3.5"/>',
} as const;
/** cls: big, mid (in the middle of the page), red, gray. */
export const icon = (name: keyof typeof ICONS, cls = ''): string => `<svg class="icon ${cls}" viewBox="0 0 24 24">${ICONS[name]}</svg>`;
