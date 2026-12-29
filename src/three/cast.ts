/** Everybody one can talk to. All of them are invented, also the ones who look like somebody from your class. */
import { PEOPLE, person } from './looks.ts';
import type { Look } from './person.ts';

export const CAST: Record<string, Look> = {
  manang: { ...PEOPLE.manang, wear: 'apron' },
  dodong: PEOPLE.dodong,
  kaye: PEOPLE.kaye,
  jomar: PEOPLE.jomar,
  bea: PEOPLE.bea,
  guard: PEOPLE.guard,
  coach: person('#a87048', '#1c1720', 'cap', 'pe', '#ffffff', ['mustache'], 3),
  trixie: { ...person('#eebf99', '#3a2a26', 'pigtails', 'jersey', '#7a1526', ['bow'], 4, '#f2b71f'), bottom: 'skirt', shoes: 'sneakers' },
  berting: { ...person('#8f5b40', '#d9d6e2', 'salakot', 'sando', '#e8e4da', ['mustache'], 3, '#5a5f73'), shoes: 'boots' },
  lola: { ...person('#d59d76', '#d9d6e2', 'bun', 'sweater', '#8a6cd8', ['glasses', 'pearls'], 3, '#5b4a86'), shoes: 'tsinelas' },
  aya: { ...person('#c58a63', '#1c1720', 'bun', 'blouse', '#ffffff', ['mask'], 2, '#e8f1f2'), shoes: 'clogs' },
  rico: person('#a87048', '#1c1720', 'side', 'barong', '#f6ecd2', [], 5, '#1c2030'),
  tulog: person('#d59d76', '#241d25', 'curtain', 'hoodie', '#4a4f6a', ['backpack'], 6),
  tito: person('#c58a63', '#8a8f9f', 'tito', 'stripes', '#2f8f6b', ['glasses'], 1),
  trainguard: { ...PEOPLE.guard, skin: '#c58a63', hair: '#1c1720', style: 'tail', top: '#2f6b4f' },
  dj: person('#e3ae86', '#7b5cff', 'emo', 'denim', '#4a70ab', ['headset'], 3),
  tusok: person('#a87048', '#f5f6fa', 'cap', 'apron', '#d1551f', ['mustache'], 4),
  driver: { ...person('#8f5b40', '#e2434f', 'backcap', 'sando', '#7fb7ff', [], 3, '#8a7a5c'), bottom: 'shorts', shoes: 'tsinelas' },
  tahimik: { ...person('#eebf99', '#d9d6e2', 'bun', 'sweater', '#3f9a78', ['glasses', 'pearls'], 1), bottom: 'skirt' },
  luz: person('#eef1ff', '#2a2f4a', 'long', 'dress', '#f7f9ff', [], 3),
};
