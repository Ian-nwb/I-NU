/** Web Programming: React, with apps that really run in the lessons. */
import { person } from '../three/looks.ts';
import { WE1A } from './we1a.ts';
import { WE1B } from './we1b.ts';
import { WE1C } from './we1c.ts';
import { WE1D } from './we1d.ts';
import { subject } from './types.ts';

export default subject(
  'we1',
  {
    look: person('#c98d5e', '#15110f', 'spiky', 'jersey', '#1f7a8c', [], 2),
    name: 'Sir Propio Estado',
    about: 'Remembers everything that belongs to him, and nothing else. If you want him to know something, you have to pass it on.',
    hello: 'I am a component. You give me props, I give you a lesson. If you ask me the same thing twice, you get the same answer. Always.',
  },
  [...WE1A, ...WE1B, ...WE1C, ...WE1D],
);
