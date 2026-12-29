/** A server that really runs, and somebody who sends requests to it. What is inside: src/serve. */
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { Served } from '../content/types.ts';
import type { Boot, Order, Tell } from '../serve/boot.ts';
import type { Ask, Client, Got } from '../serve/client.ts';
import { bare, caught, shorter, soft, type Tried } from '../serve/fill.ts';
import { Icon } from './bits.tsx';
import { play } from './sound.ts';

type Sender = typeof import('../serve/client.ts');
type Kit = { prepare: (typeof import('../serve/compile.ts'))['prepare']; read: Sender['read']; fits: Sender['fits']; Client: Sender['Client']; text: string };
let kit: Promise<Kit> | undefined;
/** A text inside of a script may not contain the end of a script. */
const safe = (t: string) => t.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const get = () =>
  (kit ??= Promise.all([import('../serve/compile.ts'), import('../serve/client.ts'), import('virtual:serve')]).then(([{ prepare }, { read, fits, Client }, { default: text }]) => ({ prepare, read, fits, Client, text: safe(text) })));
const page = (id: string, start: Boot, text: string) => `<!DOCTYPE html><html><body><script>${text}</script><script>
const tell=(t)=>parent.postMessage({id:${JSON.stringify(id)},...t},'*');
Serve.boot(${JSON.stringify(start).replace(/</g, '\\u003c')},tell,(f)=>addEventListener('message',(e)=>e.source===parent&&f(e.data)));
</script></body></html>`;

