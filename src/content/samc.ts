/** Systems Administration and Maintenance, third part: Windows, and everybody in one tree. */
import { sequence } from './draw.ts';
import { AD, winOn } from './luna.ts';
import { agdlp } from './toys/sam.ts';
import { askps, cli, int, key, lesson, list, match, note, one, pick, pwsh, raw, sort, steps, table, windows, type Maker } from './types.ts';

/* ------------------------------------------------ questions with other numbers each time */

const whichVerb: Maker = (r) => {
  const thing = one(r, ['a service', 'a process', 'a user of the directory', 'a file', 'a scheduled task']);
  const [what, verb] = one(r, [['only look at', 'Get'], ['change', 'Set'], ['make', 'New'], ['delete', 'Remove']] as const);
  return pick(`You want to ${what} ${thing}. How does the command begin?`, [`${verb}-`, ...['Get-', 'Set-', 'New-', 'Remove-'].filter((v) => v !== `${verb}-`)], 'Get looks, Set changes, New makes, Remove deletes. If you know the thing, you can guess the whole command.');
};
const textOrNumber: Maker = (r) => {
  const limit = one(r, [50, 100, 200]);
  const n = int(r, 6, 9);
  const text = r() < 0.6;
  return pick(
    `\`Import-Csv\` has read the price **${n}**. Does it get through \`${text ? `Where-Object Price -gt ${limit}` : `Where-Object { [int]$_.Price -gt ${limit} }`}\`?`,
    text ? ['Yes, although it is smaller', 'No, it is smaller', 'There is an error'] : ['No, it is smaller', 'Yes, although it is smaller', 'There is an error'],
    text ? `Everything from a CSV is text. As a text, “${n}” comes after “${limit}”, because ${n} comes after ${String(limit)[0]}.` : `With [int] it is a number, and ${n} is smaller than ${limit}.`,
  );
};
const whichGroup: Maker = (r) => {
  const [what, right, why] = one(r, [
    ['A new cashier starts', 'Put her into G-Sales, and nothing else', 'What Sales may do hangs on the group. She gets all of it with one line.'],
    ['Sales should now also be able to read the folder Recipes', 'Put G-Sales into DL-Recipes-Read', 'One line for the whole department, and nobody has to touch the folder.'],
    ['A new folder is shared', 'Make a DL group for it, and give the group the right', 'Then the rights stand in the directory, where one can find them.'],
  ] as const);
  return pick(`${what}. What do you do?`, [right, ...['Put her into G-Sales, and nothing else', 'Put G-Sales into DL-Recipes-Read', 'Make a DL group for it, and give the group the right', 'Write the names of all people onto the folder'].filter((x) => x !== right).slice(-3)], why);
};
const whichWins: Maker = (r) => {
  const [d, ou, inner] = [int(r, 5, 9), int(r, 10, 30), int(r, 31, 60)];
  const two = r() < 0.5;
  const right = two ? inner : ou;
  return pick(`Lock the screen after … minutes. The domain says ${d}, the OU Staff says ${ou}${two ? `, and the OU Bakery inside of Staff says ${inner}` : ''}. What counts for a computer in ${two ? 'Staff/Bakery' : 'Staff'}?`, [`${right} minutes`, ...[d, ou, inner].filter((x) => x !== right).map((x) => `${x} minutes`)], 'Local, site, domain, OU, from the outside to the inside. The last one wins.');
};

