import { careful, further, key, list, match, note, order, pick, table, type More } from '../types.ts';

export default {
  1: further([
    note(
      'Questions that test an idea',
      table(['Test', 'Ask yourself'], ['harm', 'who could be hurt, and how badly?'], ['rule', 'would I want everyone to do this?'], ['mirror', 'would I accept it if it were done to me?'], ['newspaper', 'could I explain it in public?']),
      'The first is **consequences**, the second **duties**, the third **fairness**. They often agree. When they do not, you have found the real problem, and it deserves a talk instead of a quick decision.',
    ),
    pick('An app secretly records location “for later ideas”. Which test fails first?', ['The newspaper test: it could not be explained openly', 'None, data is useful', 'Only the speed test', 'It depends on the color'], 'Secrecy is the warning sign.'),
    note(
      'Design choices are ethical choices',
      list('a preselected “yes, send me ads” box', 'cancelling hidden five screens deep', 'a timer that resets when you reload', 'guilt text on the “no” button'),
      'These are **dark patterns**: designs that make people do what they did not intend. They often work, which is exactly why someone on the team has to say that they are not acceptable.',
      key('Legal is the floor, not the goal.'),
    ),
    pick('Which is a dark pattern?', ['Hiding the cancel button on purpose', 'A clear price', 'An undo button', 'A confirmation before deleting'], 'It works against the user.'),
  ]),

  2: further([
    note(
      'Honesty about what you can do',
      list('say when a task is beyond your skill, and what you can deliver', 'report bugs you know of, also your own', 'do not hide a delay until the last day', 'give credit for code and ideas that are not yours'),
      'Open source code comes with a **license**. Using it means following it: keep the notices, and check whether your own code then has to be published too.',
      table(['License', 'Roughly'], ['MIT, Apache', 'use freely, keep the notice'], ['GPL', 'what you distribute must stay open']),
    ),
    pick('You find a serious bug the day before release. What do you do?', ['Report it clearly with its risk', 'Ship and say nothing', 'Delete the test that shows it', 'Blame a teammate'], 'Others must be able to decide with the facts.'),
    note(
      'When the order is wrong',
      list('make sure you understood it', 'say the concern clearly, in writing, with a safer option', 'ask someone higher or an ethics or legal contact', 'refuse to do something illegal'),
      'Reporting wrongdoing is hard and can cost something. Keeping dated notes protects you and keeps the account accurate.',
      careful('Do not take company data home as “proof” without advice: that can itself be against the law.'),
      key('Codes of ethics put the public interest before the wishes of a client.'),
    ),
    order('A manager asks for something doubtful. Bring it in order.', ['Clarify what is asked', 'State the concern in writing', 'Propose another way', 'Escalate if needed'], 'Start small and clear.'),
  ], match('Principle', { 'protect users first': 'public interest', 'say what you cannot do': 'honesty', 'keep what you saw private': 'confidentiality' }, 'Core duties of the profession.')),
} satisfies More;
