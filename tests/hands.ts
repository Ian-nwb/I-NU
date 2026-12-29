/** Somebody who uses a React app of a lesson: clicks, types, waits. And what there is to see afterwards. */
import { act } from 'react';
import { vi } from 'vitest';
import { boot, shelf } from '../src/box/boot.ts';
import { compile } from '../src/box/compile.ts';
import { phones, shelve } from '../src/box/more.ts';
import type { App } from '../src/content/types.ts';
import { host } from '../src/serve/boot.ts';
import { turn } from '../src/serve/clock.ts';
import { prepare } from '../src/serve/compile.ts';

const BLOCK = /^(p|div|dialog|details|summary|h[1-6]|ul|ol|li|section|article|aside|header|footer|main|nav|form|fieldset|legend|label|table|tr|dl|dt|dd|pre|blockquote|input|select|textarea)$/;
/** The page as text: a line for every block, buttons in [brackets], fields as _what stands in them_. */
export function seen(root: Element): string {
  let out = '';
  const line = () => void (out && !out.endsWith('\n') && (out += '\n'));
  const go = (n: Node) => {
    if (n.nodeType === 3) return void (out += (n.textContent ?? '').replace(/\s+/g, ' '));
    if (!(n instanceof Element) || /^(STYLE|SCRIPT|TITLE|TEMPLATE)$/.test(n.tagName) || (n as HTMLElement).hidden || (n as HTMLElement).style?.display === 'none' || (n.tagName === 'DIALOG' && !n.hasAttribute('open'))) return;
    const tag = n.tagName.toLowerCase();
    if (tag === 'br') return void (out += '\n');
    if (tag === 'input') {
      const e = n as HTMLInputElement;
      if (e.type === 'hidden') return;
      if (e.type === 'checkbox' || e.type === 'radio') return void (out += e.checked ? '[x] ' : '[ ] ');
      line();
      out += `_${e.value}_\n`;
      return;
    }
    if (tag === 'select' || tag === 'textarea') {
      line();
      out += `_${tag === 'select' ? ((n as HTMLSelectElement).selectedOptions[0]?.textContent ?? '') : (n as HTMLTextAreaElement).value}_\n`;
      return;
    }
    if (tag === 'td' && n.previousElementSibling) out += ' | ';
    if (tag === 'button') out += out && !/[\s(]$/.test(out) ? ' [' : '[';
    if (BLOCK.test(tag)) line();
    n.childNodes.forEach(go);
    if (tag === 'button') out += (n as HTMLButtonElement).disabled ? ' (off)]' : ']';
    if (BLOCK.test(tag)) line();
  };
  root.childNodes.forEach(go);
  return out
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n');
}

// The test browser knows <dialog>, but cannot open it.
const box = HTMLDialogElement.prototype as HTMLDialogElement;
box.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute('open', '');
};
box.show ??= box.showModal;
box.close ??= function (this: HTMLDialogElement) {
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
};