export const SAMC = [
  /* ----------------------------------------------------------------------------------------- 11 */
  lesson(
    'A shell that knows things',
    'look after a Windows server with PowerShell: services, events, files, and jobs at night',
    [
      note(
        'The other half of the world',
        'The web runs on Linux. The office runs on Windows. In the main branch of Panaderya Luna, there are 22 computers with Excel, and in the cupboard there are two servers: **FS1** with the files, and **DC1** with the accounts. Nobody told you about that when you were hired.',
        'The good news: you know nearly everything already. It only has other names here.',
        table(['On Linux', 'On Windows'], ['`systemctl`', '`Get-Service`, `Restart-Service`'], ['`journalctl`', '`Get-WinEvent`'], ['cron and timers', 'scheduled tasks'], ['`/etc/passwd`', 'Active Directory'], ['`sudo`', 'start it “as administrator”'], ['bash', '**PowerShell**']),
        'A serious Windows server often has no desktop at all. It is called **Server Core**, needs fewer updates, and is looked after with exactly this shell.',
      ),
      note(
        'Verb, dash, thing',
        'All commands are built in the same way: **what to do**, a dash, and **with what**. Always in the singular.',
        pwsh(`Get-Service Spooler
Restart-Service Spooler
Get-Command *-Service`, winOn('FS1')),
        table(['Verb', 'What it does'], ['`Get`', 'only looks. Can never break anything'], ['`Set`', 'changes something'], ['`New`, `Remove`', 'makes it, deletes it'], ['`Start`, `Stop`, `Restart`', 'as the name says']),
        'If you do not know a command, guess it. Or ask: `Get-Command *event*` finds it, and `Get-Help Get-WinEvent -Examples` shows how others use it. The Tab key finishes your words.',
      ),
      match('Guess the command.', { 'Which processes are running?': 'Get-Process', 'Stop the print service': 'Stop-Service Spooler', 'Change the start of a service': 'Set-Service', 'Which files are in this folder?': 'Get-ChildItem', 'Delete a file': 'Remove-Item' }, 'Get-ChildItem has short names from other worlds, too: `dir` and `ls`. In scripts, write the long one.'),
      note(
        'Things, not texts',
        'In Linux, a program passes on **text**. You cut out the third column, and hope that nobody ever changes the table. PowerShell passes on **things**. A service knows its name, its status and how it starts, and you ask for these properties by name:',
        pwsh(`Get-Service |
  Where-Object Status -eq Stopped |
  Select-Object Name, StartType`, winOn('FS1')),
        table(['Part of the chain', 'What it does'], ['`Where-Object`', 'keep only those that fit'], ['`Select-Object`', 'only these properties, or only the first five'], ['`Sort-Object`', 'sort by a property'], ['`ForEach-Object { … }`', 'do this with each one. The thing itself is called `$_`']),
        'What can a thing do, and what does it know? `Get-Service | Get-Member` shows it. This is the most useful command in the whole language. Compare with `-eq`, `-ne`, `-gt`, `-lt`, `-like`, not with `=` and `>`.',
      ),
      askps("'10', '9', '100' | Sort-Object", '10\n100\n9', ['9\n10\n100', '100\n10\n9'], 'With quotes, these are texts, and they are sorted like words: first everything with a 1, then the 9. Without quotes they would be numbers.', winOn('FS1')),
      cli('The office calls: “Nothing gets printed any more.” Find the services that should start **by themselves** (`Automatic`), but are not running. Start the one for the printers.', windows({
        ...winOn('FS1', { services: { Spooler: { title: 'Print Spooler', on: false }, Fax: { title: 'Fax', start: 'Disabled', on: false } } }),
        goals: [['The printers are served', '(Get-Service Spooler).Status', '^Running$'], ['It still starts by itself', '(Get-Service Spooler).StartType', '^Automatic$'], ['The fax stays off', '(Get-Service Fax).Status', '^Stopped$']],
        way: `Get-Service | Where-Object Status -eq Stopped
Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -eq 'Stopped' }
Start-Service Spooler
Get-Service Spooler`,
      }), 'Two conditions need curly brackets and `$_`. This one line belongs into every morning: which service should be running, and is not?'),
      note(
        'The diary of Windows',
        'Windows writes down everything, in several books: **System** for the machine and its services, **Application** for programs, **Security** for who has signed in. You do not read them, you ask them:',
        pwsh(`Get-WinEvent -FilterHashtable @{
  LogName='System'; Level=2
  StartTime=(Get-Date).AddHours(-12)
}`, winOn('FS1', { events: [['2026-06-01 02:11', 'Error', 'Service Control Manager', 7031, 'The Luna Price Sync service terminated unexpectedly.'], ['2026-06-01 07:40', 'Error', 'Kerberos', 4, 'The clock is wrong.']] })),
        table(['Level', 'It means'], ['1, 2', 'critical, error'], ['3', 'a warning'], ['4', 'only for information']),
        'Every event has a number, and people know the famous ones by heart, like bus lines:',
        table(['Number', 'What has happened'], ['7031', 'a service has crashed'], ['41', 'the machine went off without saying goodbye'], ['4625', 'somebody could not sign in'], ['4740', 'an account has been locked']),
      ),
      cli('The service `LunaSync` brings the prices to all branches. It does not start. `Start-Service` only says that it failed. The real reason is in the log **Application**. Find it, repair it, and start the service.', windows({
        oops: true,
        ...winOn('FS1', { files: { 'C:\\Luna\\sync.old.json': '{ "to": ["Cebu", "Iloilo", "Davao"] }\n' }, services: { LunaSync: { title: 'Luna Price Sync', on: false, breaks: 'The system cannot find the file specified.|C:\\Luna\\sync.json' } }, events: [['2026-06-01 02:10', 'Error', 'LunaSync', 1001, 'Could not read C:\\Luna\\sync.json. The service stops.', 'Application'], ['2026-05-30 17:20', 'Information', 'LunaSync', 1000, 'Prices sent to 3 branches.', 'Application']] }),
        goals: [['The service is running', '(Get-Service LunaSync).Status', '^Running$'], ['The branches are in the file', 'Get-Content C:\\Luna\\sync.json', 'Cebu.*Davao']],
        way: `Start-Service LunaSync
Get-WinEvent -FilterHashtable @{LogName='Application'; Level=2} | Format-List TimeCreated, Message
Get-ChildItem C:\\Luna
Copy-Item C:\\Luna\\sync.old.json C:\\Luna\\sync.json
Start-Service LunaSync
Get-Service LunaSync`,
      }), 'Format-List shows the whole message. In the table it is cut off, exactly where it gets interesting.'),
      note(
        'Everything from a list is text',
        'Lists from Excel come as CSV, and PowerShell reads them beautifully. Each line becomes a thing. But mind this trap:',
        pwsh(`Import-Csv C:\\Luna\\bread.csv
Import-Csv C:\\Luna\\bread.csv |
  Where-Object Price -gt 100
Import-Csv C:\\Luna\\bread.csv |
  Where-Object { [int]$_.Price -gt 100 }`, winOn('FS1')),
        'In a CSV, everything is **text**. And as a text, “4” comes after “100”, as in a dictionary. With `[int]` in front, it becomes a number. This mistake makes no noise. It only gives you the wrong answer.',
      ),
      askps(`Import-Csv C:\\Luna\\bread.csv |
  Sort-Object Price |
  Select-Object -First 1 -ExpandProperty Name`, 'ensaymada', ['pan de sal', 'ube cake'], 'The list says: pan de sal 4, ensaymada 35, ube cake 650. Sorted as texts, 35 comes first, because 3 comes before 4 and 6. The right way: `Sort-Object { [int]$_.Price }`.', winOn('FS1'), 'In the list: pan de sal 4, ensaymada 35, ube cake 650. What does it print?'),
      note(
        'First only pretend',
        'Nearly every command that changes something knows the switch `-WhatIf`. It says what it **would** do, and does nothing:',
        pwsh(`Get-ChildItem C:\\Logs |
  Where-Object LastWriteTime -lt (Get-Date).AddDays(-30) |
  Remove-Item -WhatIf`, winOn('FS1', { files: { 'C:\\Logs\\march.log': '2026-03-01 10:00|old', 'C:\\Logs\\april.log': '2026-04-11 10:00|old', 'C:\\Logs\\may.log': '2026-05-30 10:00|new' } })),
        'Read the list. If it is right, press the arrow up, and take away the last word. Whoever has ever deleted 40 mailboxes with one line will never do it differently again.',
      ),
      cli('The disk of FS1 is filling up with old logs. In `C:\\Logs`, delete everything that is older than 30 days. First with `-WhatIf`. The file `keep.txt` is old, too, but it has to stay: so only `*.log`.', windows({
        ...winOn('FS1', { files: { 'C:\\Logs\\march.log': `2026-03-01 10:00|${'x'.repeat(5200)}`, 'C:\\Logs\\april.log': `2026-04-11 10:00|${'x'.repeat(8100)}`, 'C:\\Logs\\may.log': `2026-05-30 10:00|${'x'.repeat(400)}`, 'C:\\Logs\\keep.txt': '2026-01-02 08:00|Do not delete. Kuya Boy' } }),
        goals: [['The old logs are gone', '(Get-ChildItem C:\\Logs -Filter *.log).Count', '^1$'], ['The young one is still there', 'Test-Path C:\\Logs\\may.log', '^True$'], ['And keep.txt', 'Test-Path C:\\Logs\\keep.txt', '^True$']],
        way: `Get-ChildItem C:\\Logs
Get-ChildItem C:\\Logs -Filter *.log | Where-Object LastWriteTime -lt (Get-Date).AddDays(-30) | Remove-Item -WhatIf
Get-ChildItem C:\\Logs -Filter *.log | Where-Object LastWriteTime -lt (Get-Date).AddDays(-30) | Remove-Item
Get-ChildItem C:\\Logs`,
      }), 'The date is a real date, not a text. So you can simply compare it with today minus 30 days. In bash you would have needed find for that.'),
      note(
        'Many at the same time',
        'You do not have to walk to 22 computers. `Invoke-Command` sends the curly brackets to all of them, and brings back the answers. Each one says where it comes from:',
        pwsh(`Invoke-Command -ComputerName FS1, DC1 {
  Get-Service Spooler
} | Select-Object PSComputerName, Status`, winOn('FS1', { machines: { DC1: { ip: '10.0.5.40', services: { Spooler: { title: 'Print Spooler', on: false } } } } })),
        'For a longer visit there is `Enter-PSSession DC1`. That is the ssh of Windows. By the way, real ssh is available for Windows Server, too.',
        'And why is the print service on DC1 off? Because a server that does not print does not need it. This service has had so many holes that one switches it off wherever one can.',
      ),
      note(
        'At night',
        'The timers of Windows are called **scheduled tasks**. A task has an action, a time, and somebody in whose name it runs:',
        pwsh(`$a = New-ScheduledTaskAction -Execute powershell.exe -Argument '-File C:\\Luna\\clean.ps1'
$t = New-ScheduledTaskTrigger -Daily -At 2am
Register-ScheduledTask -TaskName Clean -Action $a -Trigger $t -User SYSTEM
Get-ScheduledTaskInfo Clean`, winOn('FS1')),
        '**LastTaskResult** is the number that counts. 0: it was good. 267011: it has never run yet. Everything else: it has failed, and you are the only one who will ever look at it.',
      ),
      cli('The script `C:\\Luna\\clean.ps1` should run every day at 2 AM, as `SYSTEM`. Register it as a task with the name `Clean`. Then start it once by hand, to see whether it works.', windows({
        ...winOn('FS1', { files: { 'C:\\Luna\\clean.ps1': 'Get-ChildItem C:\\Logs -Filter *.log | Where-Object LastWriteTime -lt (Get-Date).AddDays(-30) | Remove-Item\n', 'C:\\Logs\\march.log': '2026-03-01 10:00|old' } }),
        goals: [['There is a task called Clean', '(Get-ScheduledTask Clean).State', '^Ready$'], ['It runs at 2 AM', '(Get-ScheduledTaskInfo Clean).NextRunTime', '2:00:00 AM'], ['It has already worked once', '(Get-ScheduledTaskInfo Clean).LastTaskResult', '^0$']],
        way: `$a = New-ScheduledTaskAction -Execute powershell.exe -Argument '-File C:\\Luna\\clean.ps1'
$t = New-ScheduledTaskTrigger -Daily -At 2am
Register-ScheduledTask -TaskName Clean -Action $a -Trigger $t -User SYSTEM
Start-ScheduledTask Clean
Get-ScheduledTaskInfo Clean
Get-ChildItem C:\\Logs`,
      }), 'The same rule as with cron: do not wait until 2 AM to find out that a path is wrong.'),
      note(
        'Click, or write?',
        'You can click all of this together in windows with many buttons. For one single server, that is even faster. But a click leaves no trace. Nobody can read it, nobody can repeat it, and on the 22nd computer you forget one.',
        key('What you have to do twice becomes a script. And things know their properties: do not cut texts, ask.'),
      ),
    ],
    ['Verb-Thing. Get only looks, -WhatIf only pretends.', 'The pipe passes on things with properties, not texts. Get-Member shows them.', 'Where-Object, Select-Object, Sort-Object, ForEach-Object with `$_`.', 'From a CSV, everything is text. `[int]` makes a number out of it.', 'The reason is in the event log. Format-List shows the whole sentence.', 'Scheduled tasks: action, trigger, and a look at LastTaskResult.'],
    [whichVerb, textOrNumber, pick('What does `$_` stand for?', ['The thing that is just coming through the pipe', 'The last error', 'The current folder', 'The name of the user'], 'Inside of the curly brackets of Where-Object and ForEach-Object.'), pick('`Remove-Item *.log -WhatIf`. What happens?', ['It only says which files it would delete', 'It asks for each file', 'It deletes, and writes a log', 'Nothing at all, that is a mistake'], 'The cheapest insurance in the whole Windows world.')],
  ),

  /* ----------------------------------------------------------------------------------------- 12 */
  lesson(
    'Everybody in one tree',
    'give forty people one account for everything, and rights that nobody has to hand out one by one',
    [
      note(
        'One list for all',
        'Forty people, 22 computers. If each computer had its own list of accounts, that would be 880 accounts. And on the last day of an employee, you would have to walk to 22 of them.',
        'In **Active Directory**, there is only one list. It lives on a server that is called **domain controller**, here DC1. All computers of the office belong to the domain `luna.example`, and ask there: is this Joy, and is that her password? Then Joy gets a kind of ticket, valid for some hours, and with it she opens her files, the printer, the accounting. She only signs in once.',
        sequence(['PC07', 'DC1', 'FS1'], [[0, 1, 'Joy, password'], [1, 0, 'a ticket', 'dash'], [0, 2, 'here is my ticket'], [2, 0, 'your files', 'dash']]),
        'If DC1 dies, nobody can work any more. That is why every office has **two** of them. They tell each other everything.',
      ),
      note(
        'A tree with folders',
        'The things in the directory lie in folders. They are called **organizational units**, OU:',
        raw('txt', `luna.example
├─ Staff
│  ├─ Sales     Joy, Marco
│  ├─ Bakery    Lia
│  └─ Office    Ana, Ben
├─ Groups       G-Sales, G-Bakery
└─ Computers    PC01 to PC22`),
        table(['', 'What it is for'], ['**OU**', 'where somebody **is**. Everybody is in exactly one. Rules for desktops and passwords hang on it'], ['**Group**', 'what somebody **may** do. Everybody is in many of them']),
        'So Joy lies in the folder Sales, and is a member of the groups for the prices, for the printer on the second floor, and for the parking lot.',
      ),
      sort('OU or group?', { 'OU': ['All computers of the sales department get the same background picture', 'The branch manager of Cebu may reset passwords for his people only'], 'Group': ['Six people from three departments may read the folder Recipes', 'Joy gets the right to print in color'] }, 'What a rule should apply to: OU. Who may do something: group. As soon as people come from different departments, it can only be a group.'),
      note(
        'Look around',
        pwsh(`Get-ADUser -Filter "Department -eq 'Sales'" |
  Select-Object Name, Enabled
Get-ADUser joy -Properties Title, LastLogonDate |
  Format-List Name, Title, LastLogonDate
Get-ADPrincipalGroupMembership joy |
  Select-Object Name`, winOn('DC1', { ad: AD })),
        'By default, you only get the ten most important properties. Everything else you have to ask for by name, with `-Properties`. That is why beginners believe that nobody has a department.',
      ),
      cli('Marco Uy starts in Sales today, sign-in name `marco`. Create his account in the OU Sales, switched on, and put him into the group `G-Sales`. The path is `OU=Sales,OU=Staff,DC=luna,DC=example`.', windows({
        ...winOn('DC1', { ad: AD }),
        goals: [['Marco exists, and is switched on', '(Get-ADUser marco).Enabled', '^True$'], ['He lies in the right folder', '(Get-ADUser marco).DistinguishedName', 'OU=Sales,OU=Staff,DC=luna,DC=example$'], ['He belongs to Sales', '(Get-ADGroupMember G-Sales).SamAccountName', '^marco$']],
        way: `$pw = Read-Host 'Password' -AsSecureString
New-ADUser -Name 'Marco Uy' -GivenName Marco -Surname Uy -SamAccountName marco -Department Sales -Path 'OU=Sales,OU=Staff,DC=luna,DC=example' -AccountPassword $pw -ChangePasswordAtLogon $true -Enabled $true
Add-ADGroupMember G-Sales -Members marco
Get-ADUser marco
Get-ADGroupMember G-Sales | Select-Object Name`,
      }), 'With ChangePasswordAtLogon, he has to choose his own on the first day. So you never know the passwords of your people, and that is how it should be.'),
      note('Who may do what?', agdlp),
      note(
        'Two groups in between',
        'You could write Joy directly onto the folder. In three years, 200 folders would have 40 names each, and nobody would understand it any more. So one puts **two groups** in between:',
        table(['Letter', 'It stands for'], ['**A**', 'the **account**: Joy'], ['**G**', 'a **global** group: what she is. `G-Sales`'], ['**DL**', 'a **domain local** group: what one may do there. `DL-Prices-Change`'], ['**P**', 'the **permission** on the folder']),
        'A in G, G in DL, DL gets the P. When somebody new comes, you touch only G. When there is a new folder, you touch only DL. And the name of the group says what it does, without anybody having to look it up.',
      ),
      cli('There is a new share **Recipes** in C:\\Recipes. Create the group `DL-Recipes-Read` (scope DomainLocal, in OU=Groups), put `G-Bakery` into it, and share the folder, so that this group may only **read**.', windows({
        ...winOn('DC1', { ad: AD, files: { 'C:\\Recipes\\ube.txt': 'secret\n' } }),
        goals: [['The group is there, with the right scope', '(Get-ADGroup DL-Recipes-Read).GroupScope', '^DomainLocal$'], ['The bakers are in it, through their group', '(Get-ADGroupMember DL-Recipes-Read).Name', '^G-Bakery$'], ['The share gives it the right to read', 'Get-SmbShareAccess Recipes | Where-Object AccountName -like "*DL-Recipes-Read" | Select-Object -ExpandProperty AccessRight', '^Read$']],
        way: `New-ADGroup -Name DL-Recipes-Read -GroupScope DomainLocal -Path 'OU=Groups,DC=luna,DC=example'
Add-ADGroupMember DL-Recipes-Read -Members G-Bakery
Get-ADGroupMember DL-Recipes-Read -Recursive | Select-Object Name
New-SmbShare -Name Recipes -Path C:\\Recipes -ReadAccess 'LUNA\\DL-Recipes-Read'
Get-SmbShareAccess Recipes`,
      }), 'With -Recursive you see the people behind the groups. That answers the question of the owner: “Who can actually read this?”'),
      note(
        'Rules for everybody',
        'Every computer should lock itself after ten minutes. You do not walk around for that. With **Group Policy**, GPO, you write a rule once, hang it onto an OU, and all computers in it fetch it, about every 90 minutes.',
        'What if two rules contradict each other? They are applied one after the other, and the **last** one wins:',
        steps('the **local** rules of the computer', 'the rules of the **site**', 'the rules of the **domain**', 'the rules of the **OU**, from the outside to the inside'),
        'So whoever is closest wins. `gpupdate /force` fetches everything at once, and `gpresult /r` says which rules really count on this computer. That is the first command when somebody says: “It does not work for **me**.”',
      ),
      pick('The domain says: lock the screen after 10 minutes. The OU Bakery says: after 60 minutes, because nobody has clean hands there. What counts for a computer in the OU Bakery?', ['60 minutes', '10 minutes', 'The local setting', 'Both, so 35 minutes'], 'The OU comes last, so it wins. If the domain really insists, it can mark its rule as “enforced”.'),
      note(
        'Twenty new people',
        'In November, twenty helpers come for Christmas. The office sends a list from Excel. Nobody clicks twenty accounts together:',
        raw('ps1', `$pw = Read-Host 'Password' -AsSecureString
Import-Csv C:\\Luna\\new.csv | ForEach-Object {
  New-ADUser \`
    -Name "$($_.First) $($_.Last)" \`
    -SamAccountName $_.Login \`
    -Department $_.Dept \`
    -Path "OU=$($_.Dept),OU=Staff,DC=luna,DC=example" \`
    -AccountPassword $pw \`
    -AccountExpirationDate '2027-01-07' \`
    -Enabled $true
}`),
        '`$_` is one line of the list. In a text with double quotes, a property needs the bracket: `$($_.First)`. And look at the last but one line: the accounts **end by themselves** on January 7. Nobody has to think of it.',
      ),
      cli('The list is in `C:\\Luna\\new.csv`, with the columns Login, First, Last, Dept. Create all three accounts, each in the OU of its department, switched on. Look at the list first.', windows({
        ...winOn('DC1', { ad: AD, files: { 'C:\\Luna\\new.csv': 'Login,First,Last,Dept\ngrace,Grace,Lim,Bakery\npaolo,Paolo,Tan,Sales\ndina,Dina,Lopez,Bakery\n' } }),
        goals: [['Three new accounts', "(Get-ADUser -Filter * | Where-Object SamAccountName -in 'grace','paolo','dina').Count", '^3$'], ['All of them switched on', "(Get-ADUser -Filter * | Where-Object SamAccountName -in 'grace','paolo','dina' | Where-Object Enabled).Count", '^3$'], ['Grace lies in the OU Bakery', '(Get-ADUser grace).DistinguishedName', 'OU=Bakery,OU=Staff'], ['Paolo lies in the OU Sales', '(Get-ADUser paolo).DistinguishedName', 'OU=Sales,OU=Staff']],
        way: `Import-Csv C:\\Luna\\new.csv
$pw = Read-Host 'Password' -AsSecureString
Import-Csv C:\\Luna\\new.csv | ForEach-Object { New-ADUser -Name "$($_.First) $($_.Last)" -SamAccountName $_.Login -Department $_.Dept -Path "OU=$($_.Dept),OU=Staff,DC=luna,DC=example" -AccountPassword $pw -ChangePasswordAtLogon $true -Enabled $true }
Get-ADUser -Filter * | Select-Object Name, Enabled, DistinguishedName`,
      }), 'Three, or three hundred: the same line. And with -WhatIf at the end of New-ADUser, you could have tried it first.'),
      note(
        'The most frequent call',
        '“I cannot get in!” After some wrong passwords, the account is **locked**, so that nobody can guess for ever.',
        pwsh(`Search-ADAccount -LockedOut | Select-Object Name
Unlock-ADAccount ben
Search-ADAccount -LockedOut`, winOn('DC1', { ad: { ...AD, users: { ...AD.users, ben: { ...AD.users.ben!, locked: true } } } })),
        'If the same person calls three times in one day, do not simply unlock. Ask: did you change your password recently? Then somewhere an old one is still trying: on his phone, in a printer, in a program on another computer. The event **4740** on the domain controller names the machine.',
      ),
      cli('Two calls. **Ben** is locked out, his password is right. **Lia** has forgotten hers. Unlock Ben. Give Lia a new password, which she has to change at the next sign-in.', windows({
        ...winOn('DC1', { ad: { ...AD, users: { ...AD.users, ben: { ...AD.users.ben!, locked: true } } } }),
        goals: [['Nobody is locked any more', '@(Search-ADAccount -LockedOut).Count', '^0$'], ['Lia has to choose a new password', '(Get-ADUser lia -Properties PasswordExpired).PasswordExpired', '^True$']],
        way: `Search-ADAccount -LockedOut
Unlock-ADAccount ben
$pw = Read-Host 'New password' -AsSecureString
Set-ADAccountPassword lia -Reset -NewPassword $pw
Set-ADUser lia -ChangePasswordAtLogon $true
Search-ADAccount -LockedOut`,
      }), 'And before you give anybody a new password by phone: call back, at the number that you know. “I am Lia, and I have forgotten my password” is the oldest trick of all.'),
      note(
        'The last day, again',
        'You know the list from Linux. Here it is even shorter, because there is only **one** account. Do not delete it: with it, the number dies, and with the number all rights.',
        steps('`Disable-ADAccount`, at the end of the last working day', 'Take him out of all groups, and write down which ones they were', 'Move him to an OU called Left', 'After 90 days: delete'),
        'And once a month, you look for those that everybody has forgotten: `Search-ADAccount -AccountInactive -TimeSpan 90 -UsersOnly`. The intern from last summer is always among them.',
      ),
      cli('Find all people who have not signed in for more than 90 days, and switch their accounts off. First look, then `-WhatIf`, then for real. The others have to keep working.', windows({
        ...winOn('DC1', { ad: { ...AD, users: { ...AD.users, boy: { name: 'Boy Ramos', ou: 'Staff/Office', dept: 'Office', last: '2026-01-12 17:58' }, intern: { name: 'Summer Intern', ou: 'Staff/Office', dept: 'Office', last: '2025-06-27 16:00' } } } }),
        goals: [['Boy is switched off', '(Get-ADUser boy).Enabled', '^False$'], ['So is the intern', '(Get-ADUser intern).Enabled', '^False$'], ['Joy, Ben and Lia still work', "(Get-ADUser -Filter * | Where-Object SamAccountName -in 'joy','ben','lia' | Where-Object Enabled).Count", '^3$']],
        way: `Search-ADAccount -AccountInactive -TimeSpan 90 -UsersOnly | Select-Object Name, LastLogonDate
Search-ADAccount -AccountInactive -TimeSpan 90 -UsersOnly | Disable-ADAccount -WhatIf
Search-ADAccount -AccountInactive -TimeSpan 90 -UsersOnly | Disable-ADAccount
Get-ADUser -Filter * | Select-Object Name, Enabled`,
      }), 'Switched off, not deleted. If somebody comes back from parental leave on Monday, it takes ten seconds.'),
      note(
        'The keys of the kingdom',
        'Whoever is in the group **Domain Admins** may do everything, on every computer, in every folder. Every burglar wants to get there. So:',
        list('As few people as possible. Two or three, with names', 'You have **two** accounts: `ana` for mails and the web, `ana-adm` only for this work', 'With ana-adm, you never sign in at a normal computer. What is typed there can be read there', 'The domain controllers get their updates first, and they do nothing else'),
        'Many companies have the same list in the cloud today. There it is called Microsoft **Entra ID**, and it signs you in to Teams and hundreds of websites. The ideas are the same: one account, groups, as little as possible.',
        key('People go into global groups, rights go to local groups, and rules hang on folders. Then nobody has to hand out anything one by one.'),
      ),
    ],
    ['One account for everything. It lives on the domain controllers, and there are two of them.', 'OU: where somebody is, and which rules apply. Group: what he may do.', 'A in G, G in DL, DL gets P.', 'Policies: local, site, domain, OU. The last one wins.', 'Three accounts or three hundred: Import-Csv and ForEach-Object.', 'Disable first, delete much later. And only two or three Domain Admins, with accounts of their own.'],
    [whichGroup, whichWins, pick('`Get-ADUser joy | Select-Object Department` shows an empty column, but Joy has a department. Why?', ['You have to ask for it with -Properties', 'You are not an administrator', 'It is a secret', 'She has to sign in first'], 'By default there are only about ten properties.'), pick('Ben is locked out for the third time today, and his password is right. What do you do?', ['Look for the device that keeps trying the old password', 'Unlock him every time', 'Give him a new account', 'Switch off the locking'], 'His old phone in the drawer, for example. Event 4740 tells you the name of the machine.')],
  ),
];
