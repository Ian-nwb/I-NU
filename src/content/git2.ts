/** Git and GitHub, second half: with others, with conflicts, with a clean history, and a look under the hood. */
import { ME } from './git1.ts';
import { asks, careful, cli, commits, graph, key, lab, lesson, linux, list, match, note, one, order, pick, project, raw, said, shell, sort, steps, table, value, type Maker } from './types.ts';

const BASE = `${ME}
mkdir shop
cd shop
git init
printf 'Rice 48\\nSoap 20\\nEgg 8\\n' > prices.txt
git add .
git commit -m "First prices"`;
/** Both have changed the soap. */
const CLASH = `${BASE}
git switch -c sale
sed -i 's/Soap 20/Soap 15/' prices.txt
git commit -am "Soap for the sale"
git switch main
sed -i 's/Soap 20/Soap 22/' prices.txt
git commit -am "Soap got dearer"`;
/** A repository on GitHub, and Ben, who has a copy of it. */
const HUB = `${BASE}
gh repo create shop
git remote add origin https://github.com/ana/shop.git
git push -u origin main
@ben git config --global user.name "Ben Santos"
@ben git config --global user.email ben@mail.example
@ben git clone https://github.com/ana/shop.git
@ben cd shop`;
const users = { ben: [] };

const what: Maker = (r) => {
  const [text, right, why] = one(r, [
    ['Get the whole repository for the first time', '`git clone`', 'With all commits and all branches.'],
    ['Look what is new on GitHub, without touching my files', '`git fetch`', 'It only updates origin/main. Always harmless.'],
    ['Get what is new, and bring it into my branch', '`git pull`', 'It is fetch and merge in one.'],
    ['Send my commits to GitHub', '`git push`', 'Only commits. What is not committed stays at home.'],
  ] as const);
  return pick(`${text}. Which command?`, [right, ...['`git clone`', '`git fetch`', '`git pull`', '`git push`'].filter((x) => x !== right)], why);
};
const version: Maker = (r) => {
  const [a, b, c] = [1 + Math.floor(r() * 4), Math.floor(r() * 9), Math.floor(r() * 9)];
  const [text, right] = one(r, [
    ['You repair a bug, and nothing else', `${a}.${b}.${c + 1}`],
    ['You add a new function, and everything old still works', `${a}.${b + 1}.0`],
    ['You remove a function that others are using', `${a + 1}.0.0`],
  ] as const);
  return value(`Your library is at version ${a}.${b}.${c}. ${text}. What is the next version?`, right, 'Big.New.Repaired. If a number in front goes up, the ones behind it begin at 0 again.');
};
const rule: Maker = (r) => {
  const [text, ok, why] = one(r, [
    ['Your own branch, not pushed yet, five small commits', true, 'Nobody has them. Tidy up as you like.'],
    ['main, and the whole team works with it', false, 'Everybody would have two histories. Take merge or revert.'],
    ['A branch that Ben has already fetched and built upon', false, 'Ben would have your old commits and your new ones, both.'],
    ['Three commits with “wip” before you open the pull request', true, 'That is what it is for.'],
  ] as const);
  return pick(`${text}. May you rebase it?`, ok ? ['Yes', 'No'] : ['No', 'Yes'], `${why} The rule: never rewrite what others already have.`);
};

