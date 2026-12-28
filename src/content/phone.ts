/**
 * What a phone shows. For lessons in which the code makes a screen that cannot run in here: Android, Flutter, mockups.
 * Every part is a small piece of HTML, the looks are in theme.css under .phone.
 */
import type { Block, Screen } from './types.ts';

const safe = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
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
export const tabs = (on: number, ...names: string[]): string => `<footer>${names.map((n, i) => `<span class="${i === on ? 'on' : ''}">${safe(n)}</span>`).join('')}</footer>`;
export const check = (t: string, on: boolean): string => `<div class="check ${on ? 'on' : ''}"><i>${on ? '✓' : ''}</i>${safe(t)}</div>`;
export const wait = (t = ''): string => `<div class="wait"><i></i>${t ? `<small>${safe(t)}</small>` : ''}</div>`;
/** A message at the bottom that goes away by itself. */
export const snack = (t: string): string => `<div class="snack">${safe(t)}</div>`;
/** A colored box, to show where something lies. cls: a blue, r red, g gold, s gray. */
export const box = (t: string, cls = 'a', h = 34, w = ''): string => `<div class="box ${cls}" style="height:${h}px${w ? `;width:${w}` : ''}">${safe(t)}</div>`;
