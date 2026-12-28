/** Information Assurance and Security, first half: what we protect, hashes, keys, signing in, rights. */
import { finger, guess, layers, rsa, stolen, totp } from './toys/sec.ts';
import { careful, fillraw, graph, int, key, lab, lesson, list, match, note, one, order, pick, prints, raw, sort, steps, table, tryit, value, type Maker } from './types.ts';

const promise: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['The server is down during the enrollment', 'Availability', 'Nobody reads or changes anything. But nobody can work, either.'],
    ['A classmate reads your grades', 'Confidentiality', 'He saw what was not meant for him.'],
    ['Somebody changes 2.75 into 1.0', 'Integrity', 'The data are still there, but they are no longer true.'],
    ['The backup was lost in the flood', 'Availability', 'What is gone cannot be used.'],
    ['An e-mail with all phone numbers goes to the whole school', 'Confidentiality', 'No hacker was needed for that.'],
    ['The amount of a transfer is changed on the way', 'Integrity', 'It arrives, but it is not what was sent.'],
  ] as const);
  return pick(`${text}. Which promise was broken?`, [right, ...['Confidentiality', 'Integrity', 'Availability'].filter((x) => x !== right)], why);
};
const danger: Maker = (r) => {
  const [p, d] = [int(r, 1, 5), int(r, 1, 5)];
  return value(`A risk: how likely is it? ${p} of 5. How bad would it be? ${d} of 5. How many points does it get?`, p * d, `${p} × ${d} = ${p * d}. ${p * d >= 15 ? 'Do something about it this week.' : p * d >= 6 ? 'Plan it.' : 'Write it down, and look at it again next year.'}`);
};
const tool: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['Store passwords', 'A slow hash with a salt', 'Nobody ever needs the password itself. Also not you.'],
    ['Store medical data so that you can read them again', 'Encryption with one key', 'It must come back, so a hash is no use. The key lies somewhere else.'],
    ['Check whether a download has been changed', 'A fast hash', 'Compare the SHA-256 with the one on the page of the maker.'],
    ['Prove that this file really comes from you', 'A signature', 'Made with your secret key, checked with your open one.'],
  ] as const);
  const all = ['A slow hash with a salt', 'Encryption with one key', 'A fast hash', 'A signature'];
  return pick(`${text}. What do you take?`, [right, ...all.filter((x) => x !== right)], why);
};
const factor: Maker = (r) => {
  const [text, right] = one(r, [
    ['A code from an app on your phone', 'Something you have'],
    ['A PIN', 'Something you know'],
    ['Your fingerprint', 'Something you are'],
    ['The name of your first dog', 'Something you know'],
    ['A small key for the USB port', 'Something you have'],
    ['Your face', 'Something you are'],
  ] as const);
  return pick(`${text}. Which kind of proof is it?`, [right, ...['Something you know', 'Something you have', 'Something you are'].filter((x) => x !== right)], 'Two factors means: from two different kinds. Two passwords are still only one.');
};

