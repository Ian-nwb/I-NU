import type { Block } from '../content/types.ts';
import { say } from '../content/words.ts';
import { useSave } from '../state/save.ts';
import { Inu, Rich } from './bits.tsx';
import { Program, Raw } from './Code.tsx';

const SHAPE = { start: 'Start or end', io: 'Input or output', do: 'A step', ask: 'A question' } as const;

export function Blocks({ blocks }: { blocks: Block[] }) {
  const { lang } = useSave();
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.b) {
          case 'p':
            return (
              <p key={i}>
                <Rich t={b.t} />
              </p>
            );
          case 'list': {
            const items = b.items.map((x, n) => (
              <li key={n}>
                <Rich t={x} />
              </li>
            ));
            return b.steps ? <ol key={i}>{items}</ol> : <ul key={i}>{items}</ul>;
          }
          case 'code':
            return <Program key={i} src={b.src} out={b.out} cap={b.cap} />;
          case 'raw':
            return <Raw key={i} code={b.paint === 'sh' ? say(b.code, lang) : b.code} paint={b.paint} file={b.file} out={b.out} />;
          case 'by':
            return b.on[lang] ? <Blocks key={i} blocks={b.on[lang]} /> : null;
          case 'key':
            return (
              <aside key={i} className="key">
                <Inu size={44} />
                <p>
                  <Rich t={b.t} />
                </p>
              </aside>
            );
          case 'careful':
            return (
              <aside key={i} className="careful">
                <p>
                  <Rich t={b.t} />
                </p>
              </aside>
            );
          case 'table':
            return (
              <div key={i} className="table">
                <table>
                  <thead>
                    <tr>
                      {b.head.map((h, n) => (
                        <th key={n}>
                          <Rich t={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, n) => (
                      <tr key={n}>
                        {r.map((c, k) => (
                          <td key={k}>
                            <Rich t={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'boxes':
            return (
              <figure key={i} className="boxes">
                <figcaption>{b.label}</figcaption>
                {b.items.map(([name, value, type]) => (
                  <div key={name}>
                    <b>{name}</b>
                    <span>{value}</span>
                    {type && <i>{say(type, lang)}</i>}
                  </div>
                ))}
              </figure>
            );
          case 'row':
            return (
              <figure key={i} className="row">
                <figcaption>{b.label}</figcaption>
                <div>
                  {b.items.map((x, n) => (
                    <span key={n} className={b.on?.includes(n) ? 'on' : ''}>
                      <b>{x}</b>
                      <i>{n}</i>
                    </span>
                  ))}
                </div>
              </figure>
            );
          case 'flow':
            return (
              <figure key={i} className="flow">
                {b.steps.map(([kind, t], n) => (
                  <div key={n} className={kind} title={SHAPE[kind]}>
                    <span>{t}</span>
                    {kind === 'ask' && (
                      <>
                        <em>no: ask again</em>
                        <em>yes</em>
                      </>
                    )}
                  </div>
                ))}
              </figure>
            );
        }
      })}
    </>
  );
}
