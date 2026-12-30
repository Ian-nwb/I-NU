/** Web Systems and Technologies: everything that a browser understands. */
import { person } from '../three/looks.ts';
import { subject } from './types.ts';
import { WST1 } from './wst1.ts';
import { WST2 } from './wst2.ts';
import more from './more/wst.ts';

export default subject(
  'wst',
  {
    look: person('#f6d3bb', '#7b5cff', 'space', 'overalls', '#23408f', ['earrings'], 4),
    name: 'Ma’am Divina Tag',
    about: 'Reads the source code of restaurant menus before she orders. Closes every tag, also in conversation.',
    hello: 'The web is the only big machine in the world into which everybody can look. Press F12, and it shows you everything. So let us learn to read it, and then to write in it.',
  },
  [...WST1, ...WST2], { more },
);
