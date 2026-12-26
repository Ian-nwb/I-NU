/**
 * The icon: Inu with his cap, on blue and maroon. Drawn once in src/ui/crest.ts, and turned here into
 * a picture for the web and into the drawing format of Android.
 */
import { BLUE, GOLD, head, MAROON } from '../src/ui/crest.ts';

const SIZE = 108;
/** Fits him into the circle that every phone leaves of an icon. */
const K = 0.352;
const X = SIZE / 2 - 120 * K;
const Y = SIZE / 2 - 115.5 * K;

export const iconSvg = (inset = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${inset} ${inset} ${SIZE - 2 * inset} ${SIZE - 2 * inset}"><rect width="54" height="108" fill="${BLUE}"/><rect x="54" width="54" height="108" fill="${MAROON}"/><rect x="53" width="2" height="108" fill="${GOLD}"/><g transform="translate(${X} ${Y}) scale(${K})">${head('happy', true).trim()}</g></svg>\n`;

const round = (n) => Math.round(n * 100) / 100;
/** Android only knows paths, so an ellipse becomes two arcs. */
function oval(cx, cy, rx, ry, turn = 0) {
  const a = (turn * Math.PI) / 180;
  const [dx, dy] = [rx * Math.cos(a), rx * Math.sin(a)];
  return `M${round(cx + dx)} ${round(cy + dy)}A${rx} ${ry} ${turn} 1 0 ${round(cx - dx)} ${round(cy - dy)}A${rx} ${ry} ${turn} 1 0 ${round(cx + dx)} ${round(cy + dy)}Z`;
}
/** #rgb or #rrggbb, and see-through as a part of the color. */
function color(c, opacity) {
  const full = c.length === 4 ? `#${[...c.slice(1)].map((x) => x + x).join('')}` : c;
  return opacity === undefined || opacity === '1' ? full : `#${Math.round(Number(opacity) * 255).toString(16).padStart(2, '0')}${full.slice(1)}`;
}

/** All shapes of a drawing, with what they inherit from the groups around them. */
function shapes(svg) {
  const out = [];
  const stack = [{}];
  for (const [, close, tag, rest] of svg.matchAll(/<(\/?)([a-z]+)([^>]*)>/g)) {
    if (tag === 'g') {
      if (close) stack.pop();
      else stack.push({ ...stack.at(-1), ...attributes(rest) });
      continue;
    }
    const a = { ...stack.at(-1), ...attributes(rest) };
    const n = (k) => Number(a[k] ?? 0);
    if (tag === 'path') out.push({ ...a, d: a.d });
    else if (tag === 'circle') out.push({ ...a, d: oval(n('cx'), n('cy'), n('r'), n('r')) });
    else if (tag === 'ellipse') out.push({ ...a, d: oval(n('cx'), n('cy'), n('rx'), n('ry'), Number(a.transform?.match(/rotate\((-?[\d.]+)/)?.[1] ?? 0)) });
    else throw new Error(`The icon has a <${tag}>, and Android cannot draw that.`);
  }
  return out;
}
const attributes = (text) => Object.fromEntries([...text.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));

export function iconVector() {
  const path = (a) => {
    const at = [`android:pathData="${a.d}"`];
    if (a.fill && a.fill !== 'none') at.push(`android:fillColor="${color(a.fill, a.opacity)}"`);
    if (a.stroke) at.push(`android:strokeColor="${color(a.stroke, a.opacity)}"`, `android:strokeWidth="${a['stroke-width'] ?? 1}"`);
    if (a.stroke && a['stroke-linecap']) at.push(`android:strokeLineCap="${a['stroke-linecap']}"`);
    if (a.stroke && a['stroke-linejoin']) at.push(`android:strokeLineJoin="${a['stroke-linejoin']}"`);
    return `        <path ${at.join(' ')} />`;
  };
  return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
    <path android:pathData="M0 0H54V108H0Z" android:fillColor="${BLUE}" />
    <path android:pathData="M54 0H108V108H54Z" android:fillColor="${MAROON}" />
    <path android:pathData="M53 0H55V108H53Z" android:fillColor="${GOLD}" />
    <group android:scaleX="${K}" android:scaleY="${K}" android:translateX="${round(X)}" android:translateY="${round(Y)}">
${shapes(head('happy', true)).map(path).join('\n')}
    </group>
</vector>
`;
}
