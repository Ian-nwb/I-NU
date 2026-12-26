/** Everything that moves because somebody did something. Nothing here is needed to understand the page. */
export const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = () => document.getElementById('root')!;

/** Leaves a copy of a paper where it was, for as long as it takes to turn it. */
function ghost(el: HTMLElement): HTMLElement {
  const box = root().getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const copy = el.cloneNode(true) as HTMLElement;
  // Live things do not belong into a copy.
  copy.querySelectorAll('iframe, canvas, video').forEach((x) => x.remove());
  copy.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
  Object.assign(copy.style, { position: 'absolute', left: `${r.left - box.left}px`, top: `${r.top - box.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: '0', zIndex: '4', pointerEvents: 'none', animation: 'none' });
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
  return copy;
}

/** Turns a page over, like in a binder. The new page lies below it already. */
export function flip(el: HTMLElement | null, back = false): void {
  if (!el || calm() || !el.animate) return;
  const stage = document.createElement('div');
  stage.className = 'turning';
  const page = ghost(el);
  stage.append(page);
  root().append(stage);
  page.style.transformOrigin = '0 50%';
  const shut = { transform: 'rotateY(-118deg) translateZ(1px)', opacity: 0.25, filter: 'brightness(0.72)' };
  const flat = { transform: 'rotateY(0deg)', opacity: 1, filter: 'brightness(1)' };
  const a = page.animate(back ? [{ ...flat }, { transform: 'translateX(34%) rotate(4deg)', opacity: 0, filter: 'brightness(1)' }] : [flat, { ...shut, opacity: 1, offset: 0.8 }, shut], { duration: back ? 260 : 440, easing: 'cubic-bezier(0.45, 0.05, 0.6, 1)' });
  a.onfinish = a.oncancel = () => stage.remove();
  setTimeout(() => stage.remove(), 900);
}

/** A cover opens, and what is inside comes closer. */
export function openCover(el: HTMLElement | null): void {
  if (!el || calm() || !el.animate) return;
  const box = root().getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const stage = document.createElement('div');
  stage.className = 'turning';
  const cover = ghost(el);
  cover.style.transformOrigin = '0 50%';
  cover.style.transform = 'none';
  stage.append(cover);
  root().append(stage);
  const k = Math.max(box.width / r.width, box.height / r.height);
  const to = `translate(${box.left - r.left}px, ${(box.height - r.height) / 2 - (r.top - box.top)}px) scale(${k})`;
  const a = cover.animate(
    [
      { transform: 'none', opacity: 1 },
      { transform: `${to} rotateY(-24deg)`, opacity: 1, offset: 0.5 },
      { transform: `${to} rotateY(-100deg)`, opacity: 0 },
    ],
    { duration: 520, easing: 'cubic-bezier(0.4, 0.1, 0.3, 1)' },
  );
  a.onfinish = a.oncancel = () => stage.remove();
  setTimeout(() => stage.remove(), 1000);
}

/** Paper snow in the colors of the school. */
export function confetti(many = 90): void {
  if (calm()) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti';
  const box = root().getBoundingClientRect();
  const k = Math.min(devicePixelRatio, 2);
  canvas.width = box.width * k;
  canvas.height = box.height * k;
  root().append(canvas);
  const c = canvas.getContext('2d')!;
  c.scale(k, k);
  const colors = ['#f2b71f', '#23408f', '#7a1526', '#ffffff', '#4f7be0', '#d9465f', '#1b998b'];
  const bits = Array.from({ length: many }, (_, i) => {
    const left = i % 2 === 0;
    return { x: left ? -10 : box.width + 10, y: box.height * (0.55 + Math.random() * 0.2), vx: (left ? 1 : -1) * (90 + Math.random() * 330), vy: -(320 + Math.random() * 420), w: 6 + Math.random() * 7, h: 9 + Math.random() * 9, a: Math.random() * 6, va: (Math.random() - 0.5) * 11, t: Math.random() * 6, color: colors[i % colors.length]! };
  });
  let last = performance.now();
  const first = last;
  const draw = (ms: number) => {
    const dt = Math.min(0.04, (ms - last) / 1000);
    last = ms;
    const age = (ms - first) / 1000;
    if (age > 3.6 || !canvas.isConnected) return canvas.remove();
    c.clearRect(0, 0, box.width, box.height);
    c.globalAlpha = Math.max(0, Math.min(1, 3.6 - age));
    for (const b of bits) {
      b.vy += 620 * dt;
      // Paper does not fall, it sails.
      if (b.vy > 130) b.vy = 130;
      b.vx *= 1 - 1.5 * dt;
      b.x += (b.vx + Math.sin(ms / 260 + b.t) * 46) * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
      c.save();
      c.translate(b.x, b.y);
      c.rotate(b.a);
      c.scale(1, Math.cos(ms / 130 + b.t));
      c.fillStyle = b.color;
      c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      c.restore();
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/** Something flies up from where the finger was: a heart, a word. */
export function puff(text: string, x: number, y: number): void {
  if (calm()) return;
  const box = root().getBoundingClientRect();
  const s = document.createElement('span');
  s.className = 'puff';
  s.textContent = text;
  s.style.left = `${x - box.left}px`;
  s.style.top = `${y - box.top}px`;
  s.setAttribute('aria-hidden', 'true');
  root().append(s);
  setTimeout(() => s.remove(), 1200);
}
