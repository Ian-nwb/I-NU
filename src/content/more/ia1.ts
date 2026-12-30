import { careful, further, key, list, match, note, pick, sort, table, type More } from '../types.ts';

export default {
  1: further([
    note(
      'Words of risk',
      table(['Word', 'Meaning', 'Example'], ['asset', 'what has value', 'the grade database'], ['threat', 'what could harm it', 'a thief, a flood'], ['vulnerability', 'a weakness', 'an unpatched server'], ['control', 'a protection', 'updates, locks, backups']),
      '**Risk** grows with how likely it is and how much it would hurt. No system is completely safe; the job is to lower the important risks to a level the owner accepts.',
    ),
    match('Which word?', { 'weak password': 'vulnerability', 'a criminal': 'threat', 'customer records': 'asset', 'two-step login': 'control' }, 'Four basic terms.'),
    note(
      'Controls for each promise',
      table(['Promise', 'Controls'], ['confidentiality', 'access rights, encryption'], ['integrity', 'checks, signatures, history'], ['availability', 'backups, spare parts, capacity']),
      list('**prevent**: a lock', '**detect**: a log and an alert', '**recover**: a tested backup'),
      careful('Only preventing is not enough: assume that one day something gets through.'),
      key('Defense in depth: several layers, so one failure is not the end.'),
    ),
    pick('Ransomware encrypts the files. Which control saves you?', ['A backup kept offline and tested', 'A nicer wallpaper', 'A longer file name', 'A faster monitor'], 'It restores availability.'),
  ]),

  11: further([
    note(
      'Permission and scope',
      list('written permission from the owner', 'exactly which address may be tested', 'when, and whom to call if something breaks', 'test with test accounts and test data'),
      'ZAP’s **passive** scan only watches traffic that passes through it. The **active** scan sends attack-like requests and can create junk records or slow a site: run it on your own test copy.',
      careful('Scanning a site without permission is against the law, even if you “only looked”.'),
    ),
    sort('Passive or active?', { 'passive': ['reading response headers', 'noticing a cookie without a flag'], 'active': ['sending injection strings', 'trying many inputs in a form'] }, 'Watching versus sending.'),
    note(
      'Fixing typical findings',
      table(['Finding', 'Fix'], ['missing Content-Security-Policy', 'add the header'], ['cookie without HttpOnly', 'set HttpOnly, Secure, SameSite'], ['old library', 'update it'], ['error shows a stack trace', 'show a plain message, log the details']),
      list('confirm each finding: some are false alarms', 'fix by risk, not by order in the report', 'scan again to prove the fix'),
      key('A clean report is not proof of safety: scanners miss logic faults, such as seeing another user’s order.'),
    ),
    pick('Which fault will a scanner most likely miss?', ['User A can open user B’s invoice by changing a number', 'A missing header', 'An old server version', 'A cookie without Secure'], 'It does not know who may see what.'),
  ]),
} satisfies More;
