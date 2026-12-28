/** Integrative Programming and Technologies: JavaScript properly, in the browser and in Node. */
import { person } from '../three/looks.ts';
import { IPT1 } from './ipt1.ts';
import { IPT2 } from './ipt2.ts';
import { subject } from './types.ts';

export default subject(
  'ipt',
  {
    look: person('#e3b48f', '#1a1420', 'emo', 'hoodie', '#3a4a8c', ['earrings'], 2),
    name: 'Sir Asinc Hintay',
    about: 'Is still waiting for an answer from 2014. In the meantime he has done nine other things.',
    hello: 'You have used JavaScript. Now we look under the hood. Some of it is oil, some of it is from 1995.',
  },
  [...IPT1, ...IPT2],
);
