/** Tambay: to hang around, at a place, with people, for no reason. Every college has a subject for that, but no grade. */
import { PLACES, type PlaceId } from '../content/places.ts';
import { useSave } from '../state/save.ts';
import { Bar } from './bits.tsx';
import { Someone, useLooking } from './Place.tsx';
import { play } from './sound.ts';

const PICTURES = import.meta.glob<string>('./art/places/*.webp', { eager: true, import: 'default', query: '?url' });

export function Tambay({ night, onPlace }: { night: boolean; onPlace: (id: PlaceId, first?: string) => void }) {
  const save = useSave();
  const looking = useLooking(save, night);
  return (
    <>
      <Bar title="Tambay" />
      <div className="scroll tambay">
        <p className="on-desk">Hang out with people. Nothing in here is graded, and everybody has something to say.</p>
        {PLACES.map((p) => {
          const wants = looking.filter((x) => x.place === p.id);
          return (
            <article key={p.id} className="postcard">
              <button type="button" className="to" onClick={() => (play(p.id === 'train' ? 'chime' : p.id === 'library' ? 'shh' : 'gate'), onPlace(p.id))}>
                <img src={PICTURES[`./art/places/${p.id}${night ? '-night' : ''}.webp`]} alt="" width={680} height={400} loading="lazy" />
                <span>
                  <b>{p.name}</b>
                  {p.about}
                </span>
              </button>
              {wants.length > 0 && (
                <button type="button" className="wants" onClick={() => (play('tap'), onPlace(p.id, wants[0]!.id))}>
                  <Someone id={wants[0]!.id} size={40} />
                  <span>
                    <b>{wants[0]!.name}</b> {wants.length > 1 ? `and ${wants.length - 1} more want to tell you something` : wants[0]!.why}
                  </span>
                </button>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
