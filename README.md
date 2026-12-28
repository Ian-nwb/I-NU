# Ian-nwb University

**Why pay for college?** The whole BSIT-MWA experience for 0 pesos: enrollment, a bad ID picture, professors, labs, quizzes on a fourth sheet, exams on yellow pad, and a graduation on a stage. The jokes are a parody. The lessons are real.

An app for Android that also runs in the browser. It works completely offline and does not even ask for the internet permission. No account, no ads, no tracking.

![Six screens: the gate, the student ID, the campus, the notebooks of Year 1, a professor in front of the blackboard, a page about Git](docs/screens.webp)

> This game is made by Ian-nwb because the IT industry is dying.

## What is in it

| | |
| --- | --- |
| **Enrollment** | Five windows, an entrance exam that lets you skip what you know, and a bill over ₱0.00 |
| **Your ID** | With the camera of your phone, or a character that you build in 3D |
| **Your language** | Java by default. Or Python, TypeScript, C#, Go, PHP, Rust. Every note, task and exam changes with it, also later |
| **Classes** | Notes first, then questions, code to complete, code to repair. The app runs the code and shows what it prints |
| **Labs, quizzes, exams, a project** | New questions with every try. The best one counts, 60% passes |
| **A campus** | Four floors, four years, a guard, a cat, and what happens between the classes |
| **Certificates and a diploma** | One for every subject that you pass, and the big one at the end, as a picture that you can save and share |
| **The registrar** | Transcript, new ID picture, shifting, and a transfer code that carries your progress between phone and browser |

### Open now

| Year | Subject | What is in it |
| --- | --- | --- |
| 1 | **Fundamentals of Programming** | 12 classes, 4 labs, 3 quizzes, a midterm, a project and a final exam, in seven languages |
| 1 | **Introduction to Computing** | 11 classes, 2 labs, 2 quizzes, a midterm and a final exam |
| 1 | **Hardware, Software and Peripheral Installation** | 11 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam |
| 1 | **Intermediate Programming** | 12 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam, in seven languages |
| 1 | **Git and GitHub** | 13 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam |
| 1 | **Discrete Structures 1** | 13 classes, 2 labs, 2 quizzes, a midterm and a final exam |
| 1 | **Object-Oriented Programming** | 13 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam, in seven languages |
| 2 | **Data Structures and Algorithms** | 15 classes, 3 labs, 2 quizzes, a midterm, a project and a final exam, in seven languages |
| 2 | **Platform Technologies** | 12 classes, 2 labs, 2 quizzes, a midterm and a final exam |
| 2 | **Living in the IT Era** | 10 classes, 1 lab, 2 quizzes, a midterm and a final exam |
| 2 | **Information Management** | 12 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam |
| 2 | **Social and Professional Issues** | 12 classes, 1 lab, 2 quizzes, a midterm and a final exam |
| 2 | **Applications Development and Emerging Technologies** | 13 classes, 1 lab, 2 quizzes, a midterm, a project and a final exam |
| 2 | **Computer Organization and Architecture** | 12 classes, 2 labs, 2 quizzes, a midterm and a final exam |
| 2 | **Operating Systems** | 13 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam |
| 2 | **Database Systems** | 12 classes, 1 lab, 2 quizzes, a midterm, a project and a final exam |
| 2 | **Basic Networking** | 12 classes, 2 labs, 2 quizzes, a midterm and a final exam |
| 2 | **Web Systems and Technologies** | 13 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam |
| 2 | **Quantitative Methods** | 11 classes, 2 labs, 2 quizzes, a midterm and a final exam |
| 3 | **Multimedia Systems** | 14 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam |
| 3 | **Advanced Networking** | 14 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam |
| 3 | **Systems Integration and Architecture** | 13 classes, 1 lab, 2 quizzes, a midterm, a project and a final exam |
| 3 | **AI Prompt Engineering** | 13 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam |
| 3 | **Integrative Programming and Technologies** | 14 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam |
| 3 | **Project Management** | 12 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam |
| 3 | **Systems Analysis and Design** | 13 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam |
| 3 | **Information Assurance and Security** | 14 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam |
| 3 | **Introduction to Human-Computer Interaction** | 15 classes, 2 labs, 2 quizzes, a midterm, a project and a final exam |

The other 7 subjects are on the campus already, with syllabus and professor, and open one after the other. The capstone has no module: there you talk to [Ian](https://github.com/Ian-nwb#-connect-with-me).

## Install it

1. Download [**ian-nwb-university.apk**](https://github.com/Ian-nwb/Ian-nwb-University-/releases/latest/download/ian-nwb-university.apk) from the latest release.
2. Open the file on your phone and allow the installation.

A new version installs over the old one, and your progress stays. The newest build of every push is under **Actions**, **Android app**. You have to be logged in to GitHub for that.

If you publish a release with a new tag such as `v1.0.0`, the APK is built and attached to it.

**In the browser:** import the repository in Vercel. Everything is set in `vercel.json`. Progress stays in the local storage of the browser.

## Run it yourself

You need Node 24.

```sh
npm ci
npm run dev          # http://localhost:5173
npm test             # sits every exam, two hundred times
npm run build        # into dist/
npm run android      # makes the Android project in android/
npm run check:code   # compares every program with the real compilers that are on your computer
npm run check:shell  # types every command of the lessons into a real bash with a real Git, and compares
npm run check:look   # looks for pages that do not fit on a small phone. Needs Playwright, see scripts/check-look.mjs
```

## How it is built

| Folder | What is in there |
| --- | --- |
| `src/content` | Curriculum, classes, exams and scenes, as data |
| `src/lang` | A small language for the lessons: parser, type check, interpreter, and printers for seven real languages |
| `src/lang/unix` | A small Linux with a shell and a working Git, for the classes at the command line |
| `src/three` | The campus and its people, drawn with three.js |
| `src/ui` | React. The crest is in `crest.ts`, the look in `theme.css` |
| `src/state` | Progress, grades, transfer codes |
| `mobile` | Icon, permissions and signing for Android, and a robot that plays the finished app on a virtual phone |

**Write a class.** One program is enough for all seven languages:

```ts
fill('Three of them. The total should be 165.', 'price = 55\nqty = [[3|1]]\ntotal = price [[*|+]] qty\nprint "Total: {total}"', 'Price times how many.')
```

The first option in the double brackets is the right one. The tests run every other option, and complain if one of them gives the same answer.

**Your own signing key.** Without one, the APK is signed with the public testing key in `mobile/`. For a store or for real updates, make your own and put it into the secrets of the repository: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.

## The small print

A parody. Not connected with any real school. All professors and students are invented, and the crest is our own. The certificates and the diploma say so themselves: they are not academic credentials.

Fonts: Besley, Atkinson Hyperlegible and Kalam, SIL Open Font License. The music and all sounds were made for this app.
