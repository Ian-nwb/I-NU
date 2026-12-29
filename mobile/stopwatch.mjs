/** Puts a stopwatch into the finished page: every call that takes long is written down. */
import { readFileSync, writeFileSync } from 'node:fs';
const at = 'android/app/src/main/assets/public/index.html';
const watch = `(() => {
  const slow = (window.slow = []);
  const wrap = (o, name, label = name) => { const f = o?.[name]; if (typeof f !== 'function') return; o[name] = function (...a) { const t = performance.now(); try { return f.apply(this, a); } finally { const d = performance.now() - t; const s = (sum[label] ??= [0, 0]); s[0]++; s[1] += d; if (d > 60) slow.push([Math.round(t), Math.round(d), label + (label === 'getContext' ? ':' + a[0] + (this.isConnected ? '' : ' hidden') : label === 'getItem' ? ':' + a[0] : label === 'getParameter' || label === 'getExtension' || label === 'getProgramParameter' ? ':' + (a[1] ?? a[0]) : '')]); } }; };
  const sum = (window.sum = {});
  for (const n of ['getContext', 'toDataURL', 'toBlob']) wrap(HTMLCanvasElement.prototype, n);
  for (const n of ['compileShader', 'linkProgram', 'getProgramParameter', 'getShaderParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'getActiveUniform', 'getActiveAttrib', 'getUniformLocation', 'getAttribLocation', 'readPixels', 'texImage2D', 'texSubImage2D', 'texStorage2D', 'generateMipmap', 'renderbufferStorage', 'renderbufferStorageMultisample', 'framebufferTexture2D', 'blitFramebuffer', 'checkFramebufferStatus', 'drawElements', 'drawArrays', 'drawElementsInstanced', 'bufferData', 'bufferSubData', 'clear', 'getParameter', 'getExtension', 'getSupportedExtensions', 'finish', 'flush', 'clientWaitSync', 'fenceSync', 'getSyncParameter', 'getError', 'useProgram', 'getContextAttributes', 'getShaderPrecisionFormat', 'invalidateFramebuffer']) wrap(WebGL2RenderingContext.prototype, n);
  for (const n of ['drawImage', 'getImageData', 'fillText', 'measureText']) wrap(CanvasRenderingContext2D.prototype, n, '2d.' + n);
  wrap(Storage.prototype, 'getItem'); wrap(Storage.prototype, 'setItem');
  wrap(Element.prototype, 'getBoundingClientRect'); wrap(window, 'matchMedia'); wrap(window, 'getComputedStyle');
  for (const n of ['width', 'height']) { const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, n); Object.defineProperty(HTMLCanvasElement.prototype, n, { ...d, set(v) { const t = performance.now(); d.set.call(this, v); const e = performance.now() - t; if (e > 60) slow.push([Math.round(t), Math.round(e), 'canvas.' + n + '=' + v]); } }); }
  for (const n of ['offsetWidth', 'offsetHeight', 'clientWidth', 'clientHeight', 'scrollHeight']) { const P = n.startsWith('offset') ? HTMLElement.prototype : Element.prototype; const d = Object.getOwnPropertyDescriptor(P, n); if (d) Object.defineProperty(P, n, { ...d, get() { const t = performance.now(); const v = d.get.call(this); const e = performance.now() - t; if (e > 60) slow.push([Math.round(t), Math.round(e), n]); return v; } }); }
  if (window.AudioContext) { const A = window.AudioContext; window.AudioContext = function (...a) { const t = performance.now(); const x = new A(...a); slow.push([Math.round(t), Math.round(performance.now() - t), 'new AudioContext']); return x; }; window.AudioContext.prototype = A.prototype; }
  window.long = [];
  new PerformanceObserver((l) => l.getEntries().forEach((e) => window.long.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true });
  addEventListener('DOMContentLoaded', () => slow.push([Math.round(performance.now()), 0, 'DOMContentLoaded']));
  new MutationObserver(() => { for (const c of ['wait', 'slip', 'sky', 'world', 'crew']) if (document.querySelector('.' + c) && !(c in seen)) (seen[c] = 1, slow.push([Math.round(performance.now()), 0, 'there is .' + c])); for (const c in seen) if (!document.querySelector('.' + c)) delete seen[c]; }).observe(document, { childList: true, subtree: true });
  const seen = {};
})();`;
const html = readFileSync(at, 'utf8');
if (!html.includes('<title>')) throw new Error('No title');
writeFileSync(at, html.replace('<title>', () => '<script>' + watch + '</script><title>'));
console.log('A stopwatch is in', at);
