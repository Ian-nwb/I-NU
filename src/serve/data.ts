/** What stands next to the server: MongoDB with its documents, Mongoose, a small Firebase. Only for lessons that need it. */
import { admin } from '../cloud/admin.ts';
import { Cloud, type CloudWorld } from '../cloud/cloud.ts';
import { Timestamp } from '../cloud/rules.ts';
import { phone } from '../cloud/sdk.ts';
import { Base, ObjectId, type Doc } from './mongo.ts';
import { makeMongoose } from './mongoose.ts';
import type { Inside } from './packages.ts';
import type { More } from './run.ts';

/** In the lessons, ids are written as texts of 24 letters, and dates as 2026-12-29T10:00:00Z. */
export const real = (x: unknown): unknown =>
  typeof x === 'string'
    ? /^[0-9a-f]{24}$/.test(x)
      ? new ObjectId(x)
      : /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?(\.\d+)?(Z|[+-]\d\d:\d\d)$/.test(x)
        ? new Date(x)
        : x
    : Array.isArray(x)
      ? x.map(real)
      : x && typeof x === 'object'
        ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, real(v)]))
        : x;
/** Ids with the time in front, and a number at the end. */
export const numbering = (now: () => number, dice: () => number): (() => string) => {
  const five = Array.from({ length: 10 }, () => '0123456789abcdef'[Math.floor(dice() * 16)]).join('');
  let n = Math.floor(dice() * 0xf00000);
  return () => Math.floor(now() / 1000).toString(16).padStart(8, '0') + five + (++n).toString(16).padStart(6, '0');
};
export const fillBase = (b: Base, docs: Record<string, Doc[]>): Base => {
  for (const [k, all] of Object.entries(docs)) for (const d of all) b.collection(k).insert(real(d) as Doc);
  b.reads.writes = 0;
  return b;
};
export const data = (docs: Record<string, Doc[]> = {}, world?: CloudWorld): More => (x: Inside) => {
  let base: Base | undefined;
  // Every date in the documents is a date of the clock in this box.
  const make = () => fillBase(new Base('paliga', numbering(x.now, x.dice), () => new Date(x.now())), docs);
  const mongoose = makeMongoose({ base: () => (base ??= make()), wait: (ms) => (ms < 2 ? Promise.resolve() : new Promise((ok) => void x.clock.set(() => ok(0), ms))), now: x.now, log: x.log });
  if (!world) return { mongoose };
  Timestamp.clock = x.now;
  const cloud = new Cloud(world, { now: x.now, set: (f, ms) => x.clock.set(f, ms) }, x.dice);
  return { mongoose, ...phone(cloud, { error: x.error }, world.who?.[0]), ...admin(cloud) };
};
