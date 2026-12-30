/** Systems Analysis and Design: from "I want an app" to ten pages that a team can build from. */
import { person } from '../three/looks.ts';
import { SAD1 } from './sad1.ts';
import { SAD2 } from './sad2.ts';
import { subject } from './types.ts';
import more from './more/sad.ts';

export default subject('sad', {
  look: person('#e3a97c', '#2b1d14', 'bowl', 'polo', '#7a5fc7', ['tie'], 1),
  name: 'Sir Flowen Dibuho',
  about: 'Draws everything. Has drawn the way to his own wedding as an activity diagram, with a decision in the middle. The answer was yes.',
  hello: 'Before we build anything, we ask. And after that, we ask again.',
}, [...SAD1, ...SAD2], { more });
