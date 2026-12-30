/** Git and GitHub. The command line in the lessons is ours, but it answers like the real one: npm run check:shell. */
import { person } from '../three/looks.ts';
import { GIT1 } from './git1.ts';
import { GIT2 } from './git2.ts';
import { subject } from './types.ts';
import more from './more/git.ts';

export default subject(
  'git',
  {
    look: person('#d59d76', '#1c1720', 'pigtails', 'stripes', '#7a5fc7', ['bow'], 1),
    name: 'Ma’am Comita Sanga',
    about: 'Remembers everything, and who said it. Her diary has 4,112 entries, and every one of them says why.',
    hello: 'Whatever you break in here, we can bring it back. That is the whole subject.',
  },
  [...GIT1, ...GIT2], { more },
);