export const GIT2 = [
  lesson(
    'Merging, and conflicts',
    'bring two histories together, and solve a conflict calmly',
    [
      note(
        'Both have gone on',
        'On `sale` something has happened, and on `main`, too. Then the piece of paper cannot simply be moved. Git makes a commit with **two** parents: a **merge commit**.',
        commits(`${BASE}
git switch -c sale
echo "All soap 5 off" > sign.txt
git add .
git commit -m "Write a sign"
git switch main
sed -i 's/Egg 8/Egg 9/' prices.txt
git commit -am "Eggs got dearer"
git merge sale -m "Merge branch 'sale'"`, 'The newest commit has two parents'),
        'Git looks for the last commit that both have in common, and asks for every file: who has changed it since then? Only one of them? Then his version counts. Both, but in different places? Then both changes go in.',
      ),
      pick('Ana changes line 3 of a file, Ben changes line 80. What does Git do when merging?', ['It takes both changes, without asking', 'A conflict', 'It takes the newer one', 'It takes Ana’s, she is on main'], 'Only if both have changed the **same** place, or places next to each other, Git asks a human.'),
      note(
        'A conflict',
        'Ana: soap costs 22 now. Ben: soap costs 15 in the sale. Who is right? Git cannot know that.',
        shell(`git merge sale
git status
cat prices.txt`, { start: CLASH, oops: true }),
        table(['Mark', 'Means'], ['`<<<<<<< HEAD`', 'from here on: how it is on **my** branch'], ['`=======`', 'the middle'], ['`>>>>>>> sale`', 'up to here: how it is on the **other** one']),
        'Nothing is broken. Git has stopped, and waits for you.',
      ),
      order('A conflict. What do you do?', ['git status: which files?', 'Open the file, and talk to the other one: what do we really want?', 'Write it the way it should be, and delete all three marks', 'Run the program: does it still work?', 'git add, then git commit'], 'The second step is the one that everybody skips. Both sides had a reason.'),
      cli('Now you. Merge sale, and solve the conflict: soap costs 18 pesos, you have agreed on that.', linux({
        start: CLASH,
        graph: true,
        goals: [['Soap costs 18', 'git -C shop show HEAD:prices.txt', '^Soap 18$'], ['No marks are left', 'git -C shop show HEAD:prices.txt | grep -c "[<=>]\\{7\\}"', '^0$'], ['The rest is still there', 'git -C shop show HEAD:prices.txt', 'Rice 48\\nSoap 18\\nEgg 8'], ['The merge is finished', 'git -C shop log -1 --format=%P', '\\w+ \\w+']],
        way: `git merge sale
printf 'Rice 48\\nSoap 18\\nEgg 8\\n' > prices.txt
git add prices.txt
git commit -m "Merge the sale, soap for 18"`,
      }), 'Easier with an editor: type `nano prices.txt`, clean up, and press Save.'),
      note(
        'Ways out',
        table(['You want', 'Command'], ['to stop, everything as before', '`git merge --abort`'], ['my version of the whole file', '`git checkout --ours prices.txt`'], ['the other version', '`git checkout --theirs prices.txt`'], ['to see both changes', '`git diff`']),
        'With `--abort`, you are back in the state before the merge, as if nothing had happened. So you may try it out without fear.',
      ),
      cli('Too much at once: stop the merge, and check that everything is as before.', linux({
        start: `${CLASH}
git merge sale`,
        goals: [['No merge is going on any more', 'git -C shop status', 'working tree clean'], ['The price on main is as before', 'cat shop/prices.txt', '^Soap 22$']],
        way: 'git merge --abort',
      }), 'Tomorrow, with fresh eyes, the same conflict is only half as big.'),
      sort('Does this lead to a conflict?', { 'Conflict': ['Both have changed the same line', 'One has changed the file, the other one has deleted it'], 'No conflict': ['Each has changed another file', 'One has changed line 5, the other one line 90', 'Both have made exactly the same change'] }, 'Conflicts are not a sign of bad work, but of two people working on the same thing.'),
      note(
        'How to have fewer of them',
        list('**Small** branches: one or two days, not three weeks', 'Bring `main` into your branch every morning. Then the conflicts are small', 'Talk: “I am rebuilding the payment page today”', 'Let a tool format the code. Otherwise you fight about spaces', 'No giant files that everybody must touch'),
        key('A conflict after one day takes five minutes. After a month, it takes the weekend.'),
      ),
    ],
    ['A merge commit has two parents.', 'Conflict: both have changed the same place. Git asks a human.', 'Clean up the marks, test, git add, git commit.', 'git merge --abort: as if nothing had happened.', 'Small branches, merged often.'],
    [pick('In a conflict, what stands between `<<<<<<< HEAD` and `=======`?', ['The version of my branch', 'The version of the other branch', 'The old version', 'An error message'], 'HEAD is where I am.'), pick('How many parents does a merge commit have?', ['Two', 'One', 'None', 'Seven'], 'One for each branch that came together.')],
  ),

  lesson(
    'GitHub: the other end',
    'connect a repository with GitHub, send commits, and fetch what others have sent',
    [
      note(
        'A second home',
        'So far everything lies on one disk. If it breaks, everything is gone. And Ben cannot work with it. So you make a second repository, on a server, and connect both. By tradition the connection is called **origin**.',
        graph([['a', 'Ana’s PC', 0, 1, 'blue'], ['h', 'GitHub---origin', 0.5, 0, 'gold'], ['b', 'Ben’s PC', 1, 1, 'blue']], [['a', 'h', '', 'both'], ['b', 'h', '', 'both']]),
        'Nobody has “the” original. All three have everything, with the whole past. If GitHub burns down, any of them can bring it back.',
      ),
      note(
        'Connect and send',
        'On github.com you press on “New repository”. Then, on your PC:',
        shell(`git remote add origin https://github.com/ana/shop.git
git push -u origin main
git status`, { start: `${BASE}
gh repo create shop` }),
        table(['Piece', 'Means'], ['`remote add origin …`', 'this address is called origin'], ['`push`', 'send commits'], ['`-u origin main`', 'only the first time: remember that my main belongs to that main']),
        'From then on, `git push` is enough.',
      ),
      cli('Your turn. The repository on GitHub exists already: `https://github.com/ana/shop.git`. Connect it, and send main.', linux({
        start: `${BASE}
gh repo create shop`,
        goals: [['origin has the right address', 'git -C shop remote -v', 'origin\\s+https://github\\.com/ana/shop'], ['The commit has arrived', 'git -C shop branch -a', 'remotes/origin/main'], ['From now on, git push is enough', 'git -C shop status', 'up to date with .origin/main']],
        way: `git remote add origin https://github.com/ana/shop.git
git push -u origin main`,
      }), 'If the address was wrong: `git remote set-url origin …`.'),
      note(
        'Who are you, really?',
        'For your name in the commits, nobody asks for a proof. For **sending**, GitHub does. Your normal password does not work here, since 2021. There are three ways:',
        table(['Way', 'How'], ['Sign in with the browser', 'Git for Windows and VS Code open a window by themselves'], ['**SSH key**', '`ssh-keygen -t ed25519`, then paste the file with `.pub` on GitHub'], ['Token', 'a long password for one purpose, with an end date']),
        shell(`ssh-keygen -t ed25519 -C ana@mail.example
cat ~/.ssh/id_ed25519.pub`),
        careful('Two files: the one with `.pub` you may show to everybody. The other one never leaves your PC, not even in a chat with a helper.'),
      ),
      note(
        'What others have sent',
        shell(`git fetch
git status
git log --oneline --all
git pull
git log --oneline`, { graph: true, users, start: `${HUB}
@ben echo "Milk 90" >> prices.txt
@ben git commit -am "Add milk"
@ben git push` }),
        table(['Command', 'Does'], ['`git fetch`', 'gets the news, but touches nothing. `origin/main` moves'], ['`git pull`', 'fetch, and then merge into my branch']),
        '`origin/main` is your **memory** of how it looked there the last time. It is only as fresh as your last fetch.',
      ),
      cli('Ben has sent something. Get it, and add the price of tofu (15) behind it. Then send your commit.', linux({
        users,
        graph: true,
        start: `${HUB}
@ben echo "Milk 90" >> prices.txt
@ben git commit -am "Add milk"
@ben git push`,
        goals: [['Milk and tofu are in the file', 'git -C shop show main:prices.txt', 'Milk 90\\nTofu 15'], ['GitHub has it, too', 'git -C shop show origin/main:prices.txt', 'Tofu 15']],
        way: `git pull
echo "Tofu 15" >> prices.txt
git commit -am "Add tofu"
git push`,
      }), 'pull, work, commit, push. Every day, in this order.'),
      asks('git clone https://github.com/ana/shop.git laptop-copy\ncd laptop-copy\ngit log --oneline | wc -l', '1', ['0', '3', 'fatal: not a git repository'], 'A clone has everything: all commits, all branches, and origin is already set. You only do it **once** per computer.', { users, start: `${HUB}
cd ~` }, 'And the last line?'),
      match('What do you need?', { 'I have a new laptop, and nothing on it': '`git clone`', 'Good morning, what did the others do?': '`git pull`', 'I only want to look': '`git fetch`, then `git log origin/main`', 'Finished for today': '`git push`' }, 'Clone once, pull in the morning, push in the evening.'),
      pick('You have made three commits, and the laptop is stolen before you pushed. What is gone?', ['The three commits. Everything before is on GitHub', 'Everything', 'Nothing, GitHub gets it by itself', 'Only the messages'], 'So push every evening, also unfinished things, on a branch of your own.'),
    ],
    ['origin is the name for the address of the server.', 'git push -u origin main once, then git push.', 'fetch looks, pull brings it in.', 'Sign in by browser, SSH key, or token. Only show the .pub.', 'Pull in the morning, push in the evening.'],
    [what, what, pick('What is `origin/main`?', ['My memory of how main looked on the server', 'A copy on the server', 'A branch of Ben', 'The first commit'], 'It only moves when you fetch, pull or push.')],
  ),

  lesson(
    'Together: pull requests',
    'work in a team: branch, pull request, review, merge',
    [
      note(
        'Rejected!',
        'Ana and Ben both work on main. Ben was faster.',
        shell(`git push`, { users, oops: true, graph: true, start: `${HUB}
@ben echo "Milk 90" > milk.txt
@ben git add .
@ben git commit -m "Add milk"
@ben git push
echo "Tofu 15" > tofu.txt
git add .
git commit -m "Add tofu"` }),
        'GitHub refuses, because otherwise Ben’s commit would be gone. So first get his, then send yours.',
        careful('In the internet you will read: “Just use `git push --force`!” That would throw away Ben’s work. On a branch that others use: never.'),
      ),
      cli('Solve it: get Ben’s work, put yours on top, and send it.', linux({
        users,
        graph: true,
        start: `${HUB}
@ben echo "Milk 90" > milk.txt
@ben git add .
@ben git commit -m "Add milk"
@ben git push
echo "Tofu 15" > tofu.txt
git add .
git commit -m "Add tofu"`,
        goals: [['Ben’s milk is on GitHub', 'git -C shop show origin/main:milk.txt', 'Milk'], ['Your tofu, too', 'git -C shop show origin/main:tofu.txt', 'Tofu'], ['Both have the same state', 'git -C shop status', 'up to date with']],
        way: `git pull --rebase
git push`,
      }), 'With `--rebase`, your commit is placed behind Ben’s, in one straight line. `git pull --no-rebase` makes a merge commit instead. Both are right. Set once what you like: `git config --global pull.rebase true`.'),
      note(
        'So that it does not happen: a branch for everything',
        'In nearly every team, nobody may push to `main` directly. It goes like this:',
        steps('Take the newest `main`, and make a branch: `git switch -c add-tofu`', 'Commit, commit, commit', '`git push -u origin add-tofu`', 'On GitHub: **Open a pull request**. “Please take my branch into main”', 'Robots run the tests, a colleague reads it, and asks questions', 'You improve it. New commits appear in the pull request by themselves', '**Merge**, and the branch is deleted'),
        'A **pull request** (PR) is no command of Git, but a page on GitHub: a branch, a description, and a conversation.',
      ),
      order('From the idea to main.', ['git switch main, and git pull', 'git switch -c add-tofu', 'Work, and commit', 'git push -u origin add-tofu', 'Open the pull request', 'Answer the review, push again', 'Merge, delete the branch'], 'After that: switch to main, pull, and the next branch.'),
      cli('Do the part on your PC: newest main, a branch add-tofu with a file tofu.txt, one commit, and send the branch.', linux({
        users,
        graph: true,
        start: `${HUB}
@ben echo "Milk 90" > milk.txt
@ben git add .
@ben git commit -m "Add milk"
@ben git push`,
        goals: [['The branch add-tofu is on GitHub', 'git -C shop branch -r', 'origin/add-tofu'], ['Ben’s newest commit is in it', 'git -C shop log origin/add-tofu --oneline', 'Add milk'], ['tofu.txt is in it', 'git -C shop ls-tree --name-only origin/add-tofu', 'tofu\\.txt'], ['main has stayed as it was', 'git -C shop ls-tree --name-only origin/main | grep -c tofu', '^0$']],
        way: `git pull
git switch -c add-tofu
echo "Tofu 15" > tofu.txt
git add .
git commit -m "Add tofu"
git push -u origin add-tofu`,
      }), 'In real life, GitHub now answers with a link: “Create a pull request for add-tofu by visiting …”.'),
      note(
        'A pull request that people like to read',
        said('**Add tofu to the price list**\n\nAling Nena sells tofu since Monday (**closes #12**).\n– new line in the list, and on the receipt\n– not yet: the picture, that comes from Carla\n\n**How to test:** open /prices, search for “tofu”.'),
        list('**Small**: under 300 lines. Nobody reads 2,000, they only write “LGTM”', '`closes #12` closes the issue 12 when it is merged', 'A picture, if something looks different now', 'Still working? Open it as a **draft**'),
      ),
      sort('A review: helpful, or not?', { Helpful: ['“What happens if the list is empty?”', '“Nice idea with the cache!”', '“I would call it total, then nobody needs the comment. Your choice.”'], 'Not helpful': ['“Wrong.”', '“Why do you always do it like this?”', '“LGTM”, after four seconds'] }, 'You talk about the code, not about the person. And questions are better than orders: perhaps you are the one who has overlooked something.'),
      note(
        'Foreign projects: fork',
        'In a project where you have no rights, you cannot push. So you press on **Fork**: that is a copy in your own account. There you work, and from there you open a pull request to the original.',
        table(['Name', 'Is'], ['`origin`', 'your fork, you may push there'], ['`upstream`', 'the original: `git remote add upstream …`']),
        'To begin: look for issues with the label **good first issue**. Correct a spelling mistake in some README. Your first merged PR feels great, no matter how small it is.',
      ),
      pick('You want to repair a typo in a famous library. What do you do first?', ['Fork it, and clone your fork', 'Push to its main', 'Write an e-mail with the file', 'Open an issue: “typo”, and wait'], 'Read CONTRIBUTING.md as well: many projects write down there how they want it.'),
    ],
    ['Rejected? pull first, then push. Never force on a shared branch.', 'A branch for each task, then a pull request.', 'Small, with a description, and a way to test it.', 'Reviews ask questions about the code, not about people.', 'Foreign project: fork, branch, pull request.'],
    [pick('Your push is rejected (fetch first). What is the reason?', ['On the server there are commits that you do not have', 'Your password is wrong', 'The internet is too slow', 'You have too many commits'], 'Get them first. Then it works.'), pick('What is a pull request?', ['The wish that somebody takes my branch into his', 'A command to get the news', 'A copy of a repository', 'An error message'], 'With a description, a review and robots around it.')],
  ),

  lesson(
    'A clean history',
    'put commits in order with rebase and cherry-pick, and know when you must not',
    [
      note(
        'Two ways to stay up to date',
        'You work on `tofu`. In the meantime, `main` has gone on. You want the news in your branch.',
        table(['`git merge main`', '`git rebase main`'], ['a new commit with two parents', 'your commits are made **anew**, on top of main'], ['shows what really happened', 'shows a straight line'], ['never dangerous', 'your commits get new names']),
        commits(`${BASE}
git switch -c tofu
echo "Tofu 15" > tofu.txt
git add .
git commit -m "Add tofu"
git switch main
echo "Milk 90" > milk.txt
git add .
git commit -m "Add milk"
git switch tofu`, 'Before'),
        commits(`${BASE}
git switch -c tofu
echo "Tofu 15" > tofu.txt
git add .
git commit -m "Add tofu"
git switch main
echo "Milk 90" > milk.txt
git add .
git commit -m "Add milk"
git switch tofu
git rebase main`, 'After git rebase main'),
        'Look at the number of “Add tofu”: it is a different one. The same change, but a new commit with a new parent.',
      ),
      cli('Bring your branch up to date with a rebase, then merge it into main. In the end, everything is one straight line.', linux({
        graph: true,
        start: `${BASE}
git switch -c tofu
echo "Tofu 15" > tofu.txt
git add .
git commit -m "Add tofu"
git switch main
echo "Milk 90" > milk.txt
git add .
git commit -m "Add milk"
git switch tofu`,
        goals: [['main contains the tofu', 'git -C shop ls-tree --name-only main', 'tofu\\.txt'], ['And the milk', 'git -C shop ls-tree --name-only main', 'milk\\.txt'], ['There is no merge commit', 'git -C shop log main --merges --oneline | wc -l', '^0$'], ['Tofu comes after milk', 'git -C shop log main --format=%s', 'Add tofu\\nAdd milk']],
        way: `git rebase main
git switch main
git merge tofu`,
      }), 'After the rebase, the merge is a fast-forward: nothing is left to join.'),
      note(
        'Tidy up before others see it',
        '“wip”, “typo”, “typo 2”, “really now”. Nobody needs to read this. With `git rebase -i HEAD~4`, a list opens. From top to bottom, you say what should happen:',
        table(['Word', 'Does'], ['`pick`', 'keep it'], ['`reword`', 'keep it, new message'], ['`squash`', 'put it into the one before'], ['`fixup`', 'the same, and forget its message'], ['`drop`', 'throw it away']),
        raw('txt', `pick 3f2a1c8 Add tofu
fixup 9b1e4d2 typo
fixup 77ac0f3 typo 2
pick c41d9e5 Show tofu on the receipt`),
        'Four became two. You may also change the order of the lines.',
      ),
      cli('The last two commits are only typos. Put them into “Add tofu”, with `git rebase -i HEAD~3`.', linux({
        graph: true,
        start: `${BASE}
echo "Tofo 15" > tofu.txt
git add .
git commit -m "Add tofu"
echo "Tofuu 15" > tofu.txt
git commit -am "typo"
echo "Tofu 15" > tofu.txt
git commit -am "typo 2"`,
        goals: [['There are only two commits left', 'git -C shop log --oneline | wc -l', '^2$'], ['The upper one is called “Add tofu”', 'git -C shop log -1 --format=%s', '^Add tofu$'], ['And the text is right', 'git -C shop show HEAD:tofu.txt', '^Tofu 15$']],
        way: `git reset --soft HEAD~2
git commit --amend --no-edit`,
      }), 'In the editor, you write `fixup` instead of `pick` in the second and third line, and press Save. The way that “I am stuck” shows is a trick without an editor: back to the first one, but keep everything on the stage.'),
      note(
        'Only this one commit',
        'A bug was repaired on `sale`, but `main` needs it now, without the rest. **cherry-pick** takes one commit, and does its change again here.',
        shell(`git log --oneline sale
git cherry-pick sale~1
git log --oneline`, { graph: true, start: `${BASE}
git switch -c sale
echo "round to 5 centavos" > rounding.txt
git add .
git commit -m "Repair the rounding"
sed -i 's/20/15/' prices.txt
git commit -am "Soap for the sale"
git switch main` }),
      ),
      note(
        'The golden rule',
        key('Never rewrite commits that others already have.'),
        'rebase, amend, reset and squash make **new** commits, and forget the old ones. As long as only you know them, nobody notices. But if Ben has built on the old ones, then after your push there are two pasts, and he has to sort it out by hand.',
        'On your own branch: tidy up as you like. On `main`: only new commits, never different ones.',
      ),
      order('Your branch has been under review for three days, and main has moved on. You are the only one working on it.', ['git fetch', 'git rebase origin/main', 'Solve conflicts, git add, git rebase --continue', 'Run the tests', 'git push --force-with-lease'], 'After a rebase, the names are new, so a normal push is rejected. `--force-with-lease` only overwrites if nobody else has sent something in the meantime. Never take the plain `--force`.'),
      match('What do you take?', { 'main moved on, my branch is private': '`git rebase main`', 'Two people work on the branch': '`git merge main`', 'Seven small commits, one idea': '`git rebase -i`', 'Only the repair, not the rest': '`git cherry-pick`' }, 'Some teams also press “Squash and merge” on GitHub: then the whole branch becomes one commit, and nobody has to tidy up.'),
    ],
    ['merge shows what happened, rebase tells it in a straight line.', 'After a rebase, commits have new names.', '`rebase -i`: pick, reword, squash, fixup, drop.', 'cherry-pick: one commit, again, here.', 'Never rewrite what others already have.'],
    [rule, rule, rule],
  ),

  lesson(
    'Who, when, why',
    'find the commit that broke it, and mark the ones that matter',
    [
      note(
        'A line that nobody understands',
        shell(`git blame prices.txt
git show HEAD --stat`, { start: `${BASE}
git config user.name "Ben Santos"
sed -i 's/Soap 20/Soap 21/' prices.txt
git commit -am "Soap: the supplier has new bottles"` }),
        '`git blame` writes in front of every line: which commit, who, when. Despite its name, it is not for blaming. With the number, `git show` tells you **why**.',
      ),
      pick('A strange line, by you, two years ago. What do you do before you delete it?', ['git blame, then git show: perhaps the reason stands in the message', 'Delete it, it was me', 'Ask on the internet', 'Leave it forever'], 'And now you are happy about each good message that you wrote back then.'),
      note(
        'It worked last week',
        'Between “good” and “broken” there are 100 commits. You do not have to try them all: take the one in the **middle**. Works? Then it is in the second half. After 7 steps you have it. It is a binary search, and Git leads you:',
        shell(`git bisect start
git bisect bad
git bisect good HEAD~6
cat total.txt
git bisect good
cat total.txt
git bisect bad
cat total.txt
git bisect bad
git bisect reset`, { start: `${ME}
mkdir app
cd app
git init
for i in 1 2 3 4; do echo "sum ok, step $i" > total.txt; git add .; git commit -m "Step $i"; done
for i in 5 6 7; do echo "sum WRONG, step $i" > total.txt; git add .; git commit -m "Step $i"; done` }),
      ),
      value('Between the good and the bad commit there are 64 commits. After about how many tests have you found the right one?', 6, '64 → 32 → 16 → 8 → 4 → 2 → 1: six halvings.'),
      cli('Same game: the file total.txt says WRONG somewhere between the first commit and now. Find the first bad commit, then write its message into found.txt.', linux({
        start: `${ME}
mkdir app
cd app
git init
for i in 1 2 3 4 5; do echo "sum ok, $i" > total.txt; git add .; git commit -m "Change number $i"; done
echo "sum WRONG" > total.txt
git commit -am "Make it faster"
for i in 7 8 9; do echo "sum WRONG, $i" > total.txt; git commit -am "Change number $i"; done`,
        goals: [['found.txt names the right one', 'cat app/found.txt', 'Make it faster'], ['You are back on main', 'git -C app branch --show-current', '^main$']],
        way: `git bisect start HEAD HEAD~8
cat total.txt
git bisect good
cat total.txt
git bisect bad
cat total.txt
git bisect bad
git bisect reset
echo "Make it faster" > found.txt`,
      }), 'If you have an automatic test, Git does everything alone: `git bisect run npm test`.'),
      note(
        'Tags: this was version 1.0',
        'A branch moves along. A **tag** stays where it is, forever. So you mark what you have delivered.',
        shell(`git tag -a v1.0 -m "First sale"
echo "Milk 90" >> prices.txt
git commit -am "Add milk"
git show v1.0:prices.txt`, { graph: true, start: BASE }),
        'Tags do not travel by themselves: `git push --tags`. On GitHub you make a **release** out of a tag, with a text and with files, for example your APK.',
      ),
      note(
        'What do the three numbers mean?',
        table(['2 . 4 . 1', 'Goes up if', 'Users must'], ['**2** big', 'something old does not work any more', 'be careful'], ['**4** new', 'something was added', 'be happy'], ['**1** repaired', 'a bug is gone', 'update']),
        'This is **semantic versioning**. In package.json, `^2.4.1` means: everything new is fine, as long as the big number stays 2.',
      ),
      sort('Which number goes up?', { 'The first': ['The function save() now needs two values instead of one'], 'The second': ['There is a new function print()', 'An additional language'], 'The third': ['The sum was wrong with 0 items', 'A spelling mistake in an error message'] }, 'If somebody’s program breaks because of it, it is the first one, no matter how small your change was.'),
      asks(`git tag v1.0
echo "Milk 90" >> prices.txt
git commit -qam "Add milk"
git describe --tags --abbrev=0 2>/dev/null || git describe --tags
git tag`, 'v1.0', ['v1.1', 'HEAD', 'main'], 'The tag has stayed where it was. Only the branch has moved on.', { start: BASE }, 'And which tags are there now?'),
    ],
    ['git blame: which commit is behind each line.', 'git bisect: find the bad commit by halving.', 'A tag marks a version and never moves.', 'Big.New.Repaired.', 'git push --tags, then make a release.'],
    [version, version, pick('What does `git bisect` do?', ['Finds the commit that broke something, by halving', 'Cuts a commit into two', 'Deletes half of the branches', 'Compares two files'], '1,000 commits, 10 tests.')],
  ),

  lesson(
    'What is inside of .git',
    'explain commits, trees and blobs, and why branches cost nothing',
    [
      note(
        'Open the box',
        shell(`ls .git
cat .git/HEAD
cat .git/refs/heads/main
git log --oneline`, { start: BASE }),
        'A branch is really only a file with 40 letters in it. HEAD is a file, too, and says which branch. That is all. Now you know why `git switch -c` takes no time.',
      ),
      note(
        'Three kinds of things',
        shell(`git cat-file -p HEAD
git cat-file -p HEAD^{tree}
git cat-file -p HEAD:prices.txt`, { start: BASE }),
        graph([['c', 'commit---who, when, why', 0.5, 0, 'gold'], ['t', 'tree---a folder', 0.5, 1, 'blue'], ['b', 'blob---prices.txt', 0, 2], ['d', 'blob---sign.txt', 1, 2]], [['c', 't'], ['t', 'b'], ['t', 'd']]),
        table(['Kind', 'Contains'], ['**blob**', 'the text of a file, without its name'], ['**tree**', 'a list: this name belongs to this blob'], ['**commit**', 'one tree, its parents, the author, the message']),
      ),
      note(
        'The name is the content',
        'The 40 letters are a **SHA-1** of what is inside. The same content has the same name, on every computer in the world.',
        shell(`echo "Rice 48" > a.txt
echo "Rice 48" > b.txt
echo "Rice 49" > c.txt
git hash-object a.txt b.txt c.txt | head -1
git hash-object b.txt
git hash-object c.txt`, { start: `${ME}
mkdir x
cd x
git init` }),
        list('Two equal files are stored only **once**', 'If somebody changes one letter in an old commit, its name changes, and the names of all commits after it. So nobody can secretly change the past', 'Each commit is a photo of **everything**, not a list of changes. What has not changed only points to the old blob'),
      ),
      pick('A project has 5,000 files. You change one, and commit. How many new blobs are there?', ['One', '5,000', 'None', 'Two'], 'All others are the same as before, so they have the same name, and are there already. New are: one blob, the trees above it, and one commit.'),
      cli('How many things does Git store? Make a repository box, with two files of **different** content, and commit them. Then count with: `find .git/objects -type f | wc -l`', linux({
        start: ME,
        goals: [['There is one commit in box', 'git -C box log --oneline | wc -l', '^1$'], ['With two files', 'git -C box ls-files | wc -l', '^2$'], ['And exactly four things in the store', 'find box/.git/objects -type f | wc -l', '^4$']],
        way: `mkdir box
cd box
git init
echo one > a.txt
echo two > b.txt
git add .
git commit -m "Two files"
find .git/objects -type f | wc -l`,
      }), 'Two blobs, one tree, one commit: four. If both files had the same text, there would be three. Try it!'),
      asks(`echo hi > a.txt
cp a.txt b.txt
git add .
git commit -qm "Twins"
find .git/objects -type f | wc -l`, '3', ['4', '2', '1'], 'One blob for both files, one tree with two names in it, one commit.', { start: `${ME}
mkdir x
cd x
git init` }, 'How many things are in the store?'),
      note(
        'The stage and the drawer',
        table(['Thing', 'Lives in'], ['Stage', '`.git/index`: a list of names and blobs'], ['Stash', 'a normal commit that hangs on no branch'], ['Reflog', '`.git/logs/HEAD`: a text file'], ['Remote branches', '`.git/refs/remotes/origin/`']),
        'And `git add` already writes the blob. That is why even a file that you added but never committed can sometimes be saved: `git fsck --lost-found`.',
      ),
      order('What happens inside when you commit?', ['git add stores the text as a blob', 'git add writes name and blob into the index', 'git commit makes trees out of the index', 'git commit makes a commit with this tree and the parent', 'The file of the branch gets the name of the new commit'], 'Five small steps, and none of them changes anything old. New things are only added.'),
      match('Which command shows it?', { 'Which kind of thing is it?': '`git cat-file -t`', 'What is inside?': '`git cat-file -p`', 'What would this file be called?': '`git hash-object`', 'What does this name stand for?': '`git rev-parse`' }, 'You will rarely need them. But once you have looked in, Git is no magic any more.'),
    ],
    ['A branch is a file with the name of a commit.', 'blob: text, tree: folder, commit: photo with a message.', 'The name is the hash of the content.', 'The same content is stored only once.', 'Nothing old is ever changed, only new things are added.'],
    [pick('What does a tree contain?', ['Names, and which blob belongs to them', 'The texts of the files', 'All commits', 'The branches'], 'It is a folder.'), pick('Two commits differ only in the message. Do they have the same name?', ['No, the message is part of the hash', 'Yes, the files are the same', 'Only on GitHub', 'Yes, if the author is the same'], 'Author, time, parents, message, tree: all of it goes in.')],
  ),

  lesson(
    'The day of a team',
    'set up a project that others can use: README, issues, actions, protected main',
    [
      note(
        'What everybody looks for first',
        table(['File', 'Says'], ['`README.md`', 'what is it, how does it look, how do I start it?'], ['`LICENSE`', 'may I use it? Without it: **no**'], ['`.gitignore`', 'what stays out'], ['`CONTRIBUTING.md`', 'how do I help?'], ['`CHANGELOG.md`', 'what is new in which version?']),
        said('**Shop**\nPrices and receipts for a sari-sari store, without internet.\n\n**Start it**\n1. Copy .env.example to .env\n2. docker compose up\n3. Open localhost:3000\n\n**Test it:** npm test'),
        'The test for a README: a friend with an empty laptop, and you are not allowed to say anything.',
      ),
      pick('You find perfect code on GitHub, but no license. What may you do with it?', ['Read it. For everything else, ask the author', 'Everything, it is public', 'Everything, if you name him', 'Use it, but not sell it'], 'Public is not free. MIT says: do what you want, but keep my name in it. GPL says: what you build with it must be open, too.'),
      note(
        'Robots that test for you',
        'A file in `.github/workflows/` tells GitHub: do this every time when somebody pushes. It is called **GitHub Actions**, and free for public projects.',
        raw('yaml', `name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test`, { file: 'tests.yml in .github/workflows' }),
        'Then there is a green check or a red cross on each commit. In the settings, **protect** main: no direct push, green tests, one review. Then nobody can break it by accident, not even you at 2 a.m.',
      ),
      order('What does the robot do in this file?', ['Get a fresh computer with Ubuntu', 'Fetch the code', 'Install Node 24', 'Install exactly the packages of the lock file', 'Run the tests'], 'A fresh computer: so “it works on my PC” is not an excuse any more.'),
      note(
        'Three ways to work together',
        table(['Way', 'Works like this', 'Fits'], ['**GitHub Flow**', '`main` is always ready, a branch for everything, PR, merge', 'nearly everybody'], ['**Trunk-based**', 'the same, but branches live only hours', 'teams with very good tests'], ['**Git Flow**', '`develop`, `release`, `hotfix` besides main', 'software with old versions that must be looked after']),
        'Begin with the first one. You can always make it more complicated. Making it simpler again is hard.',
      ),
      note(
        'Issues and names',
        list('For every task an **issue** with a number. In the commit: `Add tofu (#12)`', 'Branches with a kind in front: `feature/tofu`, `fix/rounding`', 'Many teams write commits like this: `feat: add tofu`, `fix: round down`. A tool makes the changelog out of it'),
        shell(`git log --oneline | grep fix`, { start: `${BASE}
git commit --allow-empty -m "feat: add tofu (#12)"
git commit --allow-empty -m "fix: round down (#15)"
git commit --allow-empty -m "docs: explain the receipt"` }),
      ),
      sort('feat, fix, or docs?', { feat: ['The list can be sorted now'], fix: ['No crash any more with an empty cart', 'The date was one day off'], docs: ['A better README'] }, 'There are more: `refactor` (same behavior, better code), `test`, `chore` for housework.'),
      cli('Give the project the three files that everybody looks for: README.md with a title, LICENSE, .gitignore. One commit, a tag v1.0, and send everything, also the tag.', linux({
        users,
        start: `${HUB}`,
        goals: [['README.md has a title', 'git -C shop show origin/main:README.md', '^# \\S'], ['LICENSE and .gitignore are there', 'git -C shop ls-tree --name-only origin/main', '^\\.gitignore\\nLICENSE'], ['The version is marked', 'git -C shop tag', '^v1\\.0$'], ['And the tag has been sent', 'cd shop; git push --dry-run --tags 2>&1; git ls-files | wc -l', 'up-to-date']],
        way: `echo "# Shop" > README.md
echo "MIT License" > LICENSE
echo "node_modules/" > .gitignore
git add .
git commit -m "Add README, license and gitignore"
git tag v1.0
git push
git push --tags`,
      }), 'In real life, take the full text of the MIT license from choosealicense.com, with your name and the year.'),
      match('Where does it belong?', { '“The button is gone on small phones”': 'Issue', '“Here is the repair for it”': 'Pull request', '“How do I start it?”': 'README', '“What is new in 2.0?”': 'Release' }, 'If somebody asks the same thing twice, it belongs into the README.'),
    ],
    ['README, LICENSE, .gitignore: before the first visitor.', 'Without a license, nobody may use it.', 'Actions: test every push on a fresh computer.', 'Protect main: tests, and a review.', 'An issue for every task, and its number in the commit.'],
    [version, pick('What does a project without a LICENSE allow?', ['Nothing but looking', 'Everything', 'Everything for students', 'Everything without money'], 'The law says: all rights are with the author, until he says something else.')],
  ),

  lab(
    'Everything went wrong',
    'Seven emergencies. Each one happens in every team, sooner or later.',
    cli('You have worked on main for an hour, although it should be a branch. Nothing is committed yet. Move your work to a branch called receipts, and leave main clean.', linux({
      graph: true,
      start: `${BASE}
echo "Total:" > receipt.txt
sed -i 's/20/21/' prices.txt`,
      goals: [['The branch receipts has a commit with the receipt', 'git -C shop show receipts:receipt.txt', 'Total'], ['The new price is there, too', 'git -C shop show receipts:prices.txt', 'Soap 21'], ['main is untouched', 'git -C shop show main:prices.txt', 'Soap 20']],
      way: `git switch -c receipts
git add .
git commit -m "Begin with receipts"`,
    }), 'What is not committed yet simply comes along when you make a new branch.'),
    cli('The same, but you have already made two commits on main. They belong to a branch receipts, and main should be where it was. Nothing was pushed.', linux({
      graph: true,
      start: `${BASE}
echo "Total:" > receipt.txt
git add .
git commit -m "Begin with receipts"
echo "Change:" >> receipt.txt
git commit -am "Add the change"`,
      goals: [['The branch receipts has all three commits', 'git -C shop log receipts --oneline | wc -l', '^3$'], ['main has only the first one', 'git -C shop log main --oneline | wc -l', '^1$']],
      way: `git switch -c receipts
git branch -f main HEAD~2`,
    }), 'Remember: a branch is a piece of paper. First put a new one on the last commit, then put main back. The other way: `git branch receipts`, then `git reset --hard HEAD~2`.'),
    cli('You have deleted the branch sale with `-D`, and it was the wrong one. Bring it back.', linux({
      graph: true,
      start: `${BASE}
git switch -c sale
sed -i 's/20/15/' prices.txt
git commit -am "Soap for the sale"
git switch main
git branch -D sale`,
      goals: [['The branch sale is there again', 'git -C shop show sale:prices.txt', 'Soap 15']],
      way: `git reflog
git branch sale HEAD@{1}`,
    }), 'In the reflog, you find the commit on which you stood before you switched. When deleting, Git also said it: “was 1a2b3c4”.'),
    cli('A conflict during a pull. Ben says milk costs 95, you say 92. You call him: 95 is right. Finish it, and send it.', linux({
      users,
      graph: true,
      start: `${HUB}
@ben echo "Milk 95" >> prices.txt
@ben git commit -am "Milk"
@ben git push
echo "Milk 92" >> prices.txt
git commit -am "Add milk"
git pull --no-rebase`,
      goals: [['Milk costs 95, once', 'git -C shop show origin/main:prices.txt', 'Egg 8\\nMilk 95$'], ['No marks are left', 'git -C shop show origin/main:prices.txt | grep -c "[<=>]\\{7\\}"', '^0$'], ['Everything is sent', 'git -C shop status', 'up to date with']],
      way: `git status
git checkout --theirs prices.txt
git add prices.txt
git commit --no-edit
git push`,
    }), '“theirs” is the side that comes in, here Ben. Of course you can also use `nano prices.txt`.'),
    cli('Somebody has committed the file keys.txt, and it was the last commit, not pushed yet. Take the file out of the commit, but keep it in the folder, and make sure that it never happens again.', linux({
      start: `${BASE}
echo "Milk 90" >> prices.txt
echo "sk_live_123" > keys.txt
git add .
git commit -m "Add milk"`,
      goals: [['keys.txt is in no commit', 'git -C shop log --all --oneline -- keys.txt | wc -l', '^0$'], ['But still in the folder', 'cat shop/keys.txt', 'sk_live'], ['It is ignored', 'cd shop; git check-ignore keys.txt', 'keys\\.txt'], ['The milk is still in', 'git -C shop show HEAD:prices.txt', 'Milk']],
      way: `git rm --cached keys.txt
echo "keys.txt" > .gitignore
git add .gitignore
git commit --amend --no-edit`,
    }), 'It was not pushed, so `--amend` is enough. If it had been pushed: make a new key, first of all.'),
    cli('You are nowhere: “HEAD detached”. And you have made a commit there. Save it on a branch called rescue.', linux({
      graph: true,
      start: `${BASE}
echo "Milk 90" >> prices.txt
git commit -am "Add milk"
git checkout HEAD~1
echo "Idea" > idea.txt
git add .
git commit -m "A good idea"`,
      goals: [['The idea is on the branch rescue', 'git -C shop show rescue:idea.txt', 'Idea'], ['You are on a branch again', 'git -C shop branch --show-current', '\\w']],
      way: 'git switch -c rescue',
    }), 'Detached only means: you stand on a commit, and no branch moves along with you. Make one, and everything is fine.'),
    cli('main on GitHub is broken since the last commit, and everybody is waiting. Take it back, so that nobody has to do anything special.', linux({
      users,
      graph: true,
      start: `${HUB}
echo "Rice free" > prices.txt
git commit -am "New prices"
git push`,
      goals: [['On GitHub, rice costs 48 again', 'git -C shop show origin/main:prices.txt', 'Rice 48'], ['No commit was taken away', 'git -C shop log origin/main --oneline | wc -l', '^3$']],
      way: `git revert --no-edit HEAD
git push`,
    }), 'revert, not reset. The others only have to pull, as always.'),
  ),

  project(
    'Your page on GitHub',
    'You begin a project the way professionals do, first here, then for real.',
    note(
      'The plan',
      'You build a tiny project: a price calculator for a sari-sari store. It is not about the code, but about the way it comes into being. At the end, there is a history that you can show in a job interview.',
      key('Companies look at your commits before they look at your certificate.'),
    ),
    cli('Step 1. A repository “tindahan”, with README.md (title and one sentence), .gitignore, and one commit.', linux({
      start: ME,
      goals: [['README.md has a title', 'git -C tindahan show HEAD:README.md', '^# \\S'], ['And a second line with a sentence', 'git -C tindahan show HEAD:README.md | grep -v "^#" | grep -c "[a-z]"', '[1-9]'], ['.gitignore is in', 'git -C tindahan ls-files', '\\.gitignore'], ['One commit', 'git -C tindahan log --oneline | wc -l', '^1$']],
      way: `mkdir tindahan
cd tindahan
git init
printf '# Tindahan\\n\\nPrices and change for a sari-sari store.\\n' > README.md
echo "node_modules/" > .gitignore
git add .
git commit -m "Start the project"`,
    }), 'The first commit is the frame, not the finished program.'),
    pick('Which issue is the best one for the first task?', ['“Calculate the change: the customer gives 100, the bill is 73, show 27”', '“Do everything”', '“Bug”', '“Make it nice”'], 'So small that it is finished today, and with an example, so that everybody knows when it is done.'),
    cli('Step 2. A branch feature/change with a file change.js, and two commits: first the function, then a test for it.', linux({
      graph: true,
      start: `${ME}
mkdir tindahan
cd tindahan
git init
printf '# Tindahan\\n\\nPrices and change.\\n' > README.md
git add .
git commit -m "Start the project"`,
      goals: [['On feature/change there are three commits', 'git -C tindahan log feature/change --oneline | wc -l', '^3$'], ['change.js is on it', 'git -C tindahan ls-tree -r --name-only feature/change', 'change\\.js'], ['The last commit speaks of a test', 'git -C tindahan log feature/change -1 --format=%s', 'test'], ['main has stayed small', 'git -C tindahan log main --oneline | wc -l', '^1$']],
      way: `git switch -c feature/change
echo "export const change = (paid, bill) => paid - bill;" > change.js
git add .
git commit -m "Calculate the change"
echo "console.assert(change(100, 73) === 27);" > change.test.js
git add .
git commit -m "Add a test for the change"`,
    }), 'Two commits, two thoughts. Whoever reviews it can read them one after the other.'),
    cli('Step 3. In the meantime, Ben has written the price list on main. Bring your branch up to date, and then into main. Delete it afterwards.', linux({
      graph: true,
      start: `${ME}
mkdir tindahan
cd tindahan
git init
echo "# Tindahan" > README.md
git add .
git commit -m "Start the project"
git switch -c feature/change
echo "export const change = (paid, bill) => paid - bill;" > change.js
git add .
git commit -m "Calculate the change"
git switch main
echo "Rice 48" > prices.txt
git add .
git commit -m "Add a price list"
git switch feature/change`,
      goals: [['main has both files', 'git -C tindahan ls-tree --name-only main', 'change\\.js\\nprices\\.txt'], ['The branch is gone', 'git -C tindahan branch | grep -c feature', '^0$'], ['You are on main', 'git -C tindahan branch --show-current', '^main$']],
      way: `git rebase main
git switch main
git merge feature/change
git branch -d feature/change`,
    }), 'With a rebase you get a straight line, with a merge you see the branch. Both count here.'),
    cli('Step 4. Mark version v0.1 with a message, connect GitHub (the address is `https://github.com/ana/tindahan.git`), and send everything.', linux({
      graph: true,
      start: `${ME}
gh repo create tindahan
mkdir tindahan
cd tindahan
git init
echo "# Tindahan" > README.md
git add .
git commit -m "Start the project"
echo "export const change = (paid, bill) => paid - bill;" > change.js
git add .
git commit -m "Calculate the change"`,
      goals: [['main is on GitHub', 'git -C tindahan branch -r', 'origin/main'], ['The tag has a message', 'git -C tindahan cat-file -t v0.1', '^tag$'], ['The tag has been sent', 'cd tindahan; git push --dry-run --tags 2>&1', 'up-to-date']],
      way: `git tag -a v0.1 -m "It can calculate"
git remote add origin https://github.com/ana/tindahan.git
git push -u origin main
git push --tags`,
    }), 'On GitHub, you would now click on “Create a release”, and write what is new.'),
    order('Step 5. Your README. In which order do people want to read it?', ['What is it? One sentence', 'A picture of it', 'How do I start it?', 'How do I test it?', 'Who made it, and which license?'], 'After the picture, half of them have already decided.'),
    sort('Which of your old projects do you make public?', { 'Yes, after a look at it': ['The game from the first year, with a README', 'A tool that you use yourself'], 'Not like this': ['The project of a client, without asking him', 'The one with the password in the third commit', 'The solution of an exam that is still running'] }, 'Three good ones that somebody can start are worth more than thirty that nobody can.'),
    note(
      'Now for real',
      steps('Make an account on github.com, with a name that you can say in an interview, and turn on the second factor', 'Make a repository with the **same name as your account**, with a README. It appears on your profile page', 'Say in it: who are you, what do you like to build, how can one reach you?', 'Send one project, the way you did it here: small commits, a README, a license', 'Look for a “good first issue” in a tool that you like'),
      'The green squares on your profile are nice, but nobody counts them. One project that works says more.',
    ),
  ),
];
