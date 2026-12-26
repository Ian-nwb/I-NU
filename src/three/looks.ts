import type { Extra, FaceId, Hair, Look, Wear } from './person.ts';

export const START: Look = { skin: '#d59d76', hair: '#1c1720', style: 'side', wear: 'polo', top: '#eef2fa', legs: '#23283c', extra: [], face: 2 };

export const SKINS = ['#f6d3bb', '#eebf99', '#e3ae86', '#d59d76', '#c58a63', '#a87048', '#7d4f3a', '#5a3728'];
export const HAIR_COLORS = ['#1c1720', '#3a2a26', '#5b3a2e', '#8b5e3c', '#c98a3d', '#d9d6e2', '#b3223a', '#7a1526', '#23408f', '#7b5cff', '#ff7fa3', '#2fb36b'];
export const STYLES: [Hair, string][] = [
  ['short', 'Short'],
  ['side', 'Side part'],
  ['spiky', 'Spiky'],
  ['curly', 'Curly'],
  ['bob', 'Bob'],
  ['long', 'Long'],
  ['tail', 'Ponytail'],
  ['bun', 'Bun'],
  ['hijab', 'Hijab'],
  ['cap', 'Cap'],
  ['bald', 'None'],
];
export const WEARS: [Wear, string][] = [
  ['polo', 'Uniform'],
  ['shirt', 'Org shirt'],
  ['hoodie', 'Hoodie, in this heat'],
];
export const TOPS = ['#eef2fa', '#23408f', '#7a1526', '#f2b71f', '#2f8f6b', '#e2738f', '#7fb7ff', '#8a6cd8', '#3a3f58', '#1c2030'];
export const LEGS = ['#23283c', '#3b5a8c', '#8a7a5c', '#5a5f73', '#7a1526', '#e8e4da'];
export const FACES: [FaceId, string][] = [
  [2, 'Bawal ngumiti'],
  [3, 'Small smile'],
  [4, 'Too happy'],
  [6, 'Caught blinking'],
  [5, 'Worried'],
  [7, 'Saw the tuition'],
  [1, 'Eight o’clock class'],
  [0, 'Group project'],
];
export const EXTRAS: [Extra, string][] = [
  ['glasses', 'Glasses'],
  ['beard', 'Beard'],
  ['headset', 'Headset'],
  ['tie', 'Tie'],
  ['scarf', 'Scarf'],
  ['pearls', 'Pearls'],
];

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;
export function randomLook(): Look {
  return {
    skin: pick(SKINS),
    hair: pick(HAIR_COLORS.slice(0, 5).concat(pick(HAIR_COLORS))),
    style: pick(STYLES)[0],
    wear: pick(WEARS)[0],
    top: pick(TOPS),
    legs: pick(LEGS),
    extra: EXTRAS.filter(() => Math.random() < 0.2).map(([e]) => e),
    face: pick(FACES)[0],
  };
}

export const person = (skin: string, hair: string, style: Hair, wear: Wear, top: string, extra: Extra[] = [], face: FaceId = 2, legs = '#23283c'): Look => ({ skin, hair, style, wear, top, legs, extra, face });
/** Everybody on campus. All of them are invented. */
export const PEOPLE = {
  registrar: person('#e3ae86', '#3a2a26', 'bun', 'shirt', '#7a1526', ['glasses', 'pearls'], 1),
  guard: person('#a87048', '#1c1720', 'cap', 'polo', '#3a4a7a', [], 2),
  cashier: person('#d59d76', '#1c1720', 'bob', 'polo', '#e2738f', ['headset'], 3),
  colonia: person('#c58a63', '#d9d6e2', 'side', 'polo', '#f2e9d2', ['glasses', 'tie'], 3),
  kaye: person('#eebf99', '#1c1720', 'long', 'polo', '#eef2fa', ['lace'], 3),
  jomar: person('#c58a63', '#241d25', 'spiky', 'hoodie', '#3a3f58', ['lace'], 2),
  bea: person('#d59d76', '#5b3a2e', 'tail', 'shirt', '#2f8f6b', ['lace', 'glasses'], 4),
  dodong: person('#a87048', '#1c1720', 'short', 'polo', '#eef2fa', ['lace'], 5),
  manang: person('#c58a63', '#3a2a26', 'bun', 'shirt', '#f2b71f', [], 4),
} satisfies Record<string, Look>;
export type PersonId = keyof typeof PEOPLE;
