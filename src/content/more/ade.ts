import { careful, further, key, list, match, note, order, pick, raw, table, type More } from '../types.ts';

export default {
  4: further([
    note(
      'The callbacks, in order',
      table(['Callback', 'The screen is', 'Good place to'], ['onCreate', 'being built', 'set up the views'], ['onStart', 'becoming visible', 'refresh what is shown'], ['onResume', 'in front, usable', 'start camera or sensors'], ['onPause', 'losing focus', 'pause video, save quickly'], ['onStop', 'hidden', 'release heavy things'], ['onDestroy', 'gone', 'final cleanup']),
      'They come in pairs. What you start in onResume, stop in onPause. What you take in onStart, give back in onStop. Following that rule prevents most battery and crash problems.',
    ),
    order('You open an app and then press home.', ['onCreate', 'onStart', 'onResume', 'onPause', 'onStop'], 'Up to the front, then out of sight.'),
    note(
      'Keeping what the user typed',
      raw('js', '// Jetpack Compose (Kotlin)\nvar name by rememberSaveable { mutableStateOf("") }'),
      list('a **ViewModel** survives rotation', '**rememberSaveable** also survives the system killing the app in the background', 'a **database** survives everything, including restarts'),
      careful('A plain variable in the screen is emptied when the phone is turned.'),
      key('Ask how long the value must live, then choose its home.'),
    ),
    pick('A half-written note must survive a restart of the phone. Where?', ['In a database or file', 'In a variable', 'In remember', 'In the screen title'], 'Only storage survives a restart.'),
  ]),

  8: further([
    note(
      'Sending data along',
      'A detail screen needs to know **which** item. Pass its number, not the whole object, and let the screen load it from the database. Then it is always up to date and nothing large travels between screens.',
      raw('js', '// Navigation in Compose (Kotlin)\nnavController.navigate("expense/$id")\n// ...\ncomposable("expense/{id}") { entry -> Detail(entry.arguments?.getString("id")) }'),
      'The **back stack** remembers where you were: going back removes the top screen.',
    ),
    pick('What should the list screen pass to the detail screen?', ['The id of the item', 'A screenshot', 'The whole database', 'The password'], 'Small and always current.'),
    note(
      'Intents and permissions',
      table(['Intent', 'Example'], ['explicit', 'open my own Settings screen'], ['implicit', 'ask any app to open a web address or share text']),
      list('ask for a permission **when** the user taps the feature', 'explain in one sentence why', 'work sensibly when the answer is no'),
      careful('An app that demands contacts at first launch is often uninstalled right there.'),
    ),
    pick('The user denies the camera. What should the app do?', ['Still work, and offer another way such as choosing a file', 'Crash', 'Ask again every second', 'Delete their data'], 'A no is a normal answer.'),
  ], match('Intent', { 'open the own detail screen': 'explicit', 'share a photo with any app': 'implicit' }, 'Do you name the target or only the action?')),

  13: further([
    note(
      'Versions',
      table(['Field', 'Who sees it', 'Rule'], ['versionCode', 'the store', 'a whole number that only goes up'], ['versionName', 'people', 'text like 1.4.2']),
      'An update is accepted only if it is signed with the same key and has a higher versionCode. That is what stops a stranger from replacing your app on someone’s phone.',
      careful('Back up the signing key and its password in two safe places. Without them you cannot update an app you distributed yourself.'),
    ),
    pick('versionCode 12 is installed. Which APK updates it?', ['versionCode 13, same key', 'versionCode 11, same key', 'versionCode 13, another key', 'versionCode 12, another name'], 'Higher number, same signature.'),
    note(
      'Before you hand it out',
      list('test the **release** build, not only the debug one', 'try a small and an old phone', 'try with no internet and with a slow one', 'remove test accounts, logs and keys', 'write what changed in plain words'),
      'Release builds shrink and rename code. Something that worked in debug can fail only there, which is why the last test must be of the exact file people get.',
      key('Test what you ship.'),
    ),
    order('Release an update.', ['Raise the versionCode', 'Build and sign the release', 'Test that exact file', 'Publish with notes'], 'Number, build, check, publish.'),
  ]),
} satisfies More;
