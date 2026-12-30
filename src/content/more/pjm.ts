import { careful, further, key, list, match, note, order, pick, table, value, type More } from '../types.ts';

export default {
  3: further([
    note(
      'A charter on one page',
      table(['Part', 'Example'], ['problem', 'queues of two hours at enrollment'], ['goal', 'under 30 minutes by August'], ['in scope', 'online form, payment reference'], ['out of scope', 'grades, library'], ['people', 'sponsor, team, users'], ['limits', 'budget, date']),
      'Writing **out of scope** feels unfriendly and saves the project: it is what you point to when a good new idea appears in week nine.',
      key('A goal that can be measured can be finished.'),
    ),
    pick('Which goal can be checked?', ['Enrollment takes under 30 minutes by August', 'Make enrollment great', 'Students should be happier', 'Modernize the school'], 'It has a number and a date.'),
    note(
      'Handling a new wish',
      list('write it down', 'estimate the cost in time and money', 'show what would move or be dropped', 'let the sponsor decide', 'update the page if accepted'),
      'This is **change control**. The answer is rarely a plain no. It is “yes, and it costs this”.',
      careful('Small additions agreed in the hallway are how projects double in size without anyone deciding it.'),
    ),
    order('A new request arrives.', ['Write it down', 'Estimate its effect', 'Sponsor decides', 'Update the plan'], 'Visible, weighed, decided.'),
  ]),

  7: further([
    note(
      'Three numbers',
      table(['Name', 'Means', 'Example'], ['PV', 'value planned by today', '100,000'], ['EV', 'value really finished', '80,000'], ['AC', 'money really spent', '120,000']),
      '**CPI = EV / AC** = 0.67: each peso bought 67 centavos of work. **SPI = EV / PV** = 0.8: we are at 80% of the planned pace.',
      'Below 1 is bad, above 1 good, for both.',
      key('Spending half the money does not mean half the work is done.'),
    ),
    value('EV is 90,000 and PV is 100,000. What is the SPI?', '0.9', '90,000 / 100,000.'),
    note(
      'Forecasting and running costs',
      'A simple forecast: **estimate at completion = budget / CPI**. A budget of 300,000 with CPI 0.75 heads for 400,000. Saying so in week ten gives the sponsor choices: more money, less scope or a later date.',
      list('hosting, domains, licenses', 'support and fixes', 'training new staff', 'replacing hardware'),
      careful('Running costs over five years can exceed the cost of building.'),
    ),
    value('Budget 100,000 and CPI 0.8. What is the forecast total?', 125000, '100,000 / 0.8.'),
  ]),

  8: further([
    note(
      'Score and sort',
      table(['Risk', 'Chance 1–5', 'Impact 1–5', 'Score'], ['member drops out', '2', '4', '8'], ['server price rises', '3', '2', '6'], ['client changes mind', '4', '4', '16']),
      'Work on the highest scores first. Each risk gets an **owner**, a sign to watch, and a plan.',
      key('A risk has not happened; an issue has.'),
    ),
    value('A risk has chance 3 and impact 5. What is its score?', 15, '3 × 5.'),
    note(
      'Four answers, with examples',
      table(['Answer', 'Example'], ['avoid', 'drop the risky feature'], ['reduce', 'two people learn the payment code'], ['transfer', 'use a payment provider, or insure'], ['accept', 'keep a small time buffer']),
      list('review the list at every status meeting', 'add new risks, close dead ones'),
      careful('A list written once for the grade and never opened again protects nothing.'),
    ),
    match('Which answer?', { 'buy insurance': 'transfer', 'cut the feature': 'avoid', 'pair two people': 'reduce', 'keep a reserve and watch': 'accept' }, 'Four strategies.'),
  ]),

  11: further([
    note(
      'Before, during, after',
      list('before: a goal and an agenda; invite only those needed', 'during: start on time, park side topics', 'after: who does what, by when, in writing'),
      table(['Status', 'Meaning'], ['green', 'on plan'], ['yellow', 'at risk, we have a plan'], ['red', 'off plan, we need help']),
      'Green until the last day and then suddenly red means the reports were hope, not facts.',
    ),
    pick('What must every meeting end with?', ['Actions with owners and dates', 'A group photo', 'Another meeting', 'Silence'], 'Otherwise nothing changes.'),
    note(
      'Bringing bad news',
      list('early', 'the fact: what happened', 'the effect: on date, cost, scope', 'options, with your recommendation', 'what you need from them'),
      '“The payment service needs approval that takes three weeks. We can launch with cash on June 1 and add online payment on June 22, or move everything. I suggest the first.”',
      careful('Do not blame a person in front of others. Talk about the work.'),
      key('Problems do not improve with age.'),
    ),
    order('Report a delay.', ['State the fact', 'Say the effect', 'Offer options', 'Ask for a decision'], 'So the listener can act.'),
  ]),

  12: further([
    note(
      'Definition of finished',
      list('the acceptance tests pass', 'the client signs', 'users are trained', 'documents, passwords and code are handed over', 'someone is named for support'),
      'The last ten percent holds the dull work: error messages, the report nobody mentioned, the old data. Plan it, or it takes the last week’s nights.',
      careful('Hand over accounts properly. An app whose store account is a former student’s private email is stuck forever.'),
    ),
    pick('Which belongs to a handover?', ['Access to code and accounts, with documents', 'A promise to call', 'Deleting the repository', 'Keeping the passwords private'], 'The next owner must be able to work.'),
    note(
      'Looking back without blame',
      table(['Question', 'Good answer'], ['what went well?', 'weekly demo caught errors early'], ['what did not?', 'data import started too late'], ['what do we change?', 'try import in week 3']),
      'Assume everyone did their best with what they knew. Then people tell what really happened, and the next project gains something.',
      key('A lesson without an action and an owner is only a complaint.'),
    ),
    pick('A good lesson learned is…', ['“Test the data import in week 3; Ben plans it”', '“Ben was slow”', '“Do better”', '“Nothing to say”'], 'Concrete, with an owner.'),
  ]),
} satisfies More;
