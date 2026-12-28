/**
 * Things to play with in a lesson. A toy is a tiny web page of its own: some controls, a place to draw, and a function
 * `draw()` that runs at the start and after every change.
 *
 *   toy('Move the slider.', `<canvas id="c"></canvas>${slide('n', 'Size', 1, 9, 3)}`, `draw = () => { const [g, w, h] = fit($('#c'), 160); … v('n') … }`)
 *
 * In its code: `v(id)` is the number of a slider or of the pressed button, `$` and `$$` find elements, `color('ink')` is
 * a color of the app, `fit(canvas, height)` gives a sharp canvas of the full width.
 */
import type { Block } from '../types.ts';

export const toy = (task: string, html: string, js: string, css?: string): Block => ({ b: 'toy', task, html, js, css });
/** A slider. With `names`, words stand there instead of numbers. */
export const slide = (id: string, name: string, from: number, to: number, at: number, unit = '', step = 1): string => `<label class="s">${name}<input type="range" id="${id}" min="${from}" max="${to}" step="${step}" value="${at}" data-unit="${unit}"><output></output></label>`;
export const words = (id: string, name: string, names: string[], at = 0): string => `<label class="s">${name}<input type="range" id="${id}" min="0" max="${names.length - 1}" value="${at}" data-names="${names.join('|')}"><output></output></label>`;
/** A row of buttons, one of them is pressed. */
export const choose = (id: string, names: string[], at = 0): string => `<div class="bar pick" id="${id}" data-on="${at}">${names.map((n, i) => `<button type="button" data-i="${i}" aria-pressed="${i === at}">${n}</button>`).join('')}</div>`;
