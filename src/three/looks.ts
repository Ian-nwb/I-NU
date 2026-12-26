import type { Bottom, Extra, FaceId, Hair, Look, Shoes, Wear } from './person.ts';

export const START: Look = { skin: '#d59d76', hair: '#1c1720', style: 'side', wear: 'polo', top: '#eef2fa', legs: '#23283c', bottom: 'long', shoes: 'black', extra: [], face: 2 };

export const SKINS = ['#fae0cd', '#f6d3bb', '#eebf99', '#e3ae86', '#d59d76', '#c58a63', '#a87048', '#8f5b40', '#7d4f3a', '#5a3728'];
export const HAIR_COLORS = ['#1c1720', '#3a2a26', '#5b3a2e', '#8b5e3c', '#c98a3d', '#e8c27a', '#d9d6e2', '#8a8f9f', '#b3223a', '#7a1526', '#e2632f', '#23408f', '#4fa3e0', '#7b5cff', '#c06be0', '#ff7fa3', '#2fb36b', '#1fb5a8'];
export const STYLES: [Hair, string][] = [
  ['side', 'Side part'],
  ['short', 'Short'],
  ['curtain', 'K-drama'],
  ['under', 'Undercut'],
  ['buzz', 'Semi-kalbo'],
  ['spiky', 'Spiky'],
  ['curly', 'Curly'],
  ['mullet', 'Mullet'],
  ['emo', 'Emo, 2008'],
  ['bowl', 'Bowl cut'],
  ['mohawk', 'Mohawk'],
  ['afro', 'Afro'],
  ['dreads', 'Dreads'],
  ['manbun', 'Man bun'],
  ['bob', 'Bob'],
  ['pixie', 'Pixie'],
  ['bangs', 'Full bangs'],
  ['long', 'Long'],
  ['wavy', 'Wavy'],
  ['halfup', 'Half up'],
  ['tail', 'Ponytail'],
  ['bun', 'Bun'],
  ['pigtails', 'Pigtails'],
  ['braids', 'Two braids'],
  ['sidebraid', 'Side braid'],
  ['space', 'Space buns'],
  ['hijab', 'Hijab'],
  ['tito', 'Tito'],
  ['bald', 'None'],
  ['cap', 'Cap'],
  ['backcap', 'Cap, backwards'],
  ['beanie', 'Beanie'],
  ['bucket', 'Bucket hat'],
  ['salakot', 'Salakot'],
];
export const WEARS: [Wear, string][] = [
  ['polo', 'Uniform'],
  ['blouse', 'Uniform, blouse'],
  ['pe', 'PE uniform'],
  ['shirt', 'Org shirt'],
  ['stripes', 'Stripes'],
  ['hoodie', 'Hoodie, in this heat'],
  ['sweater', 'Lola’s sweater'],
  ['jersey', 'Jersey'],
  ['sando', 'Sando'],
  ['flannel', 'Flannel'],
  ['varsity', 'Varsity jacket'],
  ['denim', 'Denim jacket'],
  ['blazer', 'Blazer'],
  ['lab', 'Lab gown'],
  ['overalls', 'Overalls'],
  ['dress', 'Dress'],
  ['barong', 'Barong'],
  ['terno', 'Terno'],
  ['apron', 'Side job'],
  ['raincoat', 'Raincoat'],
];
/** Clothes that only look right in a certain color bring it along. */
export const BRINGS: Partial<Record<Wear, Partial<Look>>> = { barong: { top: '#f6ecd2', legs: '#1c2030' }, denim: { top: '#4a70ab' }, lab: { top: '#f7f9fd' }, raincoat: { top: '#f2c21f' }, polo: { top: '#eef2fa' }, blouse: { top: '#eef2fa' }, pe: { top: '#ffffff', legs: '#23408f' }, blazer: { top: '#2b3a63' }, varsity: { top: '#7a1526' }, terno: { top: '#c93b6e' }, jersey: { top: '#23408f' }, overalls: { top: '#f2b71f', legs: '#3b5a8c' } };
export const BOTTOMS: [Bottom, string][] = [
  ['long', 'Pants'],
  ['shorts', 'Shorts'],
  ['skirt', 'Skirt'],
  ['maxi', 'Long skirt'],
];
export const SHOES: [Shoes, string][] = [
  ['black', 'Black shoes'],
  ['sneakers', 'Sneakers'],
  ['tsinelas', 'Tsinelas'],
  ['clogs', 'Clogs with holes'],
  ['boots', 'Boots'],
];
export const TOPS = ['#eef2fa', '#23408f', '#7a1526', '#f2b71f', '#2f8f6b', '#e2738f', '#7fb7ff', '#8a6cd8', '#e2632f', '#1fb5a8', '#9bd15a', '#c9a27a', '#6b7289', '#3a3f58', '#1c2030'];
export const LEGS = ['#23283c', '#3b5a8c', '#8a7a5c', '#5a5f73', '#7a1526', '#23408f', '#e8e4da', '#2f6b4f', '#c93b6e', '#f2b71f'];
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
  ['shades', 'Shades, indoors'],
  ['headset', 'Headset'],
  ['backpack', 'Backpack'],
  ['mask', 'Face mask'],
  ['beard', 'Beard'],
  ['mustache', 'Mustache'],
  ['earrings', 'Earrings'],
  ['pearls', 'Pearls'],
  ['tie', 'Tie'],
  ['scarf', 'Scarf'],
  ['sash', 'Best in Attendance'],
  ['band', 'Headband'],
  ['flower', 'Sampaguita'],
  ['bow', 'Ribbon'],
  ['catears', 'Cat ears'],
  ['crown', 'Crown'],
];

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;
export function randomLook(): Look {
  const wear = pick(WEARS)[0];
  const style = pick(STYLES)[0];
  // Only one thing on the head, or it becomes a tower.
  const hats = ['band', 'flower', 'bow', 'catears', 'crown', 'headset'];
  const hat = ['cap', 'backcap', 'beanie', 'bucket', 'salakot', 'hijab'].includes(style);
  const extra = EXTRAS.filter(([e]) => !(hat && hats.includes(e)) && Math.random() < 0.11).map(([e]) => e);
  const firstHat = extra.find((e) => hats.includes(e));
  return {
    skin: pick(SKINS),
    hair: pick(HAIR_COLORS.slice(0, 5).concat(pick(HAIR_COLORS))),
    style,
    wear,
    top: pick(TOPS),
    legs: pick(LEGS),
    bottom: pick(['long', 'long', 'long', 'shorts', 'skirt'] as const),
    shoes: pick(SHOES)[0],
    ...BRINGS[wear],
    extra: extra.filter((e) => !hats.includes(e) || e === firstHat).filter((e) => e !== 'shades' || !extra.includes('glasses')),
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
