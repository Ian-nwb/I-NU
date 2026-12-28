/** Git and GitHub, first half: alone with your own files. Everything in here can be typed, and really answers. */
import { asks, careful, cli, commits, graph, key, lab, lesson, linux, list, match, note, one, order, pick, raw, said, shell, sort, table, term, type Maker } from './types.ts';

export const ME = `git config --global user.name "Ana Reyes"
git config --global user.email ana@mail.example`;
const EMPTY = `${ME}
mkdir shop
cd shop
git init`;
const ONE = `${EMPTY}
echo "Rice 48" > prices.txt
git add .
git commit -m "First prices"`;
const TWO = `${ONE}
echo "Soap 20" >> prices.txt
git commit -am "Add soap"`;
const THREE = `${TWO}
echo "Egg 8" >> prices.txt
git commit -am "Add eggs"`;

const place: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['You have saved the file in your editor, and done nothing else', 'In the folder', 'Git sees it, but has not stored anything yet.'],
    ['You have typed git add', 'On the stage', 'It is chosen for the next commit. It is not a commit yet.'],
    ['You have typed git commit', 'In the repository', 'Now it has a name, a date and a message, and it stays.'],
    ['git status says: Changes to be committed', 'On the stage', 'Green: these go into the next commit.'],
    ['git status says: Untracked files', 'In the folder', 'Git has never seen this file before.'],
    ['git log shows it', 'In the repository', 'The log only knows commits.'],
  ] as const);
  return pick(`${text}. Where is the change now?`, [right, ...['In the folder', 'On the stage', 'In the repository'].filter((x) => x !== right)], why);
};
const undo: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['You have changed a file, not added it, and want the old one back', '`git restore prices.txt`', 'Careful: what you typed since the last commit is gone.'],
    ['You have added a file by accident', '`git restore --staged prices.txt`', 'It leaves the stage, but your change stays in the folder.'],
    ['There is a spelling mistake in the last message, nobody has it yet', '`git commit --amend`', 'It replaces the last commit by a better one.'],
    ['A commit from last week was wrong, and it is already on GitHub', '`git revert`', 'A new commit that does the opposite. Nobody gets into trouble.'],
    ['The last two commits were nonsense, and are only on your PC', '`git reset --hard HEAD~2`', 'The branch goes two steps back. Folder, too.'],
  ] as const);
  const all = ['`git restore prices.txt`', '`git restore --staged prices.txt`', '`git commit --amend`', '`git revert`', '`git reset --hard HEAD~2`'];
  return pick(`${text}. What helps?`, [right, ...all.filter((x) => x !== right).sort(() => r() - 0.5).slice(0, 3)], why);
};
const word: Maker = (r) => {
  const [text, right] = one(r, [
    ['A picture of all files, with a message and a name', 'Commit'],
    ['A name that points to a commit, and moves along', 'Branch'],
    ['Where you are right now', 'HEAD'],
    ['The folder with everything that Git remembers', 'Repository'],
    ['The list of what goes into the next commit', 'Stage'],
  ] as const);
  return pick(`${text}. What is it?`, [right, ...['Commit', 'Branch', 'HEAD', 'Repository', 'Stage'].filter((x) => x !== right).sort(() => r() - 0.5).slice(0, 3)], 'Five words, and you understand nine out of ten pages about Git.');
};