const name = (e: Element) => (e.getAttribute('aria-label') ?? e.textContent ?? '').replace(/\s+/g, ' ').trim();
const field = (root: Element, label: string): HTMLInputElement | undefined => {
  const box = [...root.querySelectorAll('label')].find((l) => name(l).startsWith(label));
  const by = box && (box.htmlFor ? root.ownerDocument.getElementById(box.htmlFor) : box.querySelector('input,select,textarea'));
  return (by ?? [...root.querySelectorAll('input,select,textarea')].find((e) => [e.getAttribute('aria-label'), e.getAttribute('placeholder'), e.getAttribute('name')].includes(label))) as HTMLInputElement | undefined;
};
/** 'click Add', 'click Add#2' (the second one), 'type Name=Ana', 'check Rice', 'press Enter in Name', 'leave Name', 'wait 500', 'back', '2: click Send' */
async function step(all: Element, wish: string, back: () => void): Promise<void> {
  // '2: click Send' happens on the second phone.
  const [, phone, what = ''] = /^(?:(\d): )?(.*)$/s.exec(wish)!;
  const root = phone ? all.querySelectorAll('.phone')[Number(phone) - 1]! : all;
  const [, verb, rest = ''] = /^(\w+) ?(.*)$/s.exec(what)!;
  if (verb === 'wait') return void (await vi.advanceTimersByTimeAsync(Number(rest)));
  if (verb === 'back') return back();
  if (verb === 'click') {
    const [, text, nth] = /^(.*?)(?:#(\d+))?$/.exec(rest)!;
    const all = [...root.querySelectorAll<HTMLElement>('button,a,summary,[role=button],[role=tab],[onclick],li,article,h1,h2,h3,p,td,div,span')].filter((e) => name(e) === text);
    const e = all.filter((x) => /^(BUTTON|A|SUMMARY)$/.test(x.tagName) || x.hasAttribute('role'))[Number(nth ?? 1) - 1] ?? all.at(-1);
    if (!e) throw new Error(`Nothing is called "${text}" in: ${seen(root)}`);
    return e.click();
  }
  const [label, value = ''] = verb === 'type' ? rest.split(/=(.*)/s) : [verb === 'press' ? rest.replace(/^\w+ in /, '') : rest];
  const e = field(root, label!);
  if (!e) throw new Error(`No field "${label}" in: ${seen(root)}`);
  if (verb === 'check') return e.click();
  if (verb === 'leave') return void (e.focus(), e.blur());
  if (verb === 'press') return void e.dispatchEvent(new KeyboardEvent('keydown', { key: /^\w+/.exec(rest)![0], bubbles: true }));
  if (verb !== 'type') throw new Error(`Nobody can ${what}`);
  const kind = e instanceof HTMLTextAreaElement ? HTMLTextAreaElement : e instanceof HTMLSelectElement ? HTMLSelectElement : HTMLInputElement;
  e.focus();
  const set = (v: string) => {
    Object.getOwnPropertyDescriptor(kind.prototype, 'value')!.set!.call(e, v);
    e.dispatchEvent(new Event(e instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
  };
  if (e instanceof HTMLSelectElement) return set([...e.options].find((o) => o.text === value || o.value === value)?.value ?? value);
  set(value);
}

export interface Ran {
  text: string;
  html: string;
  lines: string[];
  /** Mistakes and warnings among them. */
  bad: string[];
  path: string;
  title: string;
  /** How the page looked at the beginning and after every step. */
  trail: string[];
}
export async function run(app: App & { code: string }): Promise<Ran> {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'], now: new Date('2027-01-12T09:00:00+08:00') });
  const lines: string[] = [];
  const bad: string[] = [];
  const trail: string[] = [];
  const values = () => [...root.querySelectorAll('input,select,textarea')].map((e) => (/checkbox|radio/.test((e as HTMLInputElement).type) ? (e as HTMLInputElement).checked : (e as HTMLInputElement).value)).join('|');
  const root = document.createElement('div');
  root.id = 'root';
  document.body.replaceChildren(root);
  document.title = '';
  const at = { path: app.path ?? '/', say: (p: string) => void (at.path = p), back: undefined as (() => void) | undefined };
  shelve(shelf, at);
  let stop = () => {};
  try {
    const { files } = compile({ [app.name ?? 'App.jsx']: app.code, ...app.files });
    const say: Parameters<typeof boot>[1] = (m) => {
      const t = m.reload ? 'The page is loaded again.' : m.go !== undefined ? `The browser loads ${m.go}` : (m.log ?? m.warn ?? m.error ?? m.net ?? (m.server === undefined ? undefined : `server: ${m.server}`));
      if (t !== undefined) lines.push(t);
      if (m.warn !== undefined || m.error !== undefined) bad.push((m.warn ?? m.error)!);
    };
    const s = app.server;
    const beside = s && host({ ...prepare({ [s.name ?? 'server.js']: s.code, ...s.files }), main: s.name, env: s.env, docs: s.docs as Record<string, never[]> }, say, { slow: 1, fast: true });
    /** The server has a clock of its own. Both have to go on, and then everybody needs time to answer. */
    const rest = async (ms = 0) => {
      if (!beside) return;
      for (let gone = 0; gone < ms; gone += 250) {
        await beside.machine.wait(Math.min(250, ms - gone));
        await vi.advanceTimersByTimeAsync(Math.min(250, ms - gone));
      }
      for (let i = 0; i < 12; i++) {
        await turn();
        await vi.advanceTimersByTimeAsync(2);
      }
    };
    await act(async () => void (stop = boot({ files, api: app.api, path: app.path, store: app.store, ...(app.phones ? { phones: Array.from({ length: app.phones }, (_, i) => `Phone ${i + 1}`) } : {}) }, say, root, app.cloud ? phones(app.cloud, (error) => say({ error })) : beside)));
    await act(async () => (await beside?.ready, await rest()));
    trail.push(`${document.body.innerHTML} ${values()} ${at.path}`);
    for (const s of app.act ?? []) {
      const wait = beside && /^wait (\d+)$/.exec(s)?.[1];
      if (wait) await act(() => rest(Number(wait)));
      else await act(async () => (await step(root, s, () => at.back?.()), void (await vi.advanceTimersByTimeAsync(0)), await rest()));
      trail.push(`${document.body.innerHTML} ${values()} ${at.path}`);
    }
  } catch (e) {
    bad.push(String((e as Error).message));
  }
  const ran = { trail, text: seen(root), html: `${document.body.innerHTML} ${values()}`, lines: [...lines], bad: [...bad], path: at.path, title: document.title };
  try {
    await act(async () => stop());
  } catch {
    // It has been closed already.
  }
  vi.useRealTimers();
  return ran;
}
