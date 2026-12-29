/** Mobile Programming: Dart and Flutter, from the first line to an app that you use every day. */
import { person } from '../three/looks.ts';
import { MO1A } from './mo1a.ts';
import { MO1B } from './mo1b.ts';
import { MO1C } from './mo1c.ts';
import { across, bar, btn, card, fab, field, phones, snack, tx } from './phone.ts';
import { fillraw, note, order, pick, project, raw, subject, table, value } from './types.ts';

export default subject(
  'mo1',
  {
    look: person('#e3ae86', '#7a3f9e', 'hijab', 'sweater', '#c98f0c', ['glasses'], 1),
    name: 'Ma’am Wigeta Ibon',
    about: 'Has two phones, one of each kind, and holds them next to each other all day. If a button is two pixels lower on one of them, she sees it from the other end of the room.',
    hello: 'Everything is a widget. The button, the space around the button, and, if you ask me, this classroom. We begin with a new language. You will like it. And then you save, and half a second later your phone looks different.',
  },
  [
    ...MO1A,
    ...MO1B,
    ...MO1C,

    project(
      'Sanay, a habit tracker',
      'A whole app, file by file. In the end you have nine files that you can copy and start on your own phone.',
      note(
        'What it can do',
        '**Sanay**: you are used to it. You write down what you want to do every day. One tap for today. The app counts how many days in a row you have done it, and it still knows tomorrow.',
        phones(
          ['The list', bar('Sanay'), card(across('between', tx('✓ Water'), tx('12', 'gray'))), card(across('between', tx('○ Read'), tx('3', 'gray'))), fab()],
          ['A new one', bar('Sanay'), field('Every day', 'I walk'), btn('Add')],
          ['Deleted', bar('Sanay'), card(across('between', tx('✓ Water'), tx('12', 'gray'))), snack('Read is gone. UNDO')],
        ),
        raw('txt', `lib/
  day.dart               counting days
  habit.dart             one habit
  habit_repository.dart  load, save
  habit_store.dart       rules, bell
  main.dart              start, theme
  habit_page.dart        the list
  habit_card.dart        one line
  add_habit.dart         the form
test/
  day_test.dart`, {}),
        'Create it with `flutter create sanay`, and add the packages: `flutter pub add material_ui provider shared_preferences`.',
      ),
      note(
        'What is a day in a row?',
        'Before you write anything, think with an example. Today is the 28th. Done were the 28th, 27th, 26th and the 24th. That makes **3**, because the 25th is missing.',
        'And if today is not done **yet**? It is only nine in the morning! Then the row of yesterday must still count. An app that shows a 0 every morning is deleted within a week.',
        table(['Done', 'Today', 'In a row'], ['26, 27, 28', '28', '3'], ['25, 26, 27', '28', '3, still'], ['25, 26', '28', '0, yesterday is missing'], ['nothing', '28', '0']),
      ),
      value('Done on the 20th, 21st, 23rd, 24th, 25th and 26th. Today is the 27th, and you have not done it yet. How many days in a row does the app show?', 4, 'Today is not over yet, so count from yesterday: 26, 25, 24, 23. The 22nd is missing.'),
      fillraw('The counting. Try it out with the main at the end, and then delete that main.', 'dart', `/// 2026-12-28: easy to compare, easy to save.
String dayKey(DateTime d) {
  String two(int n) => '$n'.[[padLeft|padRight|trim]](2, '0');
  return '\${d.year}-\${two(d.month)}-\${two(d.day)}';
}

DateTime dayBefore(DateTime d) => DateTime(d.year, d.month, d.day [[- 1|+ 1|* 1]]);

int streak(Set<String> done, DateTime today) {
  var day = done.contains(dayKey(today)) ? today : [[dayBefore(today)|today|DateTime(0)]];
  var count = 0;
  while (done.contains(dayKey(day))) {
    count++;
    day = dayBefore(day);
  }
  return count;
}

void main() {
  final today = DateTime(2027, 1, 1);
  print(dayKey(dayBefore(today)));
  print(streak({'2026-12-30', '2026-12-31'}, today));
  print(streak({'2026-12-30'}, today));
  print(streak({'2026-12-31', '2027-01-01'}, today));
}`, 'DateTime(2027, 1, 0) is the day before January 1st. Dart calculates that by itself, also over the end of the year.', { file: 'lib/day.dart', out: '2026-12-31\n2\n0\n2' }),
      fillraw('One habit. It never changes. Whoever ticks a day gets a new object.', 'dart', `import 'day.dart';

class Habit {
  const Habit({
    required this.id,
    required this.name,
    this.done = const {},
  });

  final int id;
  final String name;
  final Set<String> done;

  bool isDone(DateTime day) => done.[[contains|add|remove]](dayKey(day));

  Habit toggle(DateTime day) {
    final key = dayKey(day);
    final next = {...done};
    if (!next.remove(key)) next.[[add|remove|contains]](key);
    return Habit(id: id, name: name, done: next);
  }

  Map<String, Object?> toJson() => {
    'id': id,
    'name': name,
    'done': done.[[toList|toString|clear]](),
  };

  factory Habit.fromJson(Map<String, dynamic> json) => Habit(
    id: json['id'] as int,
    name: json['name'] as String,
    done: {...(json['done'] as List).cast<String>()},
  );
}`, 'remove gives back false if it was not in there, and then it is added. That is the whole switch. JSON knows no sets, so a list is saved.', { file: 'lib/habit.dart', style: true }),
      pick('Why does `toggle` give back a new Habit instead of changing the old one?', ['Undo works, and nobody is surprised by a change', 'Sets cannot be changed', 'It saves memory', 'Dart forbids changing objects'], 'The old object still exists, unchanged. Whoever still holds it, for example the undo button, has the old state.'),
      fillraw('Load and save. At the first start there is nothing yet.', 'dart', `import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import 'habit.dart';

class HabitRepository {
  final _prefs = SharedPreferencesAsync();

  Future<List<Habit>> load() async {
    final text = [[await|async|return]] _prefs.getString('habits');
    if (text == null) return [[[]|null|text]];
    return [
      for (final j in [[jsonDecode|jsonEncode|utf8]](text) as List)
        Habit.fromJson(j as Map<String, dynamic>),
    ];
  }

  Future<void> save(List<Habit> habits) =>
      _prefs.setString('habits', jsonEncode(habits));
}`, 'An empty list, not null: then the page needs no special case.', { file: 'lib/habit_repository.dart', style: true }),
      note(
        'Every change goes through one door',
        'Add, tick, delete, undo: four things that change the list. Every time, the bell has to ring, and it has to be saved. If you write that four times, you will forget it once. So all four go through **one** private function.',
        raw('dart', `void _change(List<Habit> next) {
  _habits = next;
  notifyListeners();
  _repository.save(next);
}`),
      ),
      fillraw('The store.', 'dart', `import 'package:flutter/foundation.dart';

import 'habit.dart';
import 'habit_repository.dart';

class HabitStore extends [[ChangeNotifier|HabitRepository|Habit]] {
  HabitStore(this._repository);

  final HabitRepository _repository;
  List<Habit> _habits = [];
  bool loading = true;

  List<Habit> get habits => List.unmodifiable(_habits);

  Future<void> load() async {
    _habits = await _repository.load();
    loading = false;
    [[notifyListeners|load|dispose]]();
  }

  void add(String name) {
    final id = DateTime.now().millisecondsSinceEpoch;
    _change([..._habits, Habit(id: id, name: name)]);
  }

  void toggle(Habit habit) => _change([
    for (final h in _habits)
      h.id == habit.id ? h.toggle(DateTime.now()) : [[h|habit|null]],
  ]);

  void remove(Habit habit) =>
      _change([for (final h in _habits) if (h.id [[!=|==]] habit.id) h]);

  void insert(int index, Habit habit) =>
      _change([..._habits]..insert(index, habit));

  void _change(List<Habit> next) {
    _habits = next;
    notifyListeners();
    _repository.save(next);
  }
}`, 'All others stay as they are, and when deleting, all others stay. The time in milliseconds is a good enough id for one phone.', { file: 'lib/habit_store.dart', style: true }),
      fillraw('The start: the store above everything, and a theme for day and night.', 'dart', `import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'habit_page.dart';
import 'habit_repository.dart';
import 'habit_store.dart';

void main() {
  runApp(
    ChangeNotifierProvider(
      create: (context) => HabitStore(HabitRepository())[[..load()|.load()|]],
      child: const SanayApp(),
    ),
  );
}

class SanayApp extends StatelessWidget {
  const SanayApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'Sanay',
    theme: ThemeData(
      colorScheme: .fromSeed(seedColor: Colors.teal),
    ),
    [[darkTheme|nightTheme|theme2]]: ThemeData(
      colorScheme: .fromSeed(
        seedColor: Colors.teal,
        brightness: .dark,
      ),
    ),
    home: const HabitPage(),
  );
}`, 'Two dots: begin to load, but hand over the store. With one dot you would hand over a Future<void>. Without anything, the wheel would turn forever.', { file: 'lib/main.dart', style: true }),
      fillraw('The page has three faces: loading, empty, list.', 'dart', `import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'add_habit.dart';
import 'habit_card.dart';
import 'habit_store.dart';

class HabitPage extends StatelessWidget {
  const HabitPage({super.key});

  @override
  Widget build(BuildContext context) {
    final store = context.[[watch|read|pop]]<HabitStore>();
    final habits = store.habits;
    return Scaffold(
      appBar: AppBar(title: const Text('Sanay')),
      body: store.loading
          ? const Center(child: CircularProgressIndicator())
          : habits.[[isEmpty|isNotEmpty|clear()]]
          ? const Center(child: Text('What do you want to do every day?'))
          : ListView.builder(
              padding: const .all(12),
              itemCount: habits.length,
              itemBuilder: (context, i) => HabitCard(
                key: ValueKey(habits[i].[[id|name|done]]),
                habit: habits[i],
                index: i,
              ),
            ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => showAddHabit(context),
        tooltip: 'New habit',
        child: const Icon(Icons.add),
      ),
    );
  }
}`, 'watch, because the page has to follow every change. The id as the key, because two habits may have the same name.', { file: 'lib/habit_page.dart', style: true }),
      fillraw('One line: tap to tick, swipe to delete, undo at the bottom.', 'dart', `import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'day.dart';
import 'habit.dart';
import 'habit_store.dart';

class HabitCard extends StatelessWidget {
  const HabitCard({super.key, required this.habit, required this.index});

  final Habit habit;
  final int index;

  @override
  Widget build(BuildContext context) {
    final store = context.read<HabitStore>();
    final colors = Theme.of(context).colorScheme;
    final today = DateTime.now();
    final done = habit.isDone(today);
    final days = streak(habit.done, today);
    return Dismissible(
      key: ValueKey(habit.id),
      onDismissed: (direction) {
        store.[[remove|toggle|insert]](habit);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('\${habit.name} deleted'),
            action: SnackBarAction(
              label: 'Undo',
              onPressed: () => store.[[insert(index, habit)|add(habit.name)|load()]],
            ),
          ),
        );
      },
      child: Card(
        clipBehavior: .antiAlias,
        child: InkWell(
          onTap: () => store.toggle(habit),
          child: [[AnimatedContainer|Container|AnimatedOpacity]](
            duration: const Duration(milliseconds: 250),
            color: done ? colors.primaryContainer : colors.surfaceContainerLow,
            padding: const .all(16),
            child: Row(
              children: [
                Icon(done ? Icons.check_circle : Icons.circle_outlined),
                const SizedBox(width: 12),
                Expanded(child: Text(habit.name)),
                if (days > 1) Text('$days days'),
              ],
            ),
          ),
        ),
      ),
    );
  }
}`, 'With add(habit.name) the habit would come back, but without its days, and at the end of the list. Imagine that after 200 days.', { file: 'lib/habit_card.dart', style: true }),
      fillraw('The form comes from below, and gives back a name.', 'dart', `import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'habit_store.dart';

Future<void> showAddHabit(BuildContext context) async {
  final name = await showModalBottomSheet<[[String|bool|HabitStore]]>(
    context: context,
    isScrollControlled: true,
    builder: (context) => const _AddForm(),
  );
  if (name == null || !context.mounted) return;
  context.read<HabitStore>().add(name);
}

class _AddForm extends StatefulWidget {
  const _AddForm();

  @override
  State<_AddForm> createState() => _AddFormState();
}

class _AddFormState extends State<_AddForm> {
  final form = GlobalKey<FormState>();
  final name = TextEditingController();

  @override
  void dispose() {
    name.[[dispose|clear|toString]]();
    super.dispose();
  }

  void save() {
    if (!form.currentState!.validate()) return;
    Navigator.pop(context, name.text.[[trim()|length|isEmpty]]);
  }

  @override
  Widget build(BuildContext context) => Padding(
    padding: .fromLTRB(
      16,
      16,
      16,
      16 + MediaQuery.viewInsetsOf(context).bottom,
    ),
    child: Form(
      key: form,
      child: Row(
        children: [
          Expanded(
            child: TextFormField(
              controller: name,
              autofocus: true,
              decoration: const InputDecoration(labelText: 'Every day I …'),
              validator: (t) => (t ?? '').trim().isEmpty ? 'Say what' : null,
              onFieldSubmitted: (_) => save(),
            ),
          ),
          const SizedBox(width: 12),
          FilledButton(onPressed: save, child: const Text('Add')),
        ],
      ),
    ),
  );
}`, '`viewInsetsOf(context).bottom` is the height of the keyboard. Without it, the form would sit behind the keyboard.', { file: 'lib/add_habit.dart', style: true }),
      fillraw('And one test for the thing that is easiest to get wrong.', 'dart', `import 'package:flutter_test/flutter_test.dart';
import 'package:sanay/day.dart';

void main() {
  final today = DateTime(2026, 12, 28);

  test('today is not done yet: yesterday still counts', () {
    final done = {'2026-12-26', '2026-12-27'};
    [[expect|test|print]](streak(done, today), [[2|3|0]]);
  });

  test('one day missing: begin again', () {
    final done = {'2026-12-25', '2026-12-26'};
    expect(streak(done, today), 0);
  });
}`, '26 and 27 are two days. If somebody “simplifies” the function in half a year, this test shouts.', { file: 'test/day_test.dart', style: true }),
      order('You tap a habit. What happens until it is saved?', ['InkWell calls store.toggle', 'toggle makes a new Habit with one day more', '_change puts in the new list', 'The bell rings, and the page is built anew', 'The card glides into its new color', 'You close the app, and tomorrow it is still there'], 'One way in, one way out. That is what makes the app easy to repair.'),
      note(
        'It is yours now',
        'Below every solved file there is a button to copy it. Put all of them into your project, and `flutter run`. Then use it for a week. After that you will know what is missing better than any teacher.',
        table(['Idea', 'What you need for it'], ['Sort by dragging', '`ReorderableListView`'], ['A calendar of the last month', '`GridView` and dayKey'], ['A color for every habit', 'one more field, also in the JSON'], ['Backup as a file', 'jsonEncode, and the package share_plus'], ['A reminder at 8 PM', 'notifications. They come in Advanced Mobile Programming']),
      ),
    ),
  ],
);
