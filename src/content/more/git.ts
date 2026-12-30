import { careful, further, key, list, match, note, order, pick, raw, table, type More } from '../types.ts';

export default {
  1: further([
    note(
      'Three places',
      table(['Place', 'Holds', 'Moved by'], ['working folder', 'your files as you edit', 'your editor'], ['staging area', 'what goes into the next commit', 'git add'], ['repository', 'the saved history', 'git commit']),
      raw('sh', 'git status\ngit add index.html\ngit commit -m "Add the menu page"\ngit log --oneline'),
      'Staging lets you commit **one idea at a time**, even if you changed five files.',
      key('git status tells you where everything is. Run it often.'),
    ),
    order('Save a change.', ['Edit the file', 'git add', 'git commit', 'git push'], 'Change, stage, record, share.'),
    note(
      'Good commit messages',
      table(['Weak', 'Better'], ['“update”', '“Show the price with two decimals”'], ['“fix”', '“Fix crash when the list is empty”'], ['“asdf”', '“Add login form”']),
      'A message says **what** changed and, when it is not obvious, **why**. Six months later that line is all you have when you ask why this code exists.',
      list('`git diff` shows unstaged changes', '`git restore file` throws away changes in a file'),
      careful('`git restore` cannot be undone: the edits were never saved by Git.'),
    ),
    match('Command and job', { 'git status': 'what is changed', 'git diff': 'which lines changed', 'git log': 'the history' }, 'Look before you act.'),
  ]),

  4: further([
    note(
      'Patterns in .gitignore',
      raw('sh', '# secrets\n.env\n*.pem\n\n# things that can be rebuilt\nnode_modules/\ndist/\n\n# noise\n*.log\n.DS_Store\n!keep.log'),
      table(['Pattern', 'Matches'], ['*.log', 'every log file'], ['dist/', 'the folder dist'], ['!keep.log', 'an exception'], ['# …', 'a comment']),
      'Commit a `.env.example` with the names and empty values, so others know what to fill in.',
    ),
    pick('Which line ignores a folder called build?', ['build/', '!build', '#build', 'build.*.zip'], 'The slash means a folder.'),
    note(
      'When a secret got in',
      list('**revoke and replace the key first**', 'remove the file: git rm --cached .env', 'add it to .gitignore and commit', 'clean the history only if needed, and tell the team'),
      '.gitignore does not affect files Git already tracks. And a later commit that deletes a secret leaves it readable in the earlier one.',
      careful('Bots watch public repositories. A pushed key can be abused within minutes.'),
      key('Treat a pushed secret as known to the world.'),
    ),
    order('A key was pushed. Bring it in order.', ['Revoke the key', 'Untrack the file', 'Add it to .gitignore', 'Commit the change'], 'Stop the damage first.'),
  ]),
} satisfies More;