/** The tests of the student, with the good program and with the broken ones. */
export function TrapBox({ code, s, trap, onWant }: { code: string; s: Served; trap: [name: string, files: Record<string, string>][]; onWant: (ok: boolean) => void }) {
  const id = useId();
  const [doc, setDoc] = useState('');
  const [all, setAll] = useState<Tried[]>([]);
  const [look, setLook] = useState<number | null>(null);
  const [wrong, setWrong] = useState('');
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    let gone = false;
    get().then(({ prepare, text }) => {
      if (gone) return;
      const starts = trap.map(([, files]) => ({ ...prepare({ [s.name ?? 'app.test.js']: code, ...s.files, ...files }), main: s.name, env: s.env, docs: s.docs }));
      setDoc(`<!DOCTYPE html><html><body><script>${text}</script><script>Serve.trials(${JSON.stringify(starts).replace(/</g, '\\u003c')},(t)=>parent.postMessage({id:${JSON.stringify(id)},...t},'*'));</script></body></html>`);
    }).catch((e: unknown) => !gone && (setWrong(String((e as Error).message ?? e)), play('bad'), onWant(false)));
    return () => void (gone = true);
  }, [code, s, trap, id, onWant]);
  useEffect(() => {
    const f = ({ data, source }: MessageEvent<{ id?: string; i: number; tried: Tried } | null>) => {
      if (data?.id !== id || source !== frame.current?.contentWindow) return;
      setAll((old) => [...old, data.tried]);
    };
    addEventListener('message', f);
    return () => removeEventListener('message', f);
  }, [id]);
  const marks = all.map((t, i) => caught(t, i === 0));
  const over = all.length === trap.length;
  useEffect(() => {
    if (!over) return;
    const bad = marks.indexOf(false);
    setLook(bad < 0 ? null : bad);
    play(bad < 0 ? 'good' : 'bad');
    onWant(bad < 0);
    // Only when the last one is there.
  }, [over]);
  const seen = look === null ? undefined : all[look];
  return (
    <figure className="serve">
      <figcaption>
        <i className={over || wrong ? 'done' : 'starts'} />
        <span>{over || wrong ? 'Your tests with every server' : 'Your tests are running …'}</span>
      </figcaption>
      <div className="asks wanted">
        {trap.map(([name], i) => (
          <button key={name} type="button" disabled={!all[i]} aria-pressed={look === i} className={!all[i] ? '' : marks[i] ? 'ok' : 'no'} onClick={() => (play('tap'), setLook(look === i ? null : i))}>
            <span>{name}</span>
            {all[i] && <Icon n={marks[i] ? 'check' : 'close'} s={17} />}
          </button>
        ))}
      </div>
      {seen && !marks[look!] && <p className="should">{look === 0 ? 'With the good server, every test has to pass. Look what happens:' : 'This server is broken, and none of your tests has noticed it:'}</p>}
      {(seen || wrong) && (
        <div className="weblog alone" role="log" aria-label="What the tests say">
          {(wrong ? [{ kind: 'error', t: wrong }] : seen!.lines).map((l, i) => (
            <pre key={i} className={l.kind}>
              {l.t}
            </pre>
          ))}
        </div>
      )}
      {!!doc && <iframe ref={frame} sandbox="allow-scripts" srcDoc={doc} title="The tests" tabIndex={-1} aria-hidden="true" />}
    </figure>
  );
}
/** Only these say something new. The others are one tap away. */
const MAIN = /^(location|set-cookie|allow|retry-after|www-authenticate|content-type|content-disposition|access-control-allow-origin|ratelimit|x-ratelimit-remaining|cache-control)$/i;
const pretty = (t: string, type: string): string => {
  if (!/json/.test(type)) return t.trimEnd();
  try {
    const x = JSON.parse(t) as unknown;
    const flat = JSON.stringify(x);
    return flat.length < 34 ? flat : JSON.stringify(x, null, 2).replace(/\[\n\s+(-?[\d."\w\s,]+?)\n\s+\]/g, (_, l: string) => `[${l.replace(/\s*\n\s*/g, ' ')}]`);
  } catch {
    return t;
  }
};
/** The page of an error is mostly wrapping. What counts is the line in the middle. */
const unwrap = (t: string) => {
  const m = /<title>(?:Error|Redirecting)<\/title>[\s\S]*<pre>([\s\S]*?)<\/pre>/.exec(t);
  return m ? m[1]!.replace(/<br>/g, '\n').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') : t;
};
const kindOf = (n: number) => (n >= 500 ? 'red' : n >= 400 ? 'gold' : n >= 300 ? 'blue' : 'green');

function Json({ t }: { t: string }) {
  const parts = t.split(/("(?:[^"\\]|\\.)*"(?:\s*:)?|\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?\b)/);
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <span key={i} className={/:$/.test(p) ? 'k' : p.startsWith('"') ? 's' : /^[tfn]/.test(p) ? 'w' : 'n'}>{p}</span> : p))}
    </>
  );
}
interface Turn {
  text: string;
  ask?: Ask;
  got?: Got;
  /** What comes while the line is open. */
  parts?: string;
}
function Answer({ t, hang }: { t: Turn; hang: () => void }) {
  const [all, setAll] = useState(false);
  const { ask, got } = t;
  if (!ask) return <div className="turn"><p className="quiet">{t.text === 'stop' ? 'SIGTERM: please come to an end.' : got === undefined ? '…' : `${t.text.replace('wait ', '')} later.`}</p></div>;
  const type = got?.headers.find(([k]) => k.toLowerCase() === 'content-type')?.[1] ?? '';
  const heads = got?.headers.filter(([k]) => all || MAIN.test(k)) ?? [];
  const body = got ? pretty(unwrap(got.body) + (t.parts ?? ''), type) : '';
  const mine = Object.entries(ask.headers).filter(([k]) => !/^(host|accept|content-type)$/.test(k));
  return (
    <div className="turn">
      <p className="out-line">
        <b>{ask.method}</b> {shorter(ask.path)}
      </p>
      {mine.map(([k, v]) => (
        <p key={k} className="head">
          {k}: {v.length > 90 ? `${v.slice(0, 60)}…${v.slice(-12)}` : v}
        </p>
      ))}
      {ask.body && <pre className="sent"><Json t={ask.body} /></pre>}
      {ask.form && <pre className="sent">{Object.entries(ask.form).map(([k, v]) => `${k}: ${typeof v === 'string' ? v : `${v.name} (${v.type})`}`).join('\n')}</pre>}
      {!got ? (
        <p className="quiet">…</p>
      ) : got.none ? (
        <p className="status red">{got.none === 'refused' ? 'Connection refused. Nobody is listening.' : got.none === 'silent' ? 'No answer. The browser would turn its little circle for two minutes now.' : 'The connection breaks off in the middle.'}</p>
      ) : (
        <>
          <button type="button" className={`status ${kindOf(got.status)}`} aria-expanded={all} onClick={() => (play('tap'), setAll(!all))}>
            <span>
              <b>{got.status}</b> {got.text}
            </span>
            <u>{all ? 'fewer headers' : 'all headers'}</u>
          </button>
          {heads.map(([k, v], i) => (
            <p key={i} className="head">
              <b>{k}:</b> {all ? v : v.replace('; charset=utf-8', '').replace(/(eyJ[\w-]{9})[\w.-]{40,}([\w-]{6})/, '$1…$2')}
            </p>
          ))}
          {body && <pre className={type.includes('json') ? 'json' : ''}>{/json/.test(type) ? <Json t={body} /> : body}</pre>}
          {got.open && (
            <button type="button" className="again" onClick={hang}>
              Hang up
            </button>
          )}
        </>
      )}
    </div>
  );
}

