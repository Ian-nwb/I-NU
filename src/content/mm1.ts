/** Multimedia Systems: pictures, type, layout, sound and video. With Canva and Photoshop, and things to play with. */
import { person } from '../three/looks.ts';
import { MM1A } from './mm1a.ts';
import { MM1B } from './mm1b.ts';
import { subject } from './types.ts';

export default subject(
  'mm1',
  {
    look: person('#f6d3bb', '#2fb36b', 'manbun', 'stripes', '#f2b71f', ['earrings'], 1),
    name: 'Sir Layer Kulay',
    about: 'Straightens the frames in every restaurant he enters. Has a printed list of fonts that he does not greet.',
    hello: 'Before we make anything beautiful, we make it readable. Beautiful comes by itself then, mostly at two in the morning.',
  },
  [...MM1A, ...MM1B],
);
