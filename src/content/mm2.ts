/** Advanced Multimedia Systems: Photoshop for grown-ups, and things that move. What the big programs do is recalculated here pixel by pixel. */
import { person } from '../three/looks.ts';
import { MM2A } from './mm2a.ts';
import { MM2B } from './mm2b.ts';
import { subject } from './types.ts';

export default subject(
  'mm2',
  {
    look: person('#f6d3bb', '#2fb36b', 'manbun', 'hoodie', '#5e429f', ['earrings', 'glasses'], 3),
    name: 'Sir Layer Kulay',
    about: 'Is back, with more layers. Has once spent a whole night on one ear, and says that it was the best night of his life.',
    hello: 'Last term you learned to change a photo. This term you learn to change it so that nobody notices. So we also have to talk about when you should not.',
  },
  [...MM2A, ...MM2B],
);
