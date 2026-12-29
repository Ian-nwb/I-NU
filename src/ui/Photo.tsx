/** Pictures of people. The studio takes them one after the other, and the page does not wait for it. */
import { useEffect, useReducer, useRef, type ImgHTMLAttributes } from 'react';
import { photo, taken, type Model, type Shot } from '../three/studio.ts';

/** Null as long as the picture is not there yet. Empty when this phone cannot take any. */
export function useShot(who: Model | null | undefined, shot: Shot): string | null {
  const [, again] = useReducer((n: number) => n + 1, 0);
  const key = who ? JSON.stringify([who, shot]) : '';
  useEffect(() => {
    if (!who || taken(who, shot) !== undefined) return;
    let gone = false;
    const [picture, never] = photo(who, shot);
    void picture.then(() => !gone && again());
    return () => {
      gone = true;
      never();
    };
    // The key says everything about who and how.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return who ? (taken(who, shot) ?? null) : '';
}

/** Until the picture is there, a sheet without anything on it keeps its place. */
const sheet = (w: number, h: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"/>`)}`;

export function Photo({ who, shot, className = '', alt = '', ...rest }: { who: Model; shot: Shot & { w: number; h: number } } & ImgHTMLAttributes<HTMLImageElement>) {
  const src = useShot(who, shot);
  const waited = useRef(false);
  if (src === null) waited.current = true;
  // With a new key, whatever is supposed to jump in jumps in when there is something to see.
  return <img key={src ? 'there' : 'soon'} className={`${className}${src && waited.current ? ' developed' : ''}`.trim() || undefined} src={src || sheet(shot.w, shot.h)} alt={alt} {...rest} />;
}
