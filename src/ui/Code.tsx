/** Code on the screen: colored, wrapped so that nothing has to be pushed sideways, and ready to be copied. */
import { Fragment, useMemo, useState, type ReactNode } from 'react';
import { LANG } from '../content/words.ts';
import { program } from '../lang/parse.ts';
import type { Paint } from '../lang/paint.ts';
import { print, text, type Line, type Tok } from '../lang/print.ts';
import { plainLines, ran } from '../lang/variants.ts';
import { useSave } from '../state/save.ts';
import { Icon } from './bits.tsx';

/** Long lines have to break somewhere. After a bracket or a comma it still looks like code. */
const soft = (s: string) => /[([{,]$/.test(s);
export const Toks = ({ toks }: { toks: Tok[] }) => (
  <>
    {toks.map((t, i) => (
      <Fragment key={i}>
        {i > 0 && t.s.startsWith('</') && <wbr />}
        <span className={`c-${t.c}`}>{t.s}</span>
        {soft(t.s) && !/^[)\]}]/.test(toks[i + 1]?.s ?? '') && <wbr />}
      </Fragment>
    ))}
  </>
);
export const Lines = ({ lines, cls, render, onLine }: { lines: Line[]; cls?: (n: number) => string; render?: (l: Line, n: number) => ReactNode; onLine?: (n: number) => void }) => (
  <div className="lines">
    {lines.map((l, n) => {
      const inside = render?.(l, n) ?? <Toks toks={l.toks} />;
      const style = { '--i': l.ind } as React.CSSProperties;
      return onLine ? (
        <button key={n} type="button" className={`ln tap ${cls?.(n) ?? ''}`} style={style} onClick={() => onLine(n)}>
          {l.toks.length ? inside : ' '}
        </button>
      ) : (
        <div key={n} className={`ln ${cls?.(n) ?? ''}`} style={style}>
          {l.toks.length ? inside : ' '}
        </div>
      );
    })}
  </div>
);

/** A long path may only break behind a slash, not in the middle of a name. */
export const path = (file: string): string => file.replaceAll('/', '/\u200b');
export function useCopy(): [boolean, (t: string) => void] {
  const [ok, set] = useState(false);
  return [
    ok,
    (t) => {
      const done = () => (set(true), setTimeout(() => set(false), 1600));
      const old = () => {
        // Some phones only allow the old way.
        const box = document.createElement('textarea');
        box.value = t;
        document.body.append(box);
        box.select();
        document.execCommand('copy');
        box.remove();
        done();
      };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, old);
      else old();
    },
  ];
}

/** A loop without an end prints hundreds of lines. The beginning and the last line say the same. */
const clip = (t: string): string => {
  const all = t.replace(/\n+$/, '').split('\n');
  return (all.length > 16 ? [...all.slice(0, 5), '…', all.at(-1)] : all).join('\n');
};
export const Out = ({ t, label = 'It prints', bad, live }: { t: string; label?: string; bad?: boolean; /** It was started just now. */ live?: boolean }) => {
  const text = clip(t) || '(nothing)';
  return (
    <div className={`out${bad ? ' bad' : ''}${live ? ' live' : ''}`} style={live ? ({ '--lines': text.split('\n').length } as React.CSSProperties) : undefined}>
      <span>{label}</span>
      <pre>{text}</pre>
    </div>
  );
};

/** A program in the small language, in the language of the student. */
export function Program({ src, out, cap }: { src: string; out: boolean; cap?: string }) {
  const { lang } = useSave();
  const [whole, setWhole] = useState(false);
  const [copied, copy] = useCopy();
  const { short, full, said } = useMemo(() => {
    const p = program(src);
    const r = ran(src, lang);
    return { short: print(p, lang), full: print(p, lang, undefined, { whole: true }), said: r.error ? `${r.out}Error: ${r.error}` : r.out };
  }, [src, lang]);
  const framed = text(short) !== text(full);
  return (
    <figure className="code" data-lang={lang}>
      <Lines lines={whole ? full : short} />
      {out && <Out t={said} />}
      <div className="tools">
        <span>{cap ?? LANG[lang].file}</span>
        {framed && (
          <button type="button" onClick={() => setWhole(!whole)} aria-pressed={whole}>
            {whole ? 'Only the part' : 'Whole file'}
          </button>
        )}
        <button type="button" onClick={() => copy(`${text(full)}\n`)}>
          <Icon n={copied ? 'check' : 'copy'} s={15} />
          {copied ? 'Copied' : 'Copy file'}
        </button>
      </div>
    </figure>
  );
}
/** Code exactly as it was written. */
export function Raw({ code, paint, file, out }: { code: string; paint: Paint; file?: string; out?: string }) {
  const [copied, copy] = useCopy();
  const lines = useMemo(() => plainLines(code, paint), [code, paint]);
  // Messages point at things with arrows, so they may not wrap. They get smaller instead.
  if (paint === 'txt')
    return (
      <figure className="code message" style={{ '--n': Math.max(...code.split('\n').map((l) => l.length)) } as React.CSSProperties}>
        <pre>{code}</pre>
      </figure>
    );
  return (
    <figure className="code" data-lang={paint}>
      <Lines lines={lines} />
      {out !== undefined && <Out t={out} />}
      <div className="tools">
        <span>{file ? path(file) : (paint === 'sh' ? 'Terminal' : paint === 'ps1' ? 'PowerShell' : (LANG as Partial<Record<Paint, { file: string }>>)[paint]?.file)}</span>
        <button type="button" onClick={() => copy(`${code}\n`)}>
          <Icon n={copied ? 'check' : 'copy'} s={15} />
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </figure>
  );
}