export const GIT1 = [
  lesson(
    'Never again final_v3_REAL',
    'say what Git is for, what GitHub is, and make your first repository',
    [
      note(
        'You know this folder',
        raw('txt', `thesis.docx
thesis_final.docx
thesis_final_v2.docx
thesis_final_v2_REAL.docx
thesis_final_v2_REAL_ma'am edited.docx
thesis_USE THIS ONE.docx`),
        'Which one is the newest? What is the difference between the third and the fourth? Who has changed page 12, and why?',
        '**Git** answers all of this. There is only **one** file with one name. Behind it, Git remembers every version that you have saved on purpose: who, when, what, and why. And you can go back to each of them.',
      ),
      pick('What does Git remember?', ['Every version that you have saved with a commit', 'Every key that you press', 'Only the newest version', 'What stands on your screen'], 'Not automatically. You say: this state is worth remembering.'),
      note(
        'Git is not GitHub',
        table(['**Git**', '**GitHub**'], ['a program on your PC', 'a website'], ['since 2005, by Linus Torvalds, for Linux', 'since 2008, today it belongs to Microsoft'], ['works without internet', 'keeps a copy, and shows it to others'], ['remembers versions', 'adds discussions, reviews, robots']),
        'There are others like GitHub: GitLab, Bitbucket, Codeberg. They all speak Git. It is like e-mail: the program is one thing, the company that carries it is another one.',
      ),
      sort('Git or GitHub?', { Git: ['Goes back to the version of yesterday', 'Works in a jeepney without signal'], GitHub: ['Shows your code to a company', 'Somebody writes a comment on line 12', 'Runs your tests on a foreign computer'] }, 'You can use Git for years without GitHub. The other way round does not work.'),
      note(
        'Get it',
        table(['On', 'You do'], ['Windows', 'Git for Windows, from git-scm.com'], ['macOS', '`xcode-select --install`'], ['Linux', '`sudo apt install git`'], ['Android', 'the app Termux, then `pkg install git`']),
        'There are programs with buttons, too: VS Code can do it, GitHub Desktop, and others. Here you learn the **command line**. The buttons only press these commands for you, and when something goes wrong, the internet answers in commands.',
        'In this app you do not need anything: the command line below really works, without internet.',
      ),
      note(
        'First: who are you?',
        'Your name will stand on every commit. So tell Git once, for this computer:',
        shell(`git config --global user.name "Ana Reyes"
git config --global user.email ana@mail.example
git config user.name`),
        careful('This is not a sign-in, and nobody checks it. It is only a label. If you want your commits to be counted on GitHub, take the same address there.'),
      ),
      note(
        'Then: a repository',
        'A **repository** is a folder that remembers. `git init` turns an ordinary folder into one.',
        shell(`mkdir shop
cd shop
git init
git status`, { start: ME }),
        'In it there is now a hidden folder `.git`. That is the whole memory. Whoever deletes it has an ordinary folder again, and no past.',
        key('git status is the command that you will type the most. It never changes anything, and it always says what to do next.'),
      ),
      cli('Now you. Introduce yourself, and make a repository called shop.', linux({
        goals: [['Git knows your name', 'git config --global user.name', '\\S'], ['Git knows an e-mail address', 'git config --global user.email', '\\S+@\\S+'], ['In the folder shop there is a repository', 'git -C shop status', 'No commits yet']],
        way: `git config --global user.name "Ana Reyes"
git config --global user.email ana@mail.example
mkdir shop
cd shop
git init`,
      }), 'You need the first two only once per computer. If you see “not a git repository” later, you are standing in the wrong folder.'),
      asks(`cd photos
git status`, 'fatal: not a git repository (or any of the parent directories): .git', ['On branch main\nnothing to commit', 'bash: git: command not found', 'No commits yet'], 'The most common message for beginners. It only means: here, and in all folders above, there is no `.git`. Go to the right folder.', { files: { '~/photos/': '' } }),
      match('What does it do?', { '`git init`': 'Makes a repository out of this folder', '`git status`': 'Says how things stand', '`git config`': 'Remembers settings, like your name', '`cd shop`': 'Goes into the folder' }, 'The last one has nothing to do with Git. But without it, everything else happens in the wrong place.'),
    ],
    ['One file, one name, and all versions behind it.', 'Git is the program, GitHub is a website for it.', 'git config: your name, once per computer.', 'git init: this folder remembers from now on.', 'git status: always, before and after everything.'],
    [pick('A friend deletes the hidden folder `.git`. What is gone?', ['All old versions, but not the files themselves', 'All files', 'Nothing, it makes itself again', 'Only the name'], 'The files lie next to it. Their past was in there.'), pick('Does Git need internet?', ['Only for fetching and sending', 'Always', 'Only for commits', 'For git status'], 'Everything else happens on your own disk. That is why it is so fast.')],
  ),

  lesson(
    'Add and commit',
    'save a version on purpose, with a message that still helps in a year',
    [
      note(
        'Three places',
        graph([['f', 'Your folder---prices.txt', 0, 0], ['s', 'Stage---what goes in next', 0, 1, 'gold'], ['r', 'Repository---all commits', 0, 2, 'blue']], [['f', 's', 'git add'], ['s', 'r', 'git commit']]),
        'Why the stop in the middle? Imagine a photo of the class. First you **place** the people: you, you, and you. Then you press the button. The stage is where you choose who is in the picture.',
        'So if you have repaired a bug **and** changed a color, you can make two commits out of it: first add the one, commit, then the other.',
      ),
      note(
        'Watch it',
        shell(`echo "Rice 48" > prices.txt
git status
git add prices.txt
git status
git commit -m "First prices"
git status`, { start: EMPTY }),
        'Red, green, gone. `Untracked` means: I see this file, but I have never been told to look after it.',
      ),
      cli('The file is there already. Save it as the first version.', linux({
        start: `${EMPTY}
echo "Rice 48" > prices.txt`,
        goals: [['There is a commit', 'git -C shop log --oneline', '^[0-9a-f]{7} \\S'], ['prices.txt is in it', 'git -C shop show --stat', 'prices\\.txt'], ['Everything is clean', 'git -C shop status', 'working tree clean']],
        way: `git add prices.txt
git commit -m "First prices"`,
      }), 'The message comes behind `-m`, in quotation marks. Without `-m`, an editor opens.'),
      order('You have changed two files, but only one of them is ready.', ['git status', 'git add prices.txt', 'git status again: is the right one green?', 'git commit -m "Correct the price of rice"'], 'Looking twice costs three seconds. Cleaning up later costs an evening.'),
      note(
        'Shortcuts, and their price',
        table(['Command', 'Adds'], ['`git add prices.txt`', 'this file'], ['`git add src`', 'everything in this folder'], ['`git add .`', 'everything from here on down, new files, too'], ['`git commit -am "…"`', 'all changes in files that Git **already knows**. No new ones!']),
        careful('`git add .` also takes the password file that you put there yesterday “only for a moment”. Look at git status before you press Enter. In the class after the next one, you learn how to lock such files out.'),
      ),
      asks(`echo "Soap 20" >> prices.txt
echo "call Ben" > note.txt
git commit -am "Add soap"
git status -s`, '?? note.txt', ['M  prices.txt\n?? note.txt', 'A  note.txt', 'nothing to commit'], '`-a` only takes files that Git already knows. The note is new, so it was left outside, and stands there as ??. The short form of status shows it in one line.', { start: ONE }, 'What does the last line answer?'),
      note(
        'What to write',
        table(['Rather not', 'Better'], ['“update”', '“Correct the price of rice”'], ['“asdf”', '“Stop the app from closing on empty input”'], ['“final final”', '“Add a total to the receipt”'], ['“fixed everything ma’am said”', 'three commits with three messages']),
        list('Finish the sentence: “If you take this commit, it will …” → **Add** eggs, **Repair** the sum, **Remove** the old logo', 'About 50 letters. If there is more to say, an empty line, and then the **why**', 'One thing per commit. If you need “and”, it is two'),
        said('**Round the change down, not up**\n\nWith 0.005 the drawer had one centavo too little every evening. Aling Nena noticed it, the tests did not.'),
        '**What** has changed is shown by Git itself. Only you know **why**.',
      ),
      sort('Good message, or not?', { Good: ['Show a hint if the cart is empty', 'Remove the old payment page'], 'Not good': ['changes', 'work in progress 2', 'please work'] }, 'In a year you will search for something, and all you have are these lines.'),
      cli('Two things have happened: the price of rice is wrong, and there is a new list for vegetables. Make two commits out of it.', linux({
        start: `${ONE}
echo "Rice 52" > prices.txt
echo "Kangkong 15" > vegetables.txt`,
        goals: [['There are three commits now', 'git -C shop log --oneline | wc -l', '^3$'], ['The last one contains only one file', 'git -C shop show --stat --format=', '1 file changed'], ['The one before, too', 'git -C shop show --stat --format= HEAD~1', '1 file changed'], ['Everything is clean', 'git -C shop status', 'working tree clean']],
        way: `git add prices.txt
git commit -m "Correct the price of rice"
git add vegetables.txt
git commit -m "Add a list of vegetables"`,
      }), 'If the vegetables turn out to be wrong tomorrow, you can take back exactly this commit, and the rice stays.'),
    ],
    ['Folder, stage, repository: add, then commit.', 'git status before and after.', '`-am` takes known files only. New ones need add.', 'A message says what the commit will do, and if needed, why.', 'One thing, one commit.'],
    [place, place, pick('What does `git commit -am "x"` forget?', ['New files', 'Changed files', 'Deleted files', 'Nothing'], 'New files must be added once. From then on, Git looks after them.')],
  ),

  lesson(
    'What has changed?',
    'read a diff, look at old commits, and find your way through the log',
    [
      note(
        'The log',
        shell(`git log
git log --oneline`, { start: THREE }),
        'The long number is the **name** of the commit. It is a hash of everything that is in it. The first seven letters are enough. `HEAD` is where you are, `main` is the branch.',
      ),
      note(
        'Names for commits',
        table(['Write', 'Means'], ['`HEAD`', 'where I am now'], ['`HEAD~1`', 'one before'], ['`HEAD~3`', 'three before'], ['`1a2b3c4`', 'exactly this one'], ['`main`', 'the last one of this branch']),
        shell(`git show HEAD~1`, { start: THREE }),
        '`git show` opens one commit: who, when, why, and what.',
      ),
      note(
        'Reading a diff',
        shell(`git diff`, { start: `${THREE}
sed -i 's/Soap 20/Soap 22/' prices.txt
echo "Milk 90" >> prices.txt` }),
        table(['Line', 'Says'], ['`--- a/  +++ b/`', 'old file, new file'], ['`@@ -1,3 +1,4 @@`', 'from line 1 on, 3 lines became 4'], ['`-` red', 'this line is gone'], ['`+` green', 'this line is new'], ['no sign', 'the neighbors, so that you know where you are']),
        'Git only knows lines. A changed line is an old one that goes, and a new one that comes.',
      ),
      pick('In a diff, there is one red line and one green line: `-Soap 20` and `+Soap 22`. What has happened?', ['The price of soap was changed', 'Soap was deleted, and something else was added', 'There are two soaps now', 'A conflict'], 'One line out, one line in. So you read “changed”.'),
      match('Which two are compared?', { '`git diff`': 'Folder and stage: what have I not added yet?', '`git diff --staged`': 'Stage and last commit: what goes in now?', '`git diff HEAD~2`': 'Two commits ago, and my folder', '`git diff main sale`': 'Two branches' }, 'The second one is the best habit of all: look at it before each commit. You find the forgotten console.log yourself.'),
      asks(`echo "Milk 90" >> prices.txt
git add .
git diff`, '', ['+Milk 90', 'nothing to commit', 'Changes to be committed'].map((x) => x), 'Nothing! Everything is on the stage, so between folder and stage there is no difference. Many people think that Git has swallowed their change. Take `git diff --staged`.', { start: ONE }, 'And what does git diff say now?'),
      note(
        'Searching the log',
        table(['Command', 'Shows'], ['`git log -3`', 'the last three'], ['`git log --stat`', 'which files, how many lines'], ['`git log -p`', 'with the whole diff'], ['`git log prices.txt`', 'only commits that touch this file'], ['`git log --author=Ben`', 'only by Ben'], ['`git log --grep=soap`', 'with this word in the message'], ['`git log -S"Egg"`', 'where this text came or went']),
        'In the real terminal, long logs open page by page: space goes on, and **q** gets you out. Everybody has been trapped in there once.',
      ),
      cli('Somebody has changed the price of soap. When was it, and what was it before? Look around, then write the old line into the file answer.txt.', linux({
        start: `${THREE}
sed -i 's/Soap 20/Soap 26/' prices.txt
git commit -am "Update"
echo "Milk 90" >> prices.txt
git commit -am "Add milk"
echo "Tofu 15" >> prices.txt
git commit -am "Add tofu"`,
        goals: [['In answer.txt stands the old price of soap', 'cat shop/answer.txt', '20'], ['And not the new one', 'grep -c 26 shop/answer.txt', '^0$']],
        way: `git log --oneline
git log -p prices.txt
echo "Soap 20" > answer.txt`,
      }), 'And now you see why “Update” is a bad message. You had to open the commits, one by one.'),
      note(
        'An old file, without going back',
        shell(`git show HEAD~2:prices.txt
git diff --stat HEAD~2`, { start: THREE }),
        'Commit, colon, file. So you can look at the version from last week, and even save it under another name: `git show HEAD~2:prices.txt > old.txt`',
      ),
    ],
    ['git log --oneline for the overview, git show for one commit.', 'HEAD is here, HEAD~1 is one before.', 'Minus is gone, plus is new, a change is both.', '`git diff --staged` before every commit.', '`log -S` finds when a text came or went.'],
    [pick('What does `HEAD~2` mean?', ['Two commits before where I am', 'The second commit ever', 'Two branches', 'Twice the last commit'], 'Counted backwards from here.'), pick('You have added everything, and `git diff` shows nothing. Where is your change?', ['On the stage. `git diff --staged` shows it', 'Lost', 'On GitHub', 'In the last commit'], 'Between folder and stage there is no difference any more.')],
  ),

  lesson(
    'What does not belong in',
    'keep secrets, garbage and giant files out of the repository',
    [
      note(
        'Not everything is worth remembering',
        table(['Leave it out', 'Because'], ['`node_modules/`, `vendor/`', '40,000 files that anybody can download again'], ['`build/`, `*.class`, `*.apk`', 'made out of your code, at any time'], ['`.env`, keys, passwords', 'they would be public, forever'], ['`.idea/`, `Thumbs.db`', 'garbage of your own computer'], ['films, big pictures, databases', 'every version stays, and the clone takes an hour']),
        'The rule: what a **person** has written goes in. What a machine can make again stays out.',
      ),
      note(
        'The file .gitignore',
        shell(`printf 'build/\\n*.log\\n.env\\n' > .gitignore
git status -s
git check-ignore .env error.log`, { start: `${ONE}
mkdir build
touch build/app.apk error.log .env` }),
        table(['Line', 'Means'], ['`.env`', 'files with this name, everywhere'], ['`*.log`', 'everything that ends like this'], ['`build/`', 'a whole folder'], ['`/todo.txt`', 'only the one here, not in subfolders'], ['`!keep.log`', 'but **not** this one'], ['`# text`', 'a remark']),
        'The file itself goes into the repository, so that it is true for everybody. On github.com/github/gitignore there are ready ones for every language.',
      ),
      cli('This is a mess. Build a .gitignore, so that only the code goes in.', linux({
        start: `${ME}
mkdir app
cd app
git init
mkdir node_modules
touch node_modules/a.js node_modules/b.js
echo "console.log('hi')" > app.js
echo "KEY=secret" > .env
echo "started" > server.log`,
        goals: [['app.js is in the repository', 'git -C app ls-files', '^app\\.js$'], ['.gitignore, too', 'git -C app ls-files', '^\\.gitignore$'], ['Nothing else has got in', 'git -C app ls-files | wc -l', '^2$'], ['And git status is quiet', 'git -C app status', 'working tree clean']],
        way: `printf 'node_modules/\\n.env\\n*.log\\n' > .gitignore
git status
git add .
git commit -m "Start the app"`,
      }), 'First the .gitignore, then the first `git add .` In this order, always. You can also write the file with `nano .gitignore`.'),
      note(
        'Too late',
        'A `.gitignore` only works for files that Git does **not know yet**. If the file is in already, take it out, but keep it in your folder:',
        shell(`git ls-files
echo ".env" > .gitignore
git status -s
git rm --cached .env
git status -s`, { start: `${ONE}
echo "KEY=1" > .env
git add .env
git commit -m "Oops"` }),
        '`--cached` means: only out of the repository. Without it, the file itself would be gone.',
        careful('It is out of the **next** commit. In the old ones it is still there, and on GitHub everybody can open them. A password that was pushed once is burned: make a **new one**. Robots find such keys within seconds.'),
      ),
      order('Your key for the payment service has been on GitHub for five minutes. What now?', ['Block the key at the service, and make a new one', 'Look into its log: has somebody used it?', 'Take the file out, and put it into .gitignore', 'Tell the team', 'If necessary, clean the old commits with git filter-repo'], 'Everybody begins with the last one. But the key has been read already. First make it worthless.'),
      match('Which line does it?', { 'All folders called dist': '`dist/`', 'Every file that ends with .tmp': '`*.tmp`', 'Only the file notes.txt on top': '`/notes.txt`', 'All logs except keep.log': '`*.log` and `!keep.log`' }, 'If you do not know why a file is ignored: `git check-ignore -v file` says which line it was.'),
      pick('Somebody puts `config.json` into .gitignore, but Git still shows every change in it. Why?', ['The file was in the repository before', 'The line needs a star', 'JSON cannot be ignored', 'He has to restart the PC'], 'git rm --cached config.json, commit, done.'),
      sort('In or out?', { 'Into the repository': ['package-lock.json', 'README.md', '.env.example, without values', 'The tests'], 'Out': ['node_modules', 'The film for the presentation', 'my-password.txt'] }, 'The lock file goes in: it says exactly which versions the team uses. And the example file tells the others which settings they need.'),
    ],
    ['In: what people write. Out: what machines make, and secrets.', '.gitignore first, then the first add.', 'It only works for files that Git does not know yet: `git rm --cached`.', 'A secret that was pushed is burned. Make a new one.', 'Lock files belong in.'],
    [pick('What belongs into `.gitignore`?', ['node_modules', 'README.md', 'The tests', 'package.json'], 'One command brings it back.'), pick('What does `git rm --cached .env` do?', ['Takes it out of the repository, but it stays in the folder', 'Deletes it everywhere', 'Hides it from the editor', 'Makes a copy'], 'And do not forget the .gitignore, otherwise the next `git add .` brings it back.')],
  ),

  lesson(
    'Undoing',
    'take back everything: a typo, a file on the stage, a commit, and even the taking back',
    [
      note(
        'Take a breath',
        'Nearly nothing is ever lost in Git, as long as it was in a commit **once**. So the first rule is: commit often. The second one: first look where the change is, then choose the command.',
        table(['Where is it?', 'Take it back with'], ['only in the folder', '`git restore file`'], ['on the stage', '`git restore --staged file`'], ['in the last commit, only mine', '`git commit --amend`'], ['in an old commit, others have it', '`git revert 1a2b3c4`'], ['in the last ones, only mine', '`git reset HEAD~2`']),
      ),
      note(
        'Folder and stage',
        shell(`git status -s
git restore --staged prices.txt
git status -s
git restore prices.txt
git status -s
cat prices.txt`, { start: `${TWO}
echo "Soap 2000000" >> prices.txt
git add .` }),
        careful('`git restore file` throws away what you typed since the last commit. It was never in the repository, so nobody can bring it back. It is one of the two commands that really destroy something.'),
      ),
      cli('The cat has walked over the keyboard. Bring prices.txt back to how it was, but keep the change in notes.txt.', linux({
        start: `${TWO}
echo "call Ben" > notes.txt
git add .
git commit -m "Notes"
echo "ghjjjjjjk" > prices.txt
echo "buy bread" >> notes.txt
git add .`,
        goals: [['prices.txt is as it was', 'cat shop/prices.txt', '^Rice 48\\nSoap 20$'], ['The new note is still there', 'cat shop/notes.txt', 'buy bread'], ['Nothing of prices.txt is changed any more', 'git -C shop status -s | grep -c prices', '^0$']],
        way: `git status
git restore --staged prices.txt
git restore prices.txt`,
      }), 'First from the stage, then in the folder. Or both at once: `git restore --staged --worktree prices.txt`.'),
      note(
        'The last commit',
        'A typo in the message, or a file forgotten? `--amend` puts what is on the stage into the last commit, and gives it a new message if you want.',
        shell(`git log --oneline
git add soap.txt
git commit --amend -m "Add soap"
git log --oneline
git show --stat --format=%s`, { start: `${ONE}
echo "Soap 20" >> prices.txt
git commit -am "Ad saop"
echo "lavender" > soap.txt` }),
        'Look at the number: it is a **different** commit now. The old one was replaced. So only do this as long as nobody else has it.',
      ),
      note(
        'revert or reset?',
        table(['', '`git revert`', '`git reset`'], ['does', 'a **new** commit with the opposite', 'moves the branch **back**'], ['the past', 'stays as it was', 'is rewritten'], ['others already have it?', 'no problem', 'chaos'], ['use it', 'on main, on GitHub', 'only for your own, not yet pushed']),
        shell(`git revert --no-edit HEAD
git log --oneline
cat prices.txt`, { start: THREE }),
        'It is like in bookkeeping: nobody erases a wrong booking. You write a second one that cancels it.',
      ),
      note(
        'Three strengths of reset',
        table(['', 'Branch', 'Stage', 'Folder'], ['`--soft`', 'back', 'stays', 'stays'], ['nothing said', 'back', 'back', 'stays'], ['`--hard`', 'back', 'back', '**back!**']),
        '`git reset --soft HEAD~3` and then one commit: that turns three small ones into one. `--hard` is the second command that really destroys something: everything that was not in a commit.',
      ),
      sort('Is it dangerous?', { 'Can lose your work': ['git restore prices.txt', 'git reset --hard'], 'Harmless': ['git restore --staged prices.txt', 'git revert HEAD', 'git reset --soft HEAD~1', 'git status'] }, 'Dangerous is only what touches your **folder**, because there may be something that is in no commit.'),
      match('What happens to it?', { 'Folder, with `git reset --soft`': 'Nothing', 'Stage, with plain `git reset`': 'It is emptied, the folder stays', 'Folder, with `git reset --hard`': 'It becomes like the commit', 'Old commit, with `git revert`': 'It stays, a new one cancels it' }, 'If you are not sure: make a branch first, `git branch before`. Then you can always come back.'),
      note(
        'The safety net',
        'You have typed `git reset --hard HEAD~2`, and it was the wrong window. Two commits gone? No. Git writes down every step that HEAD has made:',
        shell(`git reset --hard HEAD~2
git reflog
git reset --hard HEAD@{1}
git log --oneline`, { start: THREE }),
        'The **reflog** keeps this for about 90 days, only on your PC. Remember this word. One day, you will need it at midnight.',
      ),
      cli('Somebody was here, and typed `git reset --hard`. The commit with the eggs is missing! Bring it back.', linux({
        start: `${THREE}
git reset --hard HEAD~1`,
        goals: [['The commit with the eggs is there again', 'git -C shop log --oneline', 'Add eggs'], ['And the eggs are in the file', 'cat shop/prices.txt', '^Egg 8$']],
        way: `git log --oneline
git reflog
git reset --hard HEAD@{1}`,
      }), 'git reflog, find the line before the accident, reset to it. Now you can calm down others, too.'),
    ],
    ['First: where is the change? Folder, stage, or commit?', 'restore for files, `--amend` for the last one, revert for public ones, reset for private ones.', 'Only `restore` and `reset --hard` can destroy something.', 'What was in a commit once can be saved: git reflog.', 'So: commit often.'],
    [undo, undo, undo],
  ),

  lesson(
    'Branches',
    'try something out without disturbing what works',
    [
      note(
        'A second path',
        'Aling Nena wants a sale next week. You begin with it, half of the prices are changed, and then she calls: “The price of rice is wrong, quick!” And now?',
        'So make a **branch**. On `main` stands what works. On `sale` you try things out. And with one command, you go from one to the other.',
        commits(`${TWO}
git switch -c sale
sed -i 's/20/15/' prices.txt
git commit -am "Soap for 15"
echo "Rice 45" >> prices.txt
git commit -am "Rice for 45"
git switch main
echo "Egg 8" >> prices.txt
git commit -am "Add eggs"`, 'Yellow is where you are. Read from the bottom to the top'),
      ),
      note(
        'It is only a name',
        'A branch is **no copy** of your files. It is a small piece of paper with the name of **one** commit on it. When you commit, the paper moves along. That is why making one takes no time, and no space.',
        table(['Word', 'Is'], ['`main`', 'a branch like every other, only the first one'], ['`HEAD`', 'the branch you are on right now']),
        shell(`git branch
git switch -c sale
git branch
echo "Soap 15" > sale.txt
git add .
git commit -m "Start the sale"
git switch main
ls`, { start: TWO }),
        'Look at the last line: sale.txt is **gone**. It is not deleted, it lives on the other branch. Git has rebuilt your folder.',
      ),
      cli('Make a branch called sale, change the price of soap to 15 on it, and commit. Then go back to main.', linux({
        start: TWO,
        graph: true,
        goals: [['There is a branch sale', 'git -C shop branch --list sale', 'sale'], ['On it, soap costs 15', 'git -C shop show sale:prices.txt', 'Soap 15'], ['On main, soap still costs 20', 'git -C shop show main:prices.txt', 'Soap 20'], ['You are on main again', 'git -C shop branch --show-current', '^main$']],
        way: `git switch -c sale
sed -i 's/20/15/' prices.txt
git commit -am "Soap for 15"
git switch main`,
      }), '`-c` is for “create”. In older texts you find `git checkout -b sale`, it does the same.'),
      asks(`git switch -c test
git branch`, '  main\n* test', ['* main\n  test', '* test', '  main\n  test'], 'The star shows where you are. `-c` makes the branch and goes there at once.', { start: ONE }, 'What does git branch answer?'),
      note(
        'And back together',
        'The sale is ready. You stand on `main`, and fetch what is on `sale`:',
        shell(`git merge sale
git branch -d sale
git log --oneline`, { graph: true, start: `${TWO}
git switch -c sale
sed -i 's/20/15/' prices.txt
git commit -am "Soap for 15"
git switch main` }),
        '**Fast-forward**: on main nothing had happened in the meantime. So Git only had to move the piece of paper to the front. Then the branch can go. Its commits stay.',
      ),
      cli('The branch eggs is finished. Bring it into main, and delete the branch.', linux({
        start: `${TWO}
git switch -c eggs
echo "Egg 8" >> prices.txt
git commit -am "Add eggs"
git switch -`,
        graph: true,
        goals: [['On main there are eggs', 'git -C shop show main:prices.txt', 'Egg 8'], ['The branch eggs is gone', 'git -C shop branch | grep -c eggs', '^0$']],
        way: `git merge eggs
git branch -d eggs`,
      }), 'First go to where it should go **into**, then merge. Then clean up.'),
      note(
        'If Git will not let you go',
        shell(`git switch sale`, { oops: true, start: `${TWO}
git switch -c sale
sed -i 's/20/15/' prices.txt
git commit -am "Soap for 15"
git switch main
echo "Soap 21" > prices.txt` }),
        'You have changed something that is different over there. Git would have to overwrite it, and refuses. That is friendly. You have two choices:',
        list('**commit** it, then go', '**`git stash`**: puts the change into a drawer. Go, do something, come back, and `git stash pop`'),
      ),
      cli('You are in the middle of something, and must quickly go to main. Put your change away, repair the price of rice on main (52), commit it, go back to sale, and take your change out again.', linux({
        start: `${TWO}
git switch -c sale
echo "Soap 15" > sale.txt
git add .
git commit -m "Start the sale"
echo "Egg 6" >> sale.txt`,
        graph: true,
        goals: [['On main, rice costs 52', 'git -C shop show main:prices.txt', 'Rice 52'], ['You are on sale', 'git -C shop branch --show-current', '^sale$'], ['Your change is there again', 'cat shop/sale.txt', 'Egg 6'], ['The drawer is empty', 'git -C shop stash list | wc -l', '^0$']],
        way: `git stash
git switch main
sed -i 's/48/52/' prices.txt
git commit -am "Correct the price of rice"
git switch sale
git stash pop`,
      }), 'It happens every week. The drawer is for ten minutes, not for ten days: after that, nobody knows what lies in there.'),
      match('What does it do?', { '`git switch -c x`': 'Makes a branch, and goes there', '`git switch x`': 'Goes there', '`git switch -`': 'Back to the one before', '`git branch -d x`': 'Deletes it, if it has been merged', '`git branch -D x`': 'Deletes it anyway' }, 'The big D is for things that you tried out, and do not want.'),
    ],
    ['A branch is a name that points to a commit. It costs nothing.', 'HEAD is where you are.', 'git switch -c makes one, git switch goes there.', 'Stand where it should go in, then git merge.', 'git stash: a drawer for ten minutes.'],
    [word, word, pick('You are on `main`. Which command brings the work of `sale` in?', ['git merge sale', 'git merge main', 'git switch sale', 'git push sale'], 'You stand at the destination, and call the other one.')],
  ),

  lab(
    'Aling Nena’s first week with Git',
    'Six tasks at the command line. If you are stuck, press “I am stuck”: it shows one way, line by line.',
    note('Before you begin', 'Everything here really runs. Nothing can break: “Start over” brings back the beginning.', term('Look around first. There is a repository in the folder shop.', linux({ start: THREE, graph: true, goals: [], way: '' }))),
    cli('Monday. Begin the repository for the accounts: folder accounts, a file june.txt with any text, and one commit.', linux({
      start: ME,
      goals: [['There is one commit in accounts', 'git -C accounts log --oneline | wc -l', '^1$'], ['june.txt is in it', 'git -C accounts ls-files', '^june\\.txt$']],
      way: `mkdir accounts
cd accounts
git init
echo "Rent 5000" > june.txt
git add .
git commit -m "Begin with June"`,
    }), 'Six lines. After the tenth time, your fingers know them.'),
    cli('Tuesday. The file prices.txt got a new line, but there is also a file with the password of the Wi-Fi. Commit the prices, and make sure that the password never gets in.', linux({
      start: `${TWO}
echo "Egg 8" >> prices.txt
echo "sampaguita99" > wifi.txt`,
      goals: [['The eggs are in the last version', 'git -C shop show HEAD:prices.txt', 'Egg 8'], ['wifi.txt is ignored', 'cd shop; git check-ignore wifi.txt', 'wifi\\.txt'], ['Everything is clean', 'git -C shop status', 'working tree clean'], ['The password has never been in there', 'git -C shop log --all --oneline -- wifi.txt | wc -l', '^0$']],
      way: `echo "wifi.txt" > .gitignore
git add .
git commit -m "Add eggs, ignore the password"`,
    }), 'With `git status` before the commit you see whether it works: wifi.txt must not appear.'),
    cli('Wednesday. The last message says “asdf”. Give it a better one.', linux({
      start: `${TWO}
echo "Milk 90" >> prices.txt
git commit -am "asdf"`,
      goals: [['Nobody can see asdf any more', 'git -C shop log --oneline | grep -c asdf', '^0$'], ['There are still three commits', 'git -C shop log --oneline | wc -l', '^3$'], ['The milk is still there', 'git -C shop show HEAD:prices.txt', 'Milk 90']],
      way: 'git commit --amend -m "Add milk"',
    }), 'Without `-m`, the editor opens with the old message. Both are fine.'),
    cli('Thursday. The commit “Double all prices” was a mistake, but it is not the last one, and others have it already. Cancel it.', linux({
      start: `${ONE}
echo "closed on Sundays" > sign.txt
git add .
git commit -m "Write a sign"
sed -i 's/48/96/' prices.txt
git commit -am "Double all prices"
echo "open from 6 to 9" >> sign.txt
git commit -am "Write down the hours"`,
      graph: true,
      goals: [['Rice costs 48 again', 'cat shop/prices.txt', 'Rice 48'], ['The hours are still on the sign', 'cat shop/sign.txt', '6 to 9'], ['The old commits are all still there', 'git -C shop log --oneline', 'Double all prices$'], ['There is a new one that cancels it', 'git -C shop log -1 --format=%s', 'Revert']],
      way: `git log --oneline
git revert --no-edit HEAD~1`,
    }), 'git revert takes any commit, also an old one. You need its name: HEAD~1, or the seven letters from the log.'),
    cli('Friday. Try out a new idea on a branch called stickers: a file stickers.txt, one commit. It is good, so bring it into main.', linux({
      start: THREE,
      graph: true,
      goals: [['stickers.txt is on main', 'git -C shop ls-tree --name-only main', 'stickers\\.txt'], ['You are on main', 'git -C shop branch --show-current', '^main$'], ['It was made on a branch', 'git -C shop reflog', 'moving from main to stickers']],
      way: `git switch -c stickers
echo "Shiba 10" > stickers.txt
git add .
git commit -m "Sell stickers"
git switch main
git merge stickers`,
    }), 'Branch, commit, switch, merge. This is the heartbeat of every team.'),
    cli('Saturday. Somebody has deleted prices.txt, and committed it: “Clean up”. Bring back only this file, as it was before.', linux({
      start: `${THREE}
echo "closed on Sundays" > sign.txt
git rm prices.txt
git add .
git commit -m "Clean up"`,
      goals: [['prices.txt is there again', 'cat shop/prices.txt', 'Rice 48\\nSoap 20\\nEgg 8'], ['It is in the last version', 'git -C shop ls-tree --name-only HEAD', 'prices\\.txt'], ['The sign has survived', 'cat shop/sign.txt', 'Sundays']],
      way: `git log --oneline
git restore --source HEAD~1 prices.txt
git add prices.txt
git commit -m "Bring back the prices"`,
    }), 'One file out of one old version: `git restore --source`. A revert would also have taken away the sign.'),
  ),
];