/** Somebody whose line is open in both directions, and what went over it. */
type Talk = { path: string; got?: Got; open: boolean; log: { out: boolean; t: string }[] };
function Talks({ all }: { all: Record<string, Talk> }) {
  return (
    <div className="talks">
      {Object.entries(all).map(([who, k]) => (
        <section key={who} aria-label={who}>
          <h4>
            <i className={k.open ? 'up' : 'off'} />
            <b>{who}</b>
            <span>{shorter(k.path)}</span>
            {k.got && k.got.status !== 101 && <em>{k.got.none ? 'no answer' : `${k.got.status} ${k.got.text}`}</em>}
          </h4>
          {k.log.map((l, i) => (
            <p key={i} className={l.out ? 'out' : ''}>
              <span aria-label={l.out ? 'sends' : 'gets'}>{l.out ? '↑' : '↓'}</span> {/^[[{]/.test(l.t) ? <Json t={l.t} /> : l.t}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}

type Line = { kind: 'log' | 'error'; t: string; n: number };
type Mark = { ok: boolean; turn: Turn };
interface Box {
  code: string;
  s: Served;
  /** Send the first request right away. */
  live?: boolean;
  /** Ask all of this right away, and see whether the answers are as they should be. */
  want?: [ask: string, answer: string][];
  onWant?: (ok: boolean) => void;
}
export function ServeBox({ code, s, live, want, onWant }: Box) {
  const id = useId();
  const [doc, setDoc] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [state, setState] = useState<'starts' | 'up' | 'off'>('starts');
  const [lines, setLines] = useState<Line[]>([]);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [talks, setTalks] = useState<Record<string, Talk>>({});
  const [own, setOwn] = useState<{ method: string; path: string; body: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [marks, setMarks] = useState<Mark[]>([]);
  /** The answer to look at, of those that were wanted. */
  const [look, setLook] = useState<number | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const client = useRef<Client | null>(null);
  const waiting = useRef(new Map<number, (t: Tell) => void>());
  const now = useRef(0);
  const count = useRef(0);
  const first = useRef(live);

  const files = useMemo(() => ({ [s.name ?? 'server.js']: code, ...s.files }), [code, s]);
  useEffect(() => {
    let gone = false;
    setLines([]);
    setTurns([]);
    setTalks({});
    setMarks([]);
    setLook(null);
    setState('starts');
    waiting.current.clear();
    get().then(({ prepare, Client: Kind, text }) => {
      if (gone) return;
      client.current = new Kind();
      setDoc(page(id, { ...prepare(files), main: s.name, env: s.env, docs: s.docs, cloud: s.cloud }, text));
    }).catch((e: unknown) => !gone && (setDoc(''), setState('off'), setLines([{ kind: 'error', t: String((e as Error).message ?? e), n: 1 }])));
    return () => void (gone = true);
  }, [files, s, id, round]);

  const order = useCallback((o: Omit<Order & { n: number }, 'n'>) => new Promise<Tell>((ok) => {
    const n = ++count.current;
    waiting.current.set(n, ok);
    frame.current?.contentWindow?.postMessage({ ...o, n }, '*');
  }), []);
  const send = useCallback(async (text: string, ask?: Ask) => {
    const { read } = await get();
    const c = client.current;
    if (!c) return;
    let step: ReturnType<typeof read>;
    try {
      step = ask ? { do: 'ask', ask } : read(text, c.vars);
    } catch (e) {
      return void setLines((l) => [...l, { kind: 'error', t: (e as Error).message, n: 1 }]);
    }
    play('tap');
    setLook(null);
    setBusy(true);
    if (step.do === 'ask') {
      const out = c.dress(step.ask, now.current);
      // Whoever asks for something else hangs up first.
      frame.current?.contentWindow?.postMessage({ hang: true }, '*');
      setTalks({});
      setTurns((t) => [...t.slice(-3), { text, ask: out }]);
      const { got } = await order({ ask: out } as Order & { n: number });
      if (got) c.learn(got, step.keep, now.current);
      setTurns((t) => [...t.slice(0, -1), { ...t.at(-1)!, got }]);
    } else if (step.do === 'open') {
      const { who } = step;
      const out = c.dress({ method: 'GET', path: step.text, headers: {} }, now.current);
      setTurns([]);
      setTalks((all) => ({ ...all, [who]: { path: step.text, open: true, log: [] } }));
      const { got } = await order({ open: who, ask: out } as Order & { n: number });
      setTalks((all) => ({ ...all, [who]: { ...all[who]!, got, open: all[who]!.open && got?.status === 101 } }));
    } else if (step.do === 'say') {
      const { who } = step;
      setTalks((all) => (all[who] ? { ...all, [who]: { ...all[who]!, log: [...all[who]!.log, { out: true, t: step.text }].slice(-7) } } : all));
      await order({ say: who, text: step.text } as Order & { n: number });
    } else if (step.do === 'leave') {
      const { who } = step;
      await order({ leave: who } as Order & { n: number });
      setTalks((all) => (all[who] ? { ...all, [who]: { ...all[who]!, open: false } } : all));
    } else {
      // While somebody is still listening, the answer simply goes on.
      const goes = (t: Turn[]) => step.do === 'wait' && !!t.at(-1)?.got?.open;
      setTurns((t) => (goes(t) ? t : [...t.slice(-3), { text }]));
      await order((step.do === 'wait' ? { wait: step.ms } : { stop: true }) as Order & { n: number });
      setTurns((t) => (goes(t) ? t : [...t.slice(0, -1), { text, got: { status: 0, text: '', headers: [], body: '', ms: 0 } }]));
    }
    setBusy(false);
  }, [order]);

  /** Everything that is wanted, one after the other, and then the first one that is wrong. */
  const check = useCallback(async () => {
    if (!want) return;
    const { read, fits } = await get();
    const c = client.current!;
    const all: Mark[] = [];
    setBusy(true);
    for (const [text, answer] of want) {
      const step = read(text, c.vars);
      if (step.do !== 'ask') {
        await order((step.do === 'wait' ? { wait: step.ms } : { stop: true }) as Order & { n: number });
        all.push({ ok: true, turn: { text, got: { status: 0, text: '', headers: [], body: '', ms: 0 } } });
        continue;
      }
      const ask = c.dress(step.ask, now.current);
      const { got } = await order({ ask } as Order & { n: number });
      if (got) c.learn(got, step.keep, now.current);
      all.push({ ok: !!got && fits(got, answer), turn: { text, ask, got } });
      setMarks([...all]);
    }
    setBusy(false);
    const bad = all.findIndex((m) => !m.ok);
    setLook(bad < 0 ? null : bad);
    play(bad < 0 ? 'good' : 'bad');
    onWant?.(bad < 0);
  }, [want, onWant, order]);

  useEffect(() => {
    const f = ({ data, source }: MessageEvent<(Tell & { id?: string }) | null>) => {
      if (data?.id !== id || source !== frame.current?.contentWindow) return;
      if (data.now) now.current = data.now;
      if (data.up !== undefined) {
        setState(data.up ? 'up' : 'off');
        if (want) void check();
        else if (data.up && first.current && s.asks?.[0]) void send(s.asks[0]);
        first.current = false;
      }
      if (data.dead) setState('off');
      if (data.line) {
        const { kind, t } = data.line;
        setLines((all) => (all.at(-1)?.t === t && all.at(-1)?.kind === kind ? [...all.slice(0, -1), { ...all.at(-1)!, n: all.at(-1)!.n + 1 }] : [...all, { kind, t, n: 1 }].slice(-40)));
      }
      if (data.frame) {
        const [who, t] = data.frame;
        setTalks((all) => (all[who] ? { ...all, [who]: { ...all[who]!, open: all[who]!.open && !t.startsWith('(closed'), log: [...all[who]!.log, { out: false, t }].slice(-7) } } : all));
      }
      if (data.part) setTurns((t) => (t.at(-1)?.got?.open ? [...t.slice(0, -1), { ...t.at(-1)!, parts: (t.at(-1)!.parts ?? '') + data.part }] : t));
      if (data.n !== undefined) {
        waiting.current.get(data.n)?.(data);
        waiting.current.delete(data.n);
      }
    };
    addEventListener('message', f);
    return () => removeEventListener('message', f);
  }, [id, s, send, want, check]);

  /** A program that listens nowhere only prints something. Then there is nobody to send requests to. */
  const script = useMemo(() => !want && !s.asks?.length && !Object.values(files).some((t) => /\blisten\(/.test(t)), [files, s, want]);
  const label = (t: string) => {
    const top = bare(t).split('\n')[0]!;
    if (top === 'stop') return <>Stop the server</>;
    if (top.startsWith('wait ')) return <>Wait {top.slice(5)}</>;
    const talk = /^([a-z]+) (opens|says|hangs up)(?: (.+))?$/.exec(top);
    if (talk) return <><b>{talk[1]}</b> {talk[2]} {talk[3] && soft(shorter(talk[3]))}</>;
    const m = /^([A-Z]+)\s+(\S+)(?:\s+(.*))?$/.exec(top);
    const [heads = '', body] = t.split('\n').slice(1).join('\n').split(/^\n|\n\n/);
    const more = [heads.replace(/\{\{(\w+)\}\}/g, '($1)'), (m?.[3] ?? body ?? '').replace(/^form /, '').replace(/\{\{(\w+)\}\}/g, '($1)')].filter(Boolean);
    return m ? (
      <>
        <b>{m[1]}</b> {shorter(m[2]!)}
        {more.map((x) => (
          <i key={x}> {soft(shorter(x))}</i>
        ))}
      </>
    ) : (
      top
    );
  };
  const seen = look === null ? undefined : marks[look];
  const last = seen?.turn ?? turns.at(-1);
  const write = () => {
    play('tap');
    const a = last?.ask;
    setOwn(own ? null : { method: a?.method ?? 'GET', path: a?.path ?? '/', body: a?.body ?? '' });
  };
  return (
    <figure className="serve">
      <figcaption>
        <i className={script && state === 'off' ? 'done' : state} />
        <span>{script ? (state === 'starts' ? 'It is running …' : 'This is what it prints') : state === 'up' ? 'The server is running' : state === 'off' ? 'The server is not running' : 'The server is starting …'}</span>
        <button type="button" onClick={() => (play('tap'), setRound(round + 1))} aria-label="Start the server again">
          <Icon n="turn" s={16} />
        </button>
      </figcaption>
      {want && (
        <div className="asks wanted">
          {want.map(([t], i) => (
            <button key={i} type="button" disabled={!marks[i]?.turn.ask} aria-pressed={look === i} className={!marks[i] ? '' : marks[i].ok ? 'ok' : 'no'} onClick={() => (play('tap'), setLook(look === i ? null : i))}>
              <span>{label(t)}</span>
              {marks[i] && <Icon n={marks[i].ok ? 'check' : 'close'} s={17} />}
            </button>
          ))}
        </div>
      )}
      {!want && !!s.asks?.length && (
        <div className="asks">
          {s.asks.map((t, i) => (
            <button key={i} type="button" disabled={busy || state === 'starts'} onClick={() => void send(t)}>
              {label(t)}
            </button>
          ))}
        </div>
      )}
      {!script && <button type="button" className="own" aria-expanded={!!own} disabled={state === 'starts'} onClick={write}>
        {own ? 'Close' : last?.ask ? 'Change it and send it again' : 'Write a request of your own'}
      </button>}
      {own && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const { method, path, body } = own;
            const old = last?.ask?.headers ?? {};
            const headers = Object.fromEntries(Object.entries(old).filter(([k]) => /^(authorization|if-none-match|x-.*|origin)$/.test(k)));
            const text = `${method} ${path || '/'}`;
            void send(text, { method, path: path.startsWith('/') ? path : `/${path}`, headers: { ...headers, ...(body.trim() && method !== 'GET' ? { 'content-type': /^\s*[[{"\d]/.test(body) ? 'application/json' : 'application/x-www-form-urlencoded' } : {}) }, body: body.trim() && method !== 'GET' ? body : undefined });
          }}
        >
          <select value={own.method} onChange={(e) => setOwn({ ...own, method: e.target.value })} aria-label="Method">
            {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <input value={own.path} onChange={(e) => setOwn({ ...own, path: e.target.value })} aria-label="Address" autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="send" />
          {!/^(GET|HEAD|OPTIONS)$/.test(own.method) && <textarea value={own.body} rows={3} onChange={(e) => setOwn({ ...own, body: e.target.value })} placeholder='{ "name": "Hawks" }' aria-label="Body" autoCapitalize="off" autoCorrect="off" spellCheck={false} />}
          <button type="submit" disabled={busy}>
            Send
          </button>
        </form>
      )}
      {seen && !seen.ok && (
        <p className="should">
          It should be <code>{want![look!]![1].replace(/\n- /g, ', without ').replace(/\n/g, ', with ')}</code>. But this is what came:
        </p>
      )}
      {last && <Answer key={`${turns.length} ${look} ${last.text}`} t={last} hang={() => (frame.current?.contentWindow?.postMessage({ hang: true }, '*'), setTurns((t) => [...t.slice(0, -1), { ...t.at(-1)!, got: { ...t.at(-1)!.got!, open: false } }]))} />}
      {!!Object.keys(talks).length && <Talks all={talks} />}
      {!!lines.length && (
        <div className={`weblog${script ? ' alone' : ''}`} role="log" aria-label="Console of the server">
          {lines.filter((l) => !script || l.t !== 'The program has ended.').map((l, i) => (
            <pre key={i} className={l.kind}>
              {l.t}
              {l.n > 1 && <b>{l.n}</b>}
            </pre>
          ))}
        </div>
      )}
      {!!doc && <iframe key={round} ref={frame} sandbox="allow-scripts" srcDoc={doc} title="The server" tabIndex={-1} aria-hidden="true" />}
    </figure>
  );
}
