/** Advanced Mobile Programming, the second lab: a release on a Friday, and what comes after it. */
import { careful, cli, commits, fillraw, lab, linux, mend, note, order, pick, raw, sort, table, value } from './types.ts';

const RENAMED = `import express from 'express';

const app = express();
const parcels = [
  { id: 1, recipient: 'Mika', status: 'waiting' },
  { id: 2, recipient: 'Kuya Bong', status: 'returned' },
];

app.get('/parcels', (req, res) => {
  res.json(parcels);
});

app.listen(3000);`;

export const MO2F = [
  lab(
    'Friday, five p.m.',
    'Version 2.0 is out, for five percent of the people. There is cake. And then the phone of Ma’am Ibon begins to buzz.',
    note(
      'Twenty minutes later',
      'At five o’clock, the team has sent out version 2.0.0 of Padala Rider. Of 10,000 people, 500 have it now. At 5:20, the crash reports look like this:',
      table(['Error', 'Phones', 'Since'], ['`SocketException`', '212', '1.0.0'], ['`no such column: note`', '60', '2.0.0'], ['`Null is not a subtype of String`', '4', '1.8.0']),
      'Nobody wants to go through such an evening. That is what this lab is for: so that you have done it once while it costs nothing.',
    ),
    pick('Which line do you look at first?', ['`no such column`. It is new since today, and it hits 60 of 500', '`SocketException`. It has the biggest number', '`Null is not a subtype`. It is the oldest', 'None of them. First the cake'], 'There are always people without network. What counts after a release is what was **not** there yesterday. By the way, this is why nobody releases on a Friday.'),
    value('60 of the 500 people cannot open the app any more. How many would it be if all 10,000 got this version?', 1200, '60 ÷ 500 is 12 percent, and 12 percent of 10,000 are 1,200. For them, the app is not slow or ugly. It is gone, and with it their tour.'),
    order('What do you do now?', ['Stop the rollout in the store', 'Tell the team and Ate Cora, in two sentences', 'Make it happen on a phone of your own', 'Repair it, and nothing else', 'Try it with old data', 'Send the new version to five percent again'], 'First close the tap, then wipe the floor. And “nothing else”, because everything that you quickly take along could be the next mistake.'),
    pick('The report from one of the 60 phones. Where do you begin to read?', ['`local.dart`, line 58. It is the first line that is yours', 'At the very top. The mistake is in sqflite', '`main.dart`, line 12. Everything begins there', 'Nowhere. Only the store can read this'], 'Everything above it only says how the error traveled. In a million apps, sqflite works. So the question is what **you** have asked it.', raw('txt', `no such column: note
#0 wrapDatabaseException
   package:sqflite_common/src/exception
#1 SqfliteDatabaseMixin.txnRawQuery
   package:sqflite_common/src/database
#2 SqliteLocal.parcels
   package:rider/local.dart:58
#3 Sync.run
   package:rider/sync.dart:21
#4 main
   package:rider/main.dart:12`)),
    pick('You install 2.0.0 on your own phone, and it works. On all five phones of the team it works. Why not on the 60?', ['You have all deleted the old app before. The 60 have updated it', 'The 60 have older phones', 'The 60 have no network', 'The store has sent them another app'], 'With a new installation, `onCreate` runs and makes all columns. Whoever updates still has the table from the summer. So never try an update on an empty phone: first the old version, then a few parcels, then the new one over it.'),
    fillraw('Which steps does each phone need? The app is now at version 3 of its database.', 'dart', `List<String> steps(int from) => [
  if (from [[<|==]] 2) 'ALTER TABLE parcels ADD COLUMN note TEXT',
  if (from < [[3|2]]) 'CREATE TABLE photos (parcel TEXT, file TEXT)',
];

void main() {
  for (final from in [1, 2, 3]) {
    print('from $from: \${steps(from).length}');
  }
}`, 'Some people skip versions. Whoever comes from 1 needs both steps, one after the other. With `==`, he only gets the second one, and the evening begins again.', { out: 'from 1: 2\nfrom 2: 1\nfrom 3: 0' }),
    note(
      'Not from here',
      'The repair is written. But on `main`, there is already half a chat that somebody began this morning. If you now build from `main`, you repair the database and send out half a chat.',
      'That is what **tags** are for. `v2.0.0` marks exactly what is in the store. You begin there, repair only this one thing, and bring it back into `main` afterwards. This is called a **hotfix**:',
      commits(`git config --global user.name "Ana Reyes"
git config --global user.email ana@mail.example
mkdir rider
cd rider
git init
git commit --allow-empty -m "Version 2.0"
git tag v2.0.0
git commit --allow-empty -m "Half a chat"
git switch -c hotfix v2.0.0
git commit --allow-empty -m "Repair"
git tag v2.0.1
git switch main
git merge hotfix`, 'The repair begins where the store is, not where main is.'),
    ),
    cli('Make a branch `hotfix` from the tag `v2.0.0`. The repaired file lies in `~/repaired.dart` and has to become `lib/local.dart`. In `pubspec.yaml`, the version becomes `2.0.1+28`. Commit it, mark it with `v2.0.1`, and bring it back into `main`.', linux({
      start: `git config --global user.name "Ana Reyes"
git config --global user.email ana@mail.example
echo "if (from < 2) addColumn();" > repaired.dart
mkdir -p rider/lib
cd rider
git init
printf 'name: rider\\nversion: 2.0.0+27\\n' > pubspec.yaml
echo "// nothing for old phones" > lib/local.dart
git add .
git commit -m "Version 2.0.0"
git tag v2.0.0
echo "// half a chat" > lib/chat.dart
git add .
git commit -m "Begin with the chat"`,
      goals: [
        ['v2.0.1 has the new version number', 'cd ~/rider; git show v2.0.1:pubspec.yaml', '2\\.0\\.1\\+28'],
        ['and the repaired file', 'cd ~/rider; git show v2.0.1:lib/local.dart', 'addColumn'],
        ['There is no chat in it', 'cd ~/rider; git ls-tree -r --name-only v2.0.1', '^lib/local\\.dart\\npubspec\\.yaml\\s*$'],
        ['main has the repair and the chat', 'cd ~/rider; git show main:lib/local.dart main:lib/chat.dart', 'addColumn[\\s\\S]*half a chat'],
      ],
      way: `git switch -c hotfix v2.0.0
cp ~/repaired.dart lib/local.dart
sed -i 's/2.0.0+27/2.0.1+28/' pubspec.yaml
git status
git commit -am "Update old databases, too"
git tag v2.0.1
git switch main
git merge hotfix
git log --oneline --graph`,
    }), 'The last step is forgotten most often. Then the same mistake is back in version 2.1, and nobody understands why.'),
    note(
      'And the others?',
      'While you are repairing, Ate Cora calls. Her own app shows empty lines. She does not even have 2.0.0! What has happened to her?',
      'The **server** was renewed this afternoon, too. Somebody found that `to` is a bad name and called it `recipient`. And there is a new status, `returned`. The new app knows both. The other 9,500 phones do not.',
      careful('An app is not a web page. You cannot replace it over night. For months, the server has to understand every version that is still out there.'),
    ),
    mend(
      'Every app says in the header `X-App` which version it is. Below 2.0.0, the server should answer as before: `to` instead of `recipient`, and `onTheWay` instead of `returned`. An app that says nothing is even older.',
      RENAMED,
      [
        ['GET /parcels\nX-App: 2.0.0', '200 [{"id":1,"recipient":"Mika","status":"waiting"},{"id":2,"recipient":"Kuya Bong","status":"returned"}]'],
        ['GET /parcels\nX-App: 1.9.0', '200 [{"id":1,"to":"Mika","status":"waiting"},{"id":2,"to":"Kuya Bong","status":"onTheWay"}]'],
        ['GET /parcels', '200 [{"id":1,"to":"Mika","status":"waiting"},{"id":2,"to":"Kuya Bong","status":"onTheWay"}]'],
        ['GET /parcels\nX-App: 10.2.0', '200 [{"id":1,"recipient":"Mika","status":"waiting"},{"id":2,"recipient":"Kuya Bong","status":"returned"}]'],
      ],
      [[`app.get('/parcels', (req, res) => {
  res.json(parcels);
});`, `const forOldApps = ({ id, recipient, status }) => ({
  id,
  to: recipient,
  status: status === 'returned' ? 'onTheWay' : status,
});

app.get('/parcels', (req, res) => {
  const version = req.get('X-App') ?? '1';
  const old = Number(version.split('.')[0]) < 2;
  res.json(old ? parcels.map(forOldApps) : parcels);
});`]],
      ['`req.get(\'X-App\')` gives you the text, or `undefined`. What do you take then?', 'Only the number in front of the first point counts. And compare it as a **number**: as a text, “10” is smaller than “2”', '`parcels.map(…)` makes a new list. Do not change the old one'],
      'This is called **backward compatible**. The data has its new names, and only at the door somebody translates for the old ones. When the last 1.9 has disappeared, you delete these six lines, and you celebrate.',
    ),
    pick('A review from Tito Boy, one star: “opens and closes, opens and closes. I have 14 deliveries in there!!” What do you answer?', ['“We are sorry. The repair, 2.0.1, comes today by 8 p.m. Please do not delete the app: your deliveries are safe in it.”', '“Please delete the app and install it again.”', '“It works on all of our phones.”', '“Thank you for your feedback! ⭐”'], 'The second one sounds helpful and is the worst. In his app, there is an outbox with 14 letters that have never been sent. Whoever deletes the app deletes them, too.'),
    value('At 8 p.m., 2.0.1 goes to 500 people. After two days, it has crashed on 2 of these phones. For how many percent of the people did it run without a crash? (one digit behind the point)', ['99.6'], '498 ÷ 500. Above 99.5, you may sleep, and send it to 20 percent.'),
    sort('Monday, 9 a.m. The team sits together. What really helps next time?', { 'Changes something': ['a test that opens a database from version 1', 'an old phone in the drawer, with the oldest app on it', 'the server is tried with the last three versions', 'releases only from Monday to Wednesday'], 'Only feels good': ['everybody promises to be more careful', 'finding out whose fault it was', 'a second cake'] }, 'This meeting is called a **postmortem**, and the best ones do not know the word “fault”. People make mistakes, always. So change the way, not the person.'),
    fillraw('And this is the test. It would have prevented the whole evening.', 'dart', `import 'package:flutter_test/flutter_test.dart';

void main() {
  test('whoever comes from version 1 gets every step', () {
    expect(steps([[1|3]]), [[hasLength|isNull]](2));
  });

  test('whoever is up to date gets none', () {
    expect(steps(3), [[isEmpty|isNotEmpty]]);
  });
}`, 'Five lines. Mistakes that have cost an evening deserve a test of their own, for ever.', { style: true }),
  ),
];