export const IA1A = [
  lesson(
    'Three promises',
    'say what security is, and which promise is broken when something happens',
    [
      note(
        'What do we protect?',
        'Not computers. We protect **promises** to people. There are three of them, and they have been the same for fifty years:',
        table(['Promise', 'Means'], ['**Confidentiality**', 'only those who may see it can see it'], ['**Integrity**', 'it is right, and nobody has secretly changed it'], ['**Availability**', 'it is there when it is needed']),
        'Together: **CIA**. When you hear about a problem, first ask which of the three it is. The cure is a different one each time.',
      ),
      sort('Which promise was broken?', { Confidentiality: ['A list of grades hangs on the wall with names', 'A lost USB stick with addresses'], Integrity: ['A virus changes numbers in a sheet', 'A cashier overwrites yesterday’s total'], Availability: ['The website is too slow to use', 'All files are locked, and a ransom is demanded'] }, 'If the thieves also copied the files before they locked them, two promises are broken at once.'),
      note(
        'They get in each other’s way',
        'You could lock your data into a concrete block and sink it into the sea. Perfectly confidential, and nobody can use it. Every protection costs something:',
        table(['More of this', 'costs'], ['a password with 30 characters', 'time, and calls for help'], ['checking everything three times', 'speed'], ['ten copies everywhere', 'ten places where it can be stolen']),
        'So the question is never “is it secure?”, but: “secure **enough**, for **what**, against **whom**?”',
        key('Security that nobody can work with is not used. Then it is no security.'),
      ),
      pick('The staff must change their password every month, with special characters. Now it is written on a note on the monitor. What went wrong?', ['The rule was so annoying that people went around it', 'The staff is stupid', 'The note is too small', 'Once a week would be better'], 'If everybody breaks a rule, the rule is broken. Later we see what works better.'),
      note(
        'Who does something like that?',
        table(['Who', 'Wants', 'How often?'], ['**Programs** that search the whole net', 'any open door', 'every few minutes'], ['**Criminals**', 'money', 'often'], ['**Your own people**', 'mostly nothing: it is a mistake', 'most often'], ['**Somebody angry**', 'revenge', 'rarely, but he knows everything'], ['**States**', 'secrets', 'rarely, and hardly to be stopped']),
        '“We are too small, nobody is interested in us.” The programs of the first line do not ask who you are. They try every address on the internet.',
      ),
      match('Who was it, probably?', { '4,000 sign-ins per hour with the name admin': 'A program that searches everywhere', 'An e-mail with 300 addresses in the field To': 'An own mistake', 'All files are locked, pay 2 bitcoins': 'Criminals', 'Two hours after he was fired, the database was empty': 'Somebody angry' }, 'The last one could have been prevented with one line on a checklist: take away all rights on the last day.'),
      note(
        'Two more words',
        list('**Authenticity**: does it really come from the one who is written there?', '**Non-repudiation**: can he deny it later? A signature and a good log prevent that'),
        'Some books count them as the fourth and fifth promise. Others say they belong to integrity. For the exam: learn all five.',
      ),
      pick('“I have never canceled this payment!” says the cashier. Which promise is it about?', ['Non-repudiation: is there a log that proves it?', 'Availability', 'Confidentiality', 'None'], 'If five people share one account, nobody can prove anything. Also not that it was somebody else.'),
    ],
    ['Confidentiality, integrity, availability.', 'Enough security, for this, against that. Never “totally secure”.', 'Most often it is a mistake, not an attack.', 'Programs search the whole net. Nobody is too small.', 'Everybody has an account of his own, or no log is worth anything.'],
    [promise, promise],
  ),

  lesson(
    'Hole, threat, risk',
    'find out what could happen, and decide what to do about it first',
    [
      note(
        'Three words that everybody mixes up',
        table(['Word', 'Is', 'Example'], ['**Vulnerability**', 'a hole', 'the window has no lock'], ['**Threat**', 'something that could use it', 'a thief, a storm'], ['**Risk**', 'how likely × how bad', 'ground floor in Manila, or 30th floor?']),
        'A hole without a threat is not urgent. A threat without a hole cannot do anything. Only both together are a risk.',
      ),
      match('Which word fits?', { 'An old version of the web server': 'Vulnerability', 'A group that attacks schools': 'Threat', 'Next week we may lose all grades': 'Risk', 'The backup, tried out every month': 'Control: it makes the risk smaller' }, 'The fourth word, control, is everything that you do against it.'),
      note(
        'The table of worries',
        'First write down what is **valuable**: data, devices, the trust of the parents. Then, for each one: what could happen? Give points from 1 to 5.',
        table(['Risk', 'Likely', 'Bad', '='], ['Laptop is stolen, not encrypted', '4', '4', '**16**'], ['Server room is under water', '2', '5', '**10**'], ['Somebody guesses the Wi-Fi', '3', '2', '**6**'], ['Meteorite', '1', '5', '**5**']),
        'The numbers are guesses. That does not matter: they force you to talk about it, and to begin at the top, instead of with what is the most fun.',
      ),
      value('How likely: 3 of 5. How bad: 5 of 5. How many points?', 15, '3 × 5 = 15. This belongs to the top of the list.'),
      note(
        'Four answers',
        table(['Answer', 'For example'], ['**Make it smaller**', 'encrypt the disks of all laptops'], ['**Avoid it**', 'do not collect birthdays at all'], ['**Pass it on**', 'an insurance, or a payment service'], ['**Accept it**', 'meteorite: written down, signed, done']),
        'Accepting is allowed. But **knowingly**, and by somebody who may decide it. “We did not know” and “we decided it” are two different sentences in front of a judge.',
      ),
      sort('Which answer is it?', { Smaller: ['Turn on updates', 'A second factor'], Avoid: ['Do not store card numbers'], 'Pass on': ['An insurance against cyberattacks'], Accept: ['The old printer has a hole, but no network'] }, 'The best data are the ones that you do not have. Nobody can steal them.'),
      note(
        'Not one wall, but several',
        layers,
        'This is called **defense in depth**. If the firewall fails, the sign-in is still there. If a password is stolen, he still needs the second factor. If he gets in anyway, he only sees what this one account may see. And the alarm rings.',
      ),
      value('Each layer stops 90 percent. How many of 1,000 attacks get through three layers?', 1, '1,000 → 100 → 10 → 1. Three ordinary doors are better than one wonderful gate.'),
      note(
        'Think like the other side, on paper',
        'Take the drawing of your system, and go along every arrow with six questions. The first letters make **STRIDE**:',
        table(['', 'Question', 'Breaks'], ['**S**poofing', 'can he pretend to be somebody?', 'who it is'], ['**T**ampering', 'can he change something?', 'integrity'], ['**R**epudiation', 'can he deny it?', 'the log'], ['**I**nformation', 'can he read too much?', 'confidentiality'], ['**D**enial', 'can he stop it?', 'availability'], ['**E**levation', 'can he become admin?', 'rights']),
        'An hour of this with three people and coffee finds more than a week of searching afterwards.',
      ),
      pick('The app sends the price of the product in the form, and the server believes it. Which letter is it?', ['T: he can change it on the way', 'S: he pretends to be the shop', 'D: he stops the shop', 'R: he denies it'], 'So the server takes the price out of its own database. From the browser it only takes: which product, and how many.'),
    ],
    ['Risk = hole and threat together: how likely × how bad.', 'Points from 1 to 25, then begin at the top.', 'Make it smaller, avoid it, pass it on, or accept it knowingly.', 'Several layers, because each one has holes.', 'STRIDE: six questions for each arrow in the drawing.'],
    [danger, danger, pick('What is the difference between a threat and a vulnerability?', ['The threat uses the hole, the vulnerability is the hole', 'None', 'A threat is a hole, a vulnerability an attacker', 'One is for PCs, the other for phones'], 'The thief and the open window.')],
  ),

  lesson(
    'Hashing: fingerprints of data',
    'say what a hash can do, what it cannot do, and where it is used',
    [
      note(
        'A machine with one direction',
        'You put anything in: a word, a film, a whole disk. Out comes a number that is always equally long. That is a **hash**.',
        finger,
        table(['It is', 'So'], ['always the same for the same data', 'you can compare'], ['completely different after the smallest change', 'you notice every change'], ['a one-way street', 'nobody can calculate the text out of it'], ['nearly unique', 'nobody has ever found two texts with the same SHA-256']),
      ),
      pick('A film of 4 gigabytes, and the word “hi”. How long are their SHA-256 hashes?', ['Both the same: 256 bits, 64 characters', 'The film has the longer one', '“hi” has the longer one', 'Both as long as the data'], 'That is why it cannot be turned back: a film does not fit into 64 characters.'),
      note(
        'In code',
        raw('js', `import { createHash } from "node:crypto";

const sha = (text) =>
  createHash("sha256").update(text).digest("hex");

const file = "Grade of Ana: 1.25";
const saved = sha(file);

console.log(saved.slice(0, 12), saved.length);
console.log(sha("Grade of Ana: 1.25") === saved);
console.log(sha("Grade of Ana: 1.00") === saved);`, { out: `4036c6343c2b 64
true
false` }),
        'Does something like this protect your grades? Only if the thief cannot also change `saved`. A hash next to the file says: nothing broke **by accident**. Against somebody who does it on purpose, you need a key. That comes later.',
      ),
      sort('What are hashes used for?', { 'Hash': ['Has this download arrived completely?', 'Git: every commit has one', 'Find two photos that are exactly the same'], 'Not with a hash': ['Read the text again later', 'Make a file smaller, and unpack it'] }, 'If the original must come back, it is encryption or packing, not hashing.'),
      note(
        'Old ones that are broken',
        table(['Name', 'Length', 'Today'], ['MD5', '32 characters', 'broken: two different files with the same hash, in seconds'], ['SHA-1', '40', 'broken since 2017'], ['**SHA-256**', '64', 'good'], ['SHA-3, BLAKE3', '64', 'good, newer']),
        '“Broken” means: somebody can make **two** files with the same fingerprint. A harmless contract, and a bad one. You sign the first, he shows the second. For finding accidental mistakes, MD5 still works, but there is no reason to take it.',
      ),
      pick('A page still shows an MD5 next to the download. What does it help against?', ['Only against mistakes on the way', 'Against everything', 'Against somebody who exchanges the file on the server', 'Against viruses'], 'Whoever can exchange the file can also exchange the number next to it.'),
      note(
        'With a key: HMAC',
        'Your server gets a message: “Order 88 is paid.” Is it from the bank, or from anybody? Both of you know a secret word. The bank hashes message **and** secret, and sends the result along.',
        raw('js', `import { createHmac } from "node:crypto";

const mark = (text, key) =>
  createHmac("sha256", key).update(text).digest("hex").slice(0, 8);

const text = "order=88;paid=yes";
const from = mark(text, "our-secret");

console.log(mark(text, "our-secret") === from);
console.log(mark("order=89;paid=yes", "our-secret") === from);
console.log(mark(text, "guessed") === from);`, { out: `true
false
false` }),
        'You have already seen it in Integrative Programming, with the webhooks. Now you know why it works.',
      ),
      prints('js', `import { createHash } from "node:crypto";

const h = (t) => createHash("sha256").update(t).digest("hex");

console.log(h("Ana") === h("Ana"));
console.log(h("Ana") === h("ana"));
console.log(h("").length);`, `true
false
64`, [`true
true
64`, `false
false
0`, `true
false
0`], 'The same text, the same hash. A small letter, a different one. And even nothing has a fingerprint.'),
      fillraw('Check whether the message really comes from the shop.', 'js', `import { createHmac } from "node:crypto";

const sign = (text) =>
  [[createHmac|createHash|randomBytes]]("sha256", "s3cret").[[update|split|slice]](text).digest("hex");

const text = "total=500";
const sent = sign(text);

console.log(sign("total=5") [[===|!==|=]] sent);`, 'Out comes false: 5 pesos were not signed. In real code, take timingSafeEqual to compare, so that nobody can measure how many characters were right.', { out: 'false' }),
    ],
    ['The same in, the same out. A small change, and all is different.', 'One way: there is no way back to the text.', 'SHA-256 yes, MD5 and SHA-1 no longer.', 'A hash alone finds mistakes. With a key (HMAC) it also finds liars.', 'Whoever wants to read it again needs encryption.'],
    [tool, value('How many characters does a SHA-256 have, written in hexadecimal?', 64, '256 bits, 4 bits per character: 256 / 4 = 64.')],
  ),

  lesson(
    'Storing passwords',
    'store passwords in such a way that even a stolen table does not betray them',
    [
      note(
        'One day, the table is gone',
        'Plan for it. Every year, tables with hundreds of millions of accounts are stolen, also from companies with a thousand security people. The question is only: what is in it?',
        stolen,
        'And why is that so bad, if it is only the password for a forum? Because most people use the same one for their e-mail. And with the e-mail, you can reset everything else.',
      ),
      pick('Why does a salt help, although it stands openly next to the hash?', ['Everybody has a different one. So ready-made lists are useless, and equal passwords look different', 'It makes the password longer, so nobody can guess it', 'It is secret', 'It encrypts the hash'], 'The salt does not have to be secret. It has to be **different** for each user, and random.'),
      note(
        'Slow is good',
        'SHA-256 is fast. Wonderful for files, terrible for passwords: one graphics card tries billions per second. So there are hashes that are slow **on purpose**, and need a lot of memory.',
        guess,
        table(['Take', 'Setting, at least'], ['**Argon2id**', '19 MiB of memory, 2 rounds'], ['scrypt', 'if there is no Argon2'], ['bcrypt', 'only in old systems, cost 10 or more']),
        'For you, half a second when signing in is nothing. For the thief, who has to try billions, it is the end.',
      ),
      pick('“We hash our passwords with SHA-256, so they are safe.” What do you answer?', ['SHA-256 is too fast for that. Take Argon2id, it is slow on purpose', 'Right, SHA-256 has never been broken', 'Take MD5, it is shorter', 'Better encrypt them, then we can read them again'], 'A good tool for the wrong job. It is not about breaking the hash, but about **trying out** passwords, and there speed helps the thief.'),
      fillraw('Which one is made for passwords?', 'js', `import { randomBytes, scryptSync } from "node:crypto";

const salt = [[randomBytes(16)|"salt"|"1234"]];
const hash = [[scryptSync|String|Buffer.from]]("adobo-at-kanin", salt, 32);

console.log(salt.length, hash.length);`, 'A new random salt for each user, and a slow hash. In a real project you take a library for Argon2id, and it does both for you.', { out: '16 32', style: true }),
      note(
        'The same thing complete',
        raw('js', `import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

function store(password) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 32);
  return salt.toString("hex") + ":" + hash.toString("hex");
}

function check(password, stored) {
  const [salt, hash] = stored.split(":").map((x) => Buffer.from(x, "hex"));
  return timingSafeEqual(hash, scryptSync(password, salt, 32));
}

const ana = store("adobo-at-kanin");
const ben = store("adobo-at-kanin");

console.log(ana === ben);
console.log(check("adobo-at-kanin", ana));
console.log(check("Adobo-at-kanin", ana));`, { out: `false
true
false` }),
        'Look at the first line of the output: the same password, but two different entries. And nowhere is there a function that gives you the password back. If an app can send you your **old** password by e-mail, it has stored it wrongly.',
      ),
      pick('You click on “Forgot password”, and get an e-mail: “Your password is: kahel77”. What do you know now?', ['They store it readable. Change it everywhere you use it', 'They have good service', 'The mail is encrypted', 'Nothing special'], 'A good app sends a link with which you choose a **new** one. It does not know the old one itself.'),
      note(
        'Which rules for users?',
        'For decades: “At least 8 characters, one capital letter, one number, one special character, and a new one every 90 days.” The result was `Password1!`, then `Password2!`. Since 2025 the American institute NIST officially says something different:',
        table(['Yes', 'No'], ['at least **15** characters, if there is only a password', 'forced special characters'], ['at least 8 with a second factor', 'a new one every 90 days'], ['refuse those that are on lists of stolen ones', '“the name of your first pet?”'], ['allow long ones, spaces, and pasting', 'at most 12 characters']),
        'Four random words are easy to remember and hard to guess: “jeepney tuesday velvet onion”. Even better: a password manager invents and remembers them.',
      ),
      sort('Which rule is a good one?', { Good: ['At least 15 characters', 'Not one of the 10,000 most common ones', 'A new one if it was stolen'], Outdated: ['Exactly 8 characters', 'Must contain a # or a !', 'A new one every month'] }, 'Length beats strangeness. And change it when there is a **reason**.'),
      value('A PIN has 4 digits. How many different ones are there?', 10000, '10 × 10 × 10 × 10. A computer needs a blink of an eye for that. That is why your phone locks itself after a few mistakes: the lock is the protection, not the PIN.'),
      order('Ana creates an account. What does the server do?', ['Check the length, and whether it is on the list of stolen ones', 'Make a random salt', 'Calculate the slow hash of password and salt', 'Store salt and hash', 'Forget the password'], 'Also in the log! “POST /signup password=…” in a log file is the most common way in which readable passwords are born.'),
    ],
    ['Never store the password itself. Nobody needs it.', 'A salt for each user, random, not secret.', 'A slow hash: Argon2id, or scrypt.', 'Length instead of special characters, and no monthly change.', 'An app that knows your old password is a bad one.'],
    [tool, tool, value('How many possibilities does a password with 3 small letters (a–z) have?', 17576, '26 × 26 × 26 = 17,576. Far too few.')],
  ),

  lesson(
    'Encryption: locks and keys',
    'explain the difference between one key and two keys, and what HTTPS does with both',
    [
      note(
        'One key',
        'A box, and one key for closing and opening it. This is called **symmetric**. It is fast, and it is everywhere: your disk, your phone, every page with https. The usual one is called **AES**.',
        raw('js', `import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const key = randomBytes(32), nonce = randomBytes(12);

const lock = createCipheriv("aes-256-gcm", key, nonce);
const box = Buffer.concat([lock.update("Meet me at 5"), lock.final()]);
const seal = lock.getAuthTag();

const open = createDecipheriv("aes-256-gcm", key, nonce);
open.setAuthTag(seal);
console.log(open.update(box) + open.final());`, { out: 'Meet me at 5' }),
        '**GCM** also puts a seal on it: if somebody changes one single bit on the way, opening fails. Always take one with a seal.',
      ),
      prints('js', `import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const key = randomBytes(32), nonce = randomBytes(12);
const lock = createCipheriv("aes-256-gcm", key, nonce);
const box = Buffer.concat([lock.update("pay 100"), lock.final()]);
const seal = lock.getAuthTag();

box[0] = box[0] ^ 1; // somebody changes one bit

const open = createDecipheriv("aes-256-gcm", key, nonce);
open.setAuthTag(seal);
try {
  console.log(open.update(box) + open.final());
} catch {
  console.log("Somebody has touched this!");
}`, 'Somebody has touched this!', ['pay 100', 'pay 101', 'qay 100'], 'Without the seal you would get “qay 100”, and nobody would notice it. With an amount, that would be expensive.'),
      note(
        'And how does the key get to you?',
        'With one key there is a problem: before you can write in secret, you have to exchange a secret. For 3,000 years there was no answer to it. Then, in the seventies, somebody had the idea: **two** keys. What one of them locks, only the other one can open.',
        rsa,
        'Real ones do not have 4 digits, but more than 600. To break them, you would have to find the two prime numbers of which 3233 is made: 53 × 61. With 600 digits, nobody can do that.',
      ),
      match('Who uses which key?', { 'Ben wants to write Ana a secret': 'Ana’s open key', 'Ana reads the secret': 'Ana’s secret key', 'Ana signs a contract': 'Ana’s secret key, on the hash', 'Ben checks the signature': 'Ana’s open key, to compare' }, 'Whoever owns the pair is always Ana. Her open key may stand on her door, her secret one never leaves her.'),
      note(
        'Signing',
        'Turned around, the pair does something else: Ana locks the **hash** of a document with her **secret** key. Everybody can open it with her open one, and compare. If it fits, two things are proven: it comes from Ana, and nobody has changed it since.',
        raw('js', `import { generateKeyPairSync, sign, verify } from "node:crypto";

const ana = generateKeyPairSync("ed25519");
const text = Buffer.from("I owe Ben 100 pesos");
const mark = sign(null, text, ana.privateKey);

const fits = (t) =>
  verify(null, Buffer.from(t), ana.publicKey, mark);

console.log(fits("I owe Ben 100 pesos"));
console.log(fits("I owe Ben 900 pesos"));`, { out: `true
false` }),
        'Every app in a store is signed like this, every update of your phone, and every `git push` over SSH. Under the E-Commerce Act, RA 8792, an electronic signature can count like one on paper.',
      ),
      sort('One key, or a pair?', { 'One key': ['The disk of your laptop', 'A backup of 200 GB', 'A ZIP file with a password'], 'A pair': ['Sign an app for the store', 'git push with SSH', 'The beginning of an https connection'] }, 'The pair is slow. It is used to agree on **one** key, and then the fast one takes over.'),
      note(
        'HTTPS, step by step',
        steps('The browser says hello, and sends half of a secret', 'The server answers with its half, and with its **certificate**: “I am shop.example, and this authority confirms it with its signature”', 'The browser checks the signature, the name, and the date', 'Both calculate the same key out of the two halves. It was never sent', 'From here on: AES, fast, with a new key for every visit'),
        'Three things are achieved: nobody reads along, nobody changes anything, and you talk to the right one. The lock in the browser does **not** say that the shop is honest. Also cheaters have a certificate, it costs nothing.',
      ),
      pick('A page has a lock in the address bar. What do you know for sure?', ['Nobody between you and this server reads along', 'The shop is honest', 'The page has no viruses', 'My data are stored encrypted there'], 'The way is protected, not the destination. What the server does with it afterwards is another question.'),
      order('The browser opens https://shop.example. What happens?', ['The browser says hello', 'The server shows its certificate', 'The browser checks who has signed it, for which name, and until when', 'Both agree on one key', 'Everything else goes through AES'], 'All of this takes a few hundredths of a second. If the third step fails, you see the big red warning. Do not click it away on a bank.'),
      pick('A colleague has invented his own encryption: “Nobody knows how it works, so it is safe.” What do you say?', ['Take AES or a well-known library. What only one person has tested, only he believes in', 'Great, secret is always better', 'Only if it is longer than AES', 'Put both on top of each other'], 'The good methods are open to everybody, and for 25 years the best people of the world have tried to break them. Only the **key** is secret.'),
    ],
    ['One key: fast, for everything big. AES with a seal (GCM).', 'Two keys: open and secret. What one locks, the other opens.', 'Signature: hash plus secret key. Everybody can check it.', 'HTTPS: the pair to agree, then one key.', 'Never invent your own. Only the key is secret, not the method.'],
    [tool, pick('Ben wants to send Ana something that only she can read. Which key does he take?', ['Ana’s open key', 'His own secret key', 'Ana’s secret key', 'His own open key'], 'Everybody has her open one. Only she can open it with the secret one.'), pick('What does the lock in the browser **not** promise?', ['That the shop is honest', 'That nobody reads along', 'That nothing is changed on the way', 'That the name of the page is right'], 'A certificate checks the name, not the character.')],
  ),

  lesson(
    'Signing in',
    'build a sign-in that survives stolen passwords and patient robots',
    [
      note(
        'Three kinds of proof',
        table(['You', 'For example', 'Can be'], ['**know** it', 'password, PIN', 'guessed, betrayed, copied'], ['**have** it', 'phone, small USB key', 'lost, stolen'], ['**are** it', 'finger, face', 'never exchanged']),
        '**Two factors** (2FA, MFA) means: two **different** kinds. Then a stolen password is not enough. This one switch stops nearly all attacks with stolen passwords.',
        careful('A finger that has been copied cannot be changed. That is why it only unlocks the phone, and never leaves it.'),
      ),
      sort('Two factors, or only one?', { 'Really two': ['Password, and a code from the app', 'Card, and PIN'], 'Only one, twice': ['Password, and the name of your dog', 'PIN, and a second PIN'] }, 'Two things that you **know** can be betrayed on the same phone call.'),
      note(
        'The code that changes',
        totp,
        'When you scan the QR code, the phone gets the secret, once. After that it needs no internet: both calculate HMAC(secret, time). It is called **TOTP**, and works in every authenticator app.',
        table(['Second factor', 'How good?'], ['Text message', 'better than nothing. The number can be taken over, and codes are read out on the phone'], ['App with codes', 'good. But you can still type it into a wrong page'], ['**Passkey**, USB key', 'the best: it only answers to the right address']),
      ),
      note(
        'Passkeys: without a password',
        'Your phone makes a pair of keys for **each** website. The open one goes to the server, the secret one never leaves the phone. When signing in, the server sends a random number, the phone signs it, after you have shown your finger.',
        list('Nothing to remember, nothing to guess', 'The server only has open keys. Nothing worth stealing', 'On a faked page, nothing happens: the phone looks at the **address**, and has no key for it'),
        'This last point is the big one. A tired person can be fooled, an exact comparison cannot.',
      ),
      pick('Why does a passkey not work on “piso-bank.verify-now.example”?', ['It belongs to one exact address, and this is another one', 'Because the page has no lock', 'It does work, that is the danger', 'Because the finger is different'], 'You would perhaps not have noticed it. The phone does.'),
      note(
        'Patient robots',
        'Somebody tries 10,000 passwords for one account, or one password for 10,000 accounts, or millions of stolen pairs from another website. So count:',
        raw('js', `const tries = new Map();

function mayTry(who, now) {
  const recent = (tries.get(who) ?? []).filter((t) => now - t < 60);
  if (recent.length >= 3) return false;
  tries.set(who, [...recent, now]);
  return true;
}

for (const second of [0, 5, 10, 15, 61]) {
  console.log(second, mayTry("ana", second));
}`, { out: `0 true
5 true
10 true
15 false
61 true` }),
        'Three tries per minute: no human notices it, but the robot needs years. Count per account **and** per address. And never lock an account forever: otherwise everybody can lock out everybody.',
      ),
      fillraw('Say as little as possible when the sign-in fails.', 'js', `const users = { ana: "hash1" };

function signIn(name, hash) {
  const ok = users[name] [[===|!==|??]] hash;
  return ok ? "Welcome" : [["Name or password is wrong"|"There is no user " + name|"The password of " + name + " is wrong"]];
}

console.log(signIn("ana", "x"));
console.log(signIn("nobody", "x"));`, 'Twice the same answer. Otherwise anybody can find out who has an account here. Think of a clinic!', { out: `Name or password is wrong
Name or password is wrong` }),
      note(
        'And then? The session',
        'After signing in, the browser gets a **random number** in a cookie. Whoever has it is you. So treat it like a key:',
        table(['Setting', 'Protects against'], ['`HttpOnly`', 'scripts cannot read it'], ['`Secure`', 'only over https'], ['`SameSite=Lax`', 'other websites cannot send it along'], ['a new number after signing in', 'one that was slipped to you before'], ['an end, and a real sign-out', 'the PC in the internet café']),
        '“Sign out” must delete the session **on the server**. Only deleting the cookie is like closing your eyes and believing that nobody sees you.',
      ),
      match('What helps against what?', { 'Millions of stolen pairs are tried out': 'Limit the tries, and a second factor', 'A faked page asks for password and code': 'Passkey', 'A script reads the cookie': 'HttpOnly', 'Forgot to sign out in the café': 'Sessions end by themselves' }, 'And the best against all of it: do not build the sign-in yourself. Take a proven library or service.'),
      note('A check of your own', tryit('js', 'A check for new passwords: long enough, and not on the list of stolen ones. Add your own ideas.', `const stolen = ["password", "123456789012345", "iloveyou"];

const good = (p) => p.length >= 15 && !stolen.includes(p);

for (const p of ["Password1!", "123456789012345", "jeepney tuesday velvet"]) {
  console.log(p, good(p));
}`)),
    ],
    ['Know, have, are. Two factors are from two kinds.', 'TOTP: a shared secret and the time. Passkey: a pair of keys per address.', 'Limit the tries, per account and per address.', 'The same answer, no matter what was wrong.', 'The session cookie: HttpOnly, Secure, SameSite, with an end.'],
    [factor, factor, pick('What is the safest second factor?', ['A passkey or a USB key', 'A text message', 'A second password', 'Your birthday'], 'Because it checks the address, and not you.')],
  ),

  lesson(
    'Who may do what?',
    'check rights in the right place, and close the most common hole of all',
    [
      note(
        'Two different questions',
        table(['', 'Asks', 'Fails with'], ['**Authentication**', 'who are you?', '401'], ['**Authorization**', 'may you do this?', '403']),
        'The first one happens once, at the door. The second one at **every single** request. And here is number one of all holes on the web: people check the first, and forget the second.',
      ),
      note(
        'The hole',
        'Ana opens her grades: `/grades/7`. She is curious, and changes the 7 into an 8.',
        raw('js', `const grades = {
  7: { owner: "ana", grade: 1.5 },
  8: { owner: "ben", grade: 2.75 },
};

const read = (user, id) => grades[id].grade;

console.log(read("ana", 7));
console.log(read("ana", 8));`, { out: `1.5
2.75` }),
        'She is signed in, correctly. But nobody has asked whether number 8 belongs to **her**. The name of it: **IDOR**, or BOLA. No tool was needed, only a finger.',
      ),
      fillraw('Close the hole: only the owner and teachers may read.', 'js', `const grades = { 7: { owner: "ana", grade: 1.5 }, 8: { owner: "ben", grade: 2.75 } };

function read(user, id) {
  const g = grades[id];
  if (!g) return 404;
  const may = g.owner === user.name [[‖‖|&&|===]] user.role === "teacher";
  return may ? g.grade : [[404|g.grade|user.name]];
}

console.log(read({ name: "ana", role: "student" }, 8));
console.log(read({ name: "maam", role: "teacher" }, 8));`, 'Many answer 404 instead of 403: then the curious one does not even learn that number 8 exists.', { out: `404
2.75` }),
      pick('A colleague suggests: “We take long random numbers instead of 7 and 8, then nobody can guess them.” What do you think?', ['Good in addition, but the check must be there anyway', 'Good, then we do not need the check', 'Useless', 'Then it gets too slow'], 'Links are forwarded, stand in logs and in the history of the browser. A secret address is not a lock.'),
      note(
        'Roles',
        'You do not give rights to people, but to **roles**, and people get roles. This is **RBAC**.',
        graph([['a', 'Ana', 0, 0], ['b', 'Ma’am Reyes', 0, 1], ['s', 'student', 1, 0, 'gold'], ['t', 'teacher', 1, 1, 'gold'], ['r', 'read own', 2, 0, 'round'], ['w', 'write grades', 2, 1, 'round']], [['a', 's'], ['b', 't'], ['s', 'r'], ['t', 'w']]),
        'If somebody changes the job, you change **one** thing. But roles alone are not enough: a teacher may write grades, but only of **her own** classes. So: role **and** relation.',
      ),
      order('A request comes in: “Change grade 8 to 1.0”. What does the server ask, in which order?', ['Is there a valid session?', 'Does this role have the right to change grades at all?', 'Is it a student of this teacher?', 'Is 1.0 an allowed value?', 'Change it, and write into the log who did it'], 'Each question can end it. And the log is written on success, too, not only on failure.'),
      note(
        'As little as possible',
        '**Least privilege**: everybody gets exactly what he needs for his work, and only as long as he needs it. This is also true for programs:',
        table(['Who', 'Needs', 'Does not need'], ['The web app in the database', 'SELECT, INSERT, UPDATE on its tables', 'DROP TABLE'], ['The assistant in the library', 'loans', 'grades'], ['The backup program', 'read everything', 'delete anything'], ['You, on a normal day', 'a normal account', 'admin']),
        'If the web app is broken into, the thief can only do what the web app could do.',
      ),
      sort('Too many rights, or right?', { 'Just right': ['A cashier sees today’s payments', 'The app may only write into its own folder'], 'Too much': ['All five programmers know the password of the production database', 'The intern is admin, “it is easier”', 'The account of a former employee still works'] }, 'Twice a year, go through the list: who can do what, and does he still need it?'),
      note(
        'No is the default',
        raw('js', `const rules = {
  "GET /grades": ["student", "teacher"],
  "PUT /grades": ["teacher"],
};

const may = (role, what) => (rules[what] ?? []).includes(role);

console.log(may("teacher", "PUT /grades"));
console.log(may("student", "PUT /grades"));
console.log(may("teacher", "DELETE /grades"));`, { out: `true
false
false` }),
        'The last line is the important one. Nobody has thought of DELETE, and the answer is **no**. If it were the other way around, every forgotten rule would be an open door.',
        careful('Hiding a button is not a right. The button is in the browser, and the browser belongs to the user. The check belongs on the **server**, always.'),
      ),
      prints('js', `const rules = { "GET /menu": ["guest", "cook"], "PUT /menu": ["cook"] };
const may = (role, what) => (rules[what] ?? []).includes(role);

console.log(may("guest", "GET /menu"), may("guest", "PUT /menu"), may("cook", "DELETE /menu"));`, 'true false false', ['true false true', 'true true true', 'false false false'], 'What is in no rule is forbidden, also for the cook.'),
    ],
    ['Authentication: who are you? Authorization: may you do that?', 'Check at every request whether this thing belongs to this user.', 'Roles, plus the relation: her own classes.', 'Least privilege, for people and for programs.', 'What is not allowed is forbidden. And it is checked on the server.'],
    [pick('Ana changes the number in the address, and sees Ben’s bill. What is missing?', ['The check whether this bill belongs to her', 'A better password', 'https', 'A longer number'], 'The most common hole of all, and one line closes it.'), pick('The button “Delete” is hidden for students. Is that enough?', ['No, the server must check it, too', 'Yes, they cannot see it', 'Yes, if the page has https', 'Only on phones'], 'Everybody can send requests without any button.'), pick('Which status fits: “I know who you are, but you may not do this”?', ['403', '401', '200', '500'], '401: I do not know you. 403: I know you, and no.')],
  ),

  lab(
    'Eight pieces of code',
    'A colleague is on leave, and you get his code to review. In each piece there is one hole.',
    pick('What is wrong here?', ['The password is stored readable', 'The name is missing', 'It must be called user', 'Nothing'], 'Take a slow hash with a salt. And also look whether old readable ones are still in the backups.', raw('js', `db.users.push({
  name: form.name,
  password: form.password,
});`)),
    pick('And here?', ['MD5 without a salt: all lists of the world know it', 'A comma is missing', 'hash must be a number', 'It is too slow'], 'MD5 is broken and fast, both bad for passwords. And without a salt, two equal passwords look the same.', raw('js', `const hash = md5(password);
db.save(name, hash);`)),
    pick('A sign-in. What does it betray?', ['Whether a name exists: two different messages', 'The password', 'The number of users', 'Nothing'], 'One and the same message for both. And both should take equally long.', raw('js', `if (!user) return "No such user";
if (!right) return "Wrong password";`)),
    pick('Look closely at what the server believes.', ['The price comes from the form. The user can write 1 peso into it', 'There is no discount', 'qty must be a text', 'total is spelled wrong'], 'Take the price out of the database. From the form only: which product, and how many. And check the number, too: what about -3?', raw('js', `const total = form.price * form.qty;
charge(user, total);`)),
    pick('A download of invoices. What is missing?', ['Does this invoice belong to this user?', 'The file ending', 'A loading animation', 'The date'], 'He is signed in, but that is only the first question.', raw('js', `app.get("/invoice/:id", signedIn,
  (req, res) => {
    res.send(invoices[req.params.id]);
  });`)),
    pick('Seen in a public repository. What now?', ['Exchange the key at once. Deleting the line is not enough, it stays in the history', 'Delete the line, done', 'Make the repository private, done', 'Rename the variable'], 'Robots find such keys within minutes. So: a new key, look into the log of the service, and from now on out of the environment.', raw('js', `const key = "sk_live_51Hx9…";
pay(key, amount);`)),
    pick('Is this a good way to make a number for a session?', ['No: it can be guessed. Take crypto.randomBytes', 'Yes, it is random', 'Yes, but it is too long', 'No, it must begin with the name'], 'Math.random() is made for games. Whoever sees a few of its numbers can calculate the next ones.', raw('js', `const session = Math.random();`)),
    pick('The last one. What happens in a brownout of the rights service?', ['Everybody may do everything', 'Nobody may do anything', 'The app crashes', 'The students get a day off'], 'When in doubt: **no**. “Fail closed.” Since 2025, wrong handling of such cases has a place of its own on the OWASP list.', raw('js', `function may(user, what) {
  try {
    return rights.ask(user, what);
  } catch {
    return true;
  }
}`)),
    fillraw('Repair the last one.', 'js', `const rights = { ask() { throw new Error("offline"); } };

function may(user, what) {
  try {
    return rights.ask(user, what);
  } catch (e) {
    console.log("rights: " + e.message);
    return [[false|true|user]];
  }
}

console.log(may("ana", "delete"));`, 'And it is written into the log, so that somebody notices it.', { out: `rights: offline
false` }),
  ),
];
