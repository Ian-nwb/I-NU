/** Where one can go between the classes. */
import type { Air } from '../ui/sound.ts';

export type PlaceId = 'canteen' | 'field' | 'train' | 'gate' | 'library' | 'faculty';
export interface PlaceT {
  id: PlaceId;
  name: string;
  /** As in “Manang is looking for you, in the canteen”. */
  at: string;
  about: string;
  /** People and animals. The professors are not here: they change every term. */
  who: string[];
  /** Things that have something to say as well. */
  things: string[];
  air: Air;
  /** Outside, one hears that it is night. */
  outside?: boolean;
}
export const PLACES: PlaceT[] = [
  { id: 'canteen', name: 'Canteen', at: 'in the canteen', about: 'Siomai, gossip, and one electric fan for everybody', who: ['manang', 'dodong', 'kaye', 'inu'], things: ['tv', 'fan'], air: 'canteen' },
  { id: 'field', name: 'Field', at: 'on the field', about: 'Grass, a ball, and a coach without a class', who: ['coach', 'jomar', 'trixie', 'berting', 'inu2'], things: [], air: 'field', outside: true },
  { id: 'train', name: 'LRT', at: 'on the LRT', about: 'Half an hour with strangers. It is always the next station', who: ['dj', 'lola', 'aya', 'rico', 'tulog', 'tito', 'trainguard'], things: [], air: 'train' },
  { id: 'gate', name: 'Gate', at: 'at the gate', about: 'ID, please. And fish balls, three pesos each', who: ['guard', 'tusok', 'driver', 'miming'], things: ['noise'], air: 'street', outside: true },
  { id: 'library', name: 'Library', at: 'in the library', about: 'Whisper. At night, somebody sits in the last row', who: ['tahimik', 'bea', 'luz'], things: ['book', 'cards'], air: 'room' },
  { id: 'faculty', name: 'Faculty room', at: 'in the faculty room', about: 'Your professors know your grades. You can ask', who: [], things: ['kettle', 'printer'], air: 'room' },
];
export const PLACE = new Map(PLACES.map((p) => [p.id, p]));
/** Only when it is dark. */
export const AT_NIGHT = new Set(['luz']);
