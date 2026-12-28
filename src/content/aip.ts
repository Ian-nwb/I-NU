/** AI Prompt Engineering. Works without the internet and without any provider: what a model says here has been written down before. */
import { person } from '../three/looks.ts';
import { AIP1 } from './aip1.ts';
import { AIP2 } from './aip2.ts';
import { subject } from './types.ts';

export default subject(
  'aip',
  {
    look: person('#e8b48b', '#5a2e1f', 'wavy', 'dress', '#7a3f9e', ['earrings', 'glasses'], 1),
    name: 'Ma’am Prompta Sagot',
    about: 'Answers every question with a better question. Her shopping lists have a role, a context and three examples.',
    hello: 'You can ask a machine anything. The art is to notice when the answer is nonsense.',
  },
  [...AIP1, ...AIP2],
);
