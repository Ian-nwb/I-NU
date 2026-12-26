/** Object-Oriented Programming, put together. */
import { person } from '../three/looks.ts';
import { BASICS, LAB1 } from './oop1.ts';
import { LAB2, LATER, PROJECT } from './oop2.ts';
import { subject } from './types.ts';

export default subject(
  'oop',
  {
    look: person('#d59d76', '#7a1526', 'wavy', 'blazer', '#7a1526', ['earrings'], 1),
    name: 'Ma’am Clarisa Mana',
    about: 'Inherited the subject from her professor, who inherited it from his. Private about her life, public about your mistakes.',
    hello: 'I am an object of the class Professor. I have a name, a grading sheet and a method called fail. Please do not make me call it.',
  },
  [...BASICS.slice(0, 4), LAB1, ...BASICS.slice(4), ...LATER.slice(0, 2), LAB2, ...LATER.slice(2), PROJECT],
  { own: true },
);
