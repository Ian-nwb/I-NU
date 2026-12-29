/** Advanced Mobile Programming: the app gets a back end, users, and problems. The servers of the lessons really run, see src/serve. */
import { person } from '../three/looks.ts';
import { MO2A } from './mo2a.ts';
import { MO2B } from './mo2b.ts';
import { MO2C } from './mo2c.ts';
import { MO2D } from './mo2d.ts';
import { MO2E } from './mo2e.ts';
import { MO2F } from './mo2f.ts';
import { MO2P } from './mo2p.ts';
import { subject } from './types.ts';

export default subject(
  'mo2',
  {
    look: person('#e3ae86', '#7a3f9e', 'hijab', 'sweater', '#c98f0c', ['glasses'], 1),
    name: 'Ma’am Wigeta Ibon',
    about: 'You know her. She still has two phones, and now she takes both of them into the elevator, to see what the app does when the network is gone.',
    hello: 'You again! Good. Last time, your app was alone, and everything worked. Now it gets a server, users, a camera and an underpass without network. From now on, nothing works by itself. That is where it gets interesting.',
  },
  [...MO2A, ...MO2B, ...MO2C, ...MO2D, ...MO2E, ...MO2F, ...MO2P],
);
