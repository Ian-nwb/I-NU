/** Advanced Information Assurance and Security: from the letter of permission to the report. Everything from the side of the one who protects. */
import { person } from '../three/looks.ts';
import { IA2A } from './ia2a.ts';
import { base, IA2B } from './ia2b.ts';
import { IA2C } from './ia2c.ts';
import { cli, fillraw, linux, match, note, order, pick, project, raw, said, sort, subject, table, value } from './types.ts';

export default subject(
  'ia2',
  {
    look: person('#b9794a', '#17131a', 'beanie', 'hoodie', '#23703a', [], 2),
    name: 'Sir Kali Ugat',
    about: 'Tests the security of banks, and has never entered one without a signed letter. He locks his bicycle with three locks, and checks each of them twice.',
    hello: 'You will learn to look at systems the way a thief does. And then you do the opposite of what he does: you ask first, you break nothing, and you write everything down. Whoever only wants to break things can go now. The others sign here.',
  },
  [
    ...IA2A,
    ...IA2B,
    ...IA2C,

    project(
      'The check of Kape ni Kuya',
      'A whole job, from the letter to the handshake at the end. Everything that you have learned, once in the right order.',
      note(
        'The job',
        'Kape ni Kuya has a shop on the internet, with 4,120 orders and two servers. The owner heard on the radio that “somebody was hacked again”. He calls you.',
        raw('txt', `Scope:   shop.kape.example
         10.0.5.10  (web)
         10.0.5.20  (database)
Not:     pay.partner.example
Time:    Jan 11-15
Allowed: scans, tests by hand,
         with test accounts only
Contact: R. Kuya, 0917 000 0000`),
        'Read the letter twice. Then print it, and put it next to your keyboard.',
      ),
      sort('What do you do in these five days?', { 'Yes': ['Scan 10.0.5.10 and 10.0.5.20', 'Create two test accounts in the shop, and test with them', 'Read the settings of the two servers together with the owner'], 'No': ['Test the payment page of the partner', 'Send a phishing mail to the barista', 'Scan the whole network 10.0.5.0/24'] }, 'Two addresses stand in the letter, not the network. And tricks on people are not in it at all.'),
      cli('Scan the two servers of the letter, with versions. Which port of the database server should nobody be able to reach from outside? Write its number into port.txt.', linux({
        name: 'kali',
        lab: { '10.0.5.10': [['22/tcp', 'open', 'ssh', 'OpenSSH 10.2'], ['443/tcp', 'open', 'https', 'nginx 1.30']], '10.0.5.20': [['22/tcp', 'open', 'ssh', 'OpenSSH 10.2'], ['5432/tcp', 'open', 'postgresql', 'PostgreSQL 13.4']] },
        goals: [['port.txt has the right number', 'cat ~/port.txt', '^5432$']],
        way: `nmap -sV 10.0.5.10
nmap -sV 10.0.5.20
echo 5432 > port.txt`,
      }), 'F-01: the database talks to everybody. And PostgreSQL 13 has not been getting updates since November 2025.'),
      cli('You sit with the owner at the database server. Make PostgreSQL listen only to its own machine (localhost), and restart it. The shop has a tunnel, so it still gets there.', linux({
        name: 'db',
        services: { postgresql: { about: 'PostgreSQL database', port: 5432, user: 'postgres', conf: '/etc/postgresql/postgresql.conf', bind: "^listen_addresses = '([^']+)'" } },
        files: { '/etc/postgresql/postgresql.conf': "# who may connect\nlisten_addresses = '*'\nport = 5432\n" },
        goals: [['It listens only to itself', 'ss -tln', '127\\.0\\.0\\.1:5432'], ['It is running', 'systemctl is-active postgresql', '^active$']],
        way: `ss -tln
cat /etc/postgresql/postgresql.conf
sudo sed -i "s/'\\*'/'localhost'/" /etc/postgresql/postgresql.conf
sudo systemctl restart postgresql
ss -tln`,
      }), 'F-01 closed, after ten minutes, on the first day. Things like that do not wait for the report.'),
      fillraw('F-02. With the account test-ben you could open the order of test-ana. The developer shows you the code. Repair it.', 'js', `const orders = [{ id: 7, owner: 'test-ana', item: 'Barako, 1 kg' }];

function order(user, id) {
  if (!user) return 401;
  const o = orders.find((x) => x.id === id);
  if ([[!o ‖‖ o.owner !== user.name|!o|o.owner !== user.name && !o]]) return 404;
  return o.item;
}

console.log(order(undefined, 7));
console.log(order({ name: 'test-ben' }, 7));
console.log(order({ name: 'test-ben' }, 8));
console.log(order({ name: 'test-ana' }, 7));`, 'Not there, or not his: the same answer. So Ben does not even learn that order 7 exists.', { out: '401\n404\n404\nBarako, 1 kg' }),
      value('How bad is F-02? From the internet, always works, a normal account is enough, no click, reaches no other systems, all secrets readable, nothing changed, nothing stops. What does the calculator say?', String(base('AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N')), 'Medium, says the formula. But 4,120 addresses of people can be read. So you write next to it why you want it closed this week.'),
      fillraw('F-03. The sign-in lets robots try as often as they like. Three tries at once, then one every minute.', 'js', `function take(b, now) {
  b.left = Math.min(b.size, b.left + (now - b.at) / [[60|1|3600]]);
  b.at = now;
  if (b.left < 1) return false;
  b.left -= 1;
  return true;
}

const ana = { size: [[3|1|0]], left: 3, at: 0 };
console.log([0, 1, 2, 3, 4, 70].map((s) => take(ana, s)));`, 'After 70 seconds, one coin has dropped in again. A person hardly notices that. A robot gives up.', { out: '[ true, true, true, false, false, true ]' }),
      match('Five findings. Which cure belongs to which?', { 'The database listens to everybody': 'Only localhost, and a firewall', 'Orders of others can be opened': 'Compare the owner', 'Endless tries at the sign-in': 'A bucket per account and per address', 'PostgreSQL 13, without updates': 'Plan a new version, with a test first', 'The backup lies on the same disk': 'A second one, somewhere else' }, 'Every finding needs exactly one sentence that says what to do.'),
      order('In which order does it have to be repaired?', ['The database that talks to everybody (done on day 1)', 'The orders of others', 'The brake at the sign-in', 'The backup on another machine', 'The new version of PostgreSQL, with a plan'], 'Reachable and simple first. The big change last, but with a date, not “sometime”.'),
      pick('Which summary do you send to the owner?', ['“Until Monday, strangers could reach your database. That is closed. Every customer could read the orders of the others: please have that repaired this week. The backups work, that is good.”', '“Five vulnerabilities, thereof one CWE-639, see appendix.”', '“Your system is a catastrophe. You were very lucky.”', '“Everything is safe now.”'], 'What was, what is done, what is to be done, and what is good. Four sentences.'),
      note(
        'Four weeks later',
        table(['Finding', 'January', 'Retest'], ['F-01 Database open', 'high', 'closed'], ['F-02 Orders of others', 'medium', 'closed'], ['F-03 No brake', 'medium', 'closed'], ['F-04 Backup on the same disk', 'medium', 'closed'], ['F-05 Old PostgreSQL', 'medium', 'planned for March 6']),
        said('“Thank you”, says the owner, and puts a bag of Barako on the table. “And how long is it safe now?” — “Until somebody changes something. So call me next year.”'),
        'You delete all data, confirm it in writing, and file the letter. The most important tool in this job was a sheet of paper with a signature.',
      ),
    ),
  ],
);
