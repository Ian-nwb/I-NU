/** Advanced Web Programming: Express, MongoDB, Firebase. The servers of the lessons really run, see src/serve. */
import { person } from '../three/looks.ts';
import { subject } from './types.ts';
import { WE2A } from './we2a.ts';
import { WE2B } from './we2b.ts';
import { WE2C } from './we2c.ts';
import { WE2D } from './we2d.ts';
import { WE2E } from './we2e.ts';
import { WE2F } from './we2f.ts';
import { WE2G } from './we2g.ts';
import { WE2H } from './we2h.ts';
import { WE2P } from './we2p.ts';

export default subject(
  'we2',
  {
    look: person('#a87048', '#15110f', 'dreads', 'shirt', '#b3223a', ['glasses'], 2),
    name: 'Sir Rekwes Tugon',
    about: 'Answers every question exactly once. Then he forgets who has asked. If you come back, please bring your cookie.',
    hello: 'You have built beautiful pages. But where did the data come from? From me. Now you go to the other side of the counter. Here it is hot, everybody wants something at the same time, and half of what they send is nonsense. You will love it.',
  },
  [...WE2A, ...WE2B, ...WE2C, ...WE2D, ...WE2E, ...WE2F, ...WE2G, ...WE2H, ...WE2P],
);
