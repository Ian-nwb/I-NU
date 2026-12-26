/**
 * Turns the project that `cap add android` generates into this app:
 * icon, splash color, permissions, version and signing.
 * Runs in the root of the project, right after `npx cap add android`.
 */
import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { BLUE } from '../src/ui/crest.ts';
import { iconVector } from './icon.mjs';

const main = 'android/app/src/main';
const { version } = JSON.parse(await readFile('package.json', 'utf8'));
const build = Number(process.env.GITHUB_RUN_NUMBER ?? 1);

/** Replaces text, and stops the build if a new Capacitor version has moved it. */
async function patch(file, pairs) {
  let text = await readFile(file, 'utf8');
  for (const [from, to] of pairs) {
    if (!text.includes(from)) throw new Error(`${file} does not contain: ${from}`);
    text = text.replace(from, () => to);
  }
  await writeFile(file, text);
}

await patch(`${main}/AndroidManifest.xml`, [
  ['<manifest xmlns:android="http://schemas.android.com/apk/res/android"', '<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools"'],
  [
    '<uses-permission android:name="android.permission.INTERNET" />',
    // Everything is inside the app, so it does not even ask for the internet.
    `<uses-permission android:name="android.permission.INTERNET" tools:node="remove" />
    <uses-permission android:name="android.permission.VIBRATE" />
    <!-- For the picture on the student ID. Android asks before the first one, and a phone without a camera is welcome too. -->
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />`,
  ],
  // The app says that nothing leaves the phone. A copy in somebody's cloud would be exactly that.
  ['android:allowBackup="true"', 'android:allowBackup="false"'],
]);

await patch('android/app/build.gradle', [
  ['versionCode 1\n', `versionCode ${build}\n`],
  ['versionName "1.0"', `versionName "${version}"`],
  [
    '    buildTypes {\n        release {\n            minifyEnabled true',
    `    signingConfigs {
        inu {
            storeFile file(System.getenv('KEYSTORE_FILE') ?: '../../mobile/testing.keystore')
            storePassword System.getenv('KEYSTORE_PASSWORD') ?: 'inuinu'
            keyAlias System.getenv('KEY_ALIAS') ?: 'inu'
            keyPassword System.getenv('KEY_PASSWORD') ?: 'inuinu'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.inu
            minifyEnabled false`,
  ],
]);

await patch(`${main}/res/values/styles.xml`, [
  [
    '<item name="android:background">@drawable/splash</item>',
    `<item name="windowSplashScreenBackground">${BLUE}</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/inu_icon</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>`,
  ],
  // Older phones show the window behind the status bar. White would look like a mistake.
  ['<item name="android:background">@null</item>', '<item name="android:background">@null</item>\n        <item name="android:windowBackground">@color/mat</item>'],
]);
await patch(`${main}/res/values/ic_launcher_background.xml`, [['#FFFFFF', BLUE]]);
await writeFile(`${main}/res/values/colors.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="mat">${BLUE}</color>\n</resources>\n`);
await writeFile(`${main}/res/drawable/inu_icon.xml`, iconVector());

// Certificates go to the gallery through a plugin of our own.
for (const f of ['MainActivity.java', 'PicturePlugin.java']) await writeFile(`${main}/java/com/centaim/university/${f}`, await readFile(`mobile/java/${f}`));

const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@drawable/inu_icon" />
</adaptive-icon>
`;
for (const name of ['ic_launcher', 'ic_launcher_round']) await writeFile(`${main}/res/mipmap-anydpi-v26/${name}.xml`, adaptive);

// The generated pictures are Capacitor's own logo. Android 8 and later only use the icon above.
for (const folder of await readdir(`${main}/res`)) {
  if (/^mipmap-(m|h|xh|xxh|xxxh)dpi$/.test(folder)) await rm(join(main, 'res', folder), { recursive: true });
  if (folder.startsWith('drawable')) {
    for (const f of await readdir(join(main, 'res', folder))) if (f === 'splash.png' || f.startsWith('ic_launcher')) await rm(join(main, 'res', folder, f));
  }
}
console.log(`Android project is ready: version ${version}, build ${build}`);
