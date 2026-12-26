/** Intermediate Programming, second half: dates, functions as values, generic code, tests, files, Git. */
import { by, careful, code, fill, fillraw, graph, int, key, lab, lesson, list, match, note, one, order, per, pick, project, raw, sort, steps, table, value } from './types.ts';

export const SECOND = [
  lesson(
    'Dates and times',
    'calculate with dates without falling into the holes that are waiting for you',
    [
      note(
        'It looks easy',
        'A day has 24 hours, a month has 30 days, a year has 365. Every single one of these is wrong at least sometimes.',
        list('Months have 28, 29, 30 or 31 days', 'A year is a leap year if it can be divided by 4. But not by 100. But by 400 it is one again', 'In many countries one day a year has 23 hours and one has 25', 'When it is Saturday in Manila, it is still Friday in New York'),
        code('fn leap(y: int) -> bool\n    return y % 4 == 0 and y % 100 != 0 or y % 400 == 0\n\nprint leap(2024)\nprint leap(2026)\nprint leap(1900)\nprint leap(2000)'),
        key('Never calculate with dates by hand. Take the library. This class shows you what it does, and where it still leaves you alone.'),
      ),
      fill('How many days does February have? It should print 28, then 29.', 'fn february(y: int) -> int\n    if y % 400 == 0\n        return [[29|28]]\n    if y % 100 == 0\n        return [[28|29]]\n    if y % 4 == 0\n        return 29\n    return 28\n\nprint february(1900)\nprint february(2000)', '1900 can be divided by 100, but not by 400: a normal year. 2000 can be divided by 400: a leap year. Programs that forgot this broke on February 29, 2000.'),
      note(
        'With the library',
        'How many days are there from January 31 to the exam on March 16? Which weekday is that? And what is one month after January 31?',
        by({
          java: [raw('java', `LocalDate start = LocalDate.of(2026, 1, 31);
LocalDate exam = LocalDate.parse("2026-03-16");
System.out.println(ChronoUnit.DAYS.between(start, exam));
System.out.println(exam.getDayOfWeek());
System.out.println(start.plusMonths(1));`, { out: '44\nMONDAY\n2026-02-28' }), 'All of it lives in `java.time`. `LocalDate` is a day, `LocalTime` a time, `LocalDateTime` both, `Instant` a moment in the whole world. Keep away from the old `Date` and `Calendar`. There, January is month 0.', careful('These objects never change. `start.plusMonths(1);` alone does nothing. You have to take what comes back.')],
          py: [raw('py', `from datetime import date, timedelta

start = date(2026, 1, 31)
exam = date.fromisoformat("2026-03-16")
print((exam - start).days)
print(exam.strftime("%A"))
print(start + timedelta(days=30))`, { out: '44\nMonday\n2026-03-02' }), 'Subtract two dates and you get a `timedelta`. There is no `timedelta(months=1)`, because nobody knows how long a month is. Python makes you decide.'],
          ts: [raw('ts', `const DAY = 24 * 60 * 60 * 1000;
const start = new Date("2026-01-31T00:00:00Z");
const exam = new Date("2026-03-16T00:00:00Z");
console.log((exam.getTime() - start.getTime()) / DAY);
console.log(exam.toLocaleDateString("en", { weekday: "long", timeZone: "UTC" }));
console.log(new Date(start.getTime() + 30 * DAY).toISOString().slice(0, 10));`, { out: '44\nMonday\n2026-03-02' }), 'A `Date` in JavaScript is a number: the milliseconds since January 1, 1970.', careful('`new Date(2026, 1, 31)` is not January 31. Months begin at 0 there, so it is February 31, and that becomes March 3. This was copied from Java in 1995, in ten days, and we live with it.'), 'The successor is called `Temporal` and does it right. If your browser or your Node already has it, use it.'],
          cs: [raw('cs', `var start = new DateOnly(2026, 1, 31);
var exam = new DateOnly(2026, 3, 16);
Console.WriteLine(exam.DayNumber - start.DayNumber);
Console.WriteLine(exam.DayOfWeek);
Console.WriteLine(start.AddMonths(1).ToString("yyyy-MM-dd"));`, { out: '44\nMonday\n2026-02-28' }), '`DateOnly` is a day, `TimeOnly` a time, `DateTimeOffset` a moment together with its time zone. In the pattern, `MM` is the month and `mm` are the minutes.', careful('These objects never change. `start.AddMonths(1);` alone does nothing. You have to take what comes back.')],
          go: [raw('go', `start := time.Date(2026, 1, 31, 0, 0, 0, 0, time.UTC)
exam, _ := time.Parse("2006-01-02", "2026-03-16")
fmt.Println(exam.Sub(start).Hours() / 24)
fmt.Println(exam.Weekday())
fmt.Println(start.AddDate(0, 1, 0).Format("2006-01-02"))`, { out: '44\nMonday\n2026-03-03' }), 'What is 2006? Go has no `YYYY-MM-DD`. You write down **an example date**, always the same one: January 2, 3:04:05 p.m., 2006. In numbers that is 1, 2, 3, 4, 5, 6.'],
          php: [raw('php', `$start = new DateTimeImmutable("2026-01-31");
$exam = new DateTimeImmutable("2026-03-16");
echo $start->diff($exam)->days, "\\n";
echo $exam->format("l"), "\\n";
echo $start->modify("+1 month")->format("Y-m-d"), "\\n";`, { out: '44\nMonday\n2026-03-03' }), 'Take `DateTimeImmutable`, not `DateTime`. The old one changes itself when you calculate with it, and then the start is suddenly in March, too.'],
          rust: ['Rust only brings clocks and durations. For calendars people take a crate, mostly `chrono` or `jiff`:', raw('txt', `let start = NaiveDate::from_ymd_opt(2026, 1, 31).unwrap();
let exam = NaiveDate::parse_from_str("2026-03-16", "%Y-%m-%d")?;
println!("{}", (exam - start).num_days());   // 44
println!("{}", exam.format("%A"));           // Monday`), 'What these crates do inside is not magic. They count the days since a fixed day:', raw('rust', `fn days(y: i64, m: i64, d: i64) -> i64 {
    // The year starts in March here, so that February with its moods comes last.
    let y = if m <= 2 { y - 1 } else { y };
    let in_year = (153 * ((m + 9) % 12) + 2) / 5 + d - 1;
    y * 365 + y / 4 - y / 100 + y / 400 + in_year
}

fn main() {
    println!("{}", days(2026, 3, 16) - days(2026, 1, 31));
}`, { out: '44' })],
        }),
      ),
      note(
        'What is one month later?',
        'January 31 plus one month. There is no February 31. So what is right?',
        table(['Answer', 'Who does it'], ['February 28', 'Java, C#, most databases'], ['March 3', 'Go, PHP, JavaScript'], ['“I will not tell you”', 'Python']),
        'Nobody is wrong. It is not a question for a programmer at all, but for the **contract**. If the rent is due “monthly”, somebody has to write down what that means at the end of January.',
      ),
      pick('A loan started on January 31 and is due every month. What do you do about February?', ['Ask what the contract says, and write a test for it', 'Take what the library gives you, it knows best', 'Always add 30 days', 'Skip February'], 'With 30 days each you are five days off after a year, and somebody pays interest for that.'),
      note(
        'Writing a date down',
        '03/04/2026. In Manila, many read April 3 or March 4, depending on where they went to school. In the USA it is March 4, in Europe April 3.',
        'There is a standard, **ISO 8601**: `2026-04-03`. Year, month, day, from big to small, always with zeros. And it has a wonderful side effect: sorted as a **text**, the dates are in the right order.',
        table(['ISO, sorted as text', 'American, sorted as text'], ['2025-12-24', '02/14/2026'], ['2026-02-14', '11/02/2026'], ['2026-11-02', '12/24/2025']),
        'So: ISO in files, databases, file names and between programs. “April 3, 2026” only on the screen, for people.',
      ),
      order('File names. Which order do they have when they are sorted as text?', ['log-2025-12-31.txt', 'log-2026-01-09.txt', 'log-2026-01-10.txt', 'log-2026-02-01.txt'], 'Without the zeros, 2026-1-10 would come before 2026-1-9.'),
      pick('Which file name will still be in the right place in five years?', ['`~2026-03-05-minutes.txt`', '`~5-3-26-minutes.txt`', '`~march5.txt`', '`~minutes-final-final2.txt`'], 'Big to small, with zeros. Sorting works by itself.'),
      note(
        'A moment, and what the clock on the wall says',
        'The Philippines is eight hours ahead of **UTC**, the time that the whole world agrees on. It does not change in summer, which is a gift that you will only appreciate when you work for a client in the USA.',
        table(['The same moment', ''], ['UTC', '2026-06-12T00:00:00Z'], ['Manila', '2026-06-12T08:00:00+08:00'], ['New York', '2026-06-11T20:00:00-04:00']),
        key('Save moments in UTC. Convert them only when a person looks at them.'),
        'And think about whether it is a moment at all. A **birthday** is a day, not a moment. If you save it as midnight in Manila, then in New York somebody is suddenly born one day earlier.',
      ),
      value('A server writes `~2026-06-12T14:30:00Z`. How many o’clock is it in Manila? Only the hour, from 0 to 23.', 22, '14 + 8 = 22. Half past ten in the evening.'),
      sort('A day, or a moment?', { 'Only a day': ['Birthday', 'Independence Day', 'Due date of a library book'], 'A moment': ['When somebody logged in', 'When a payment arrived', 'The start of an online exam'] }, 'If it matters whether it was one minute earlier, it is a moment.'),
      note(
        'Measuring how long it takes',
        'For this there is a second kind of clock. The normal one can jump: it is corrected over the internet, or by somebody who plays with the settings. The other one only counts forward.',
        by({
          java: [raw('java', `long t = System.nanoTime();
work();
System.out.println((System.nanoTime() - t) / 1_000_000 + " ms");`)],
          py: [raw('py', `import time

t = time.perf_counter()
work()
print(f"{(time.perf_counter() - t) * 1000:.0f} ms")`)],
          ts: [raw('ts', `const t = performance.now();
work();
console.log(\`\${Math.round(performance.now() - t)} ms\`);`)],
          cs: [raw('cs', `var t = System.Diagnostics.Stopwatch.StartNew();
Work();
Console.WriteLine($"{t.ElapsedMilliseconds} ms");`)],
          go: [raw('go', `t := time.Now()
work()
fmt.Println(time.Since(t))`), 'In Go, `time.Now()` carries both clocks, and `Since` takes the right one.'],
          php: [raw('php', `$t = hrtime(true);
work();
echo round((hrtime(true) - $t) / 1e6), " ms\\n";`)],
          rust: [raw('rust', `let t = std::time::Instant::now();
work();
println!("{} ms", t.elapsed().as_millis());`)],
        }),
      ),
    ],
    ['Never calculate with dates by hand. The library knows the leap years.', '“One month later” is a question for the contract, not for the code.', 'Write dates as `~2026-04-03`. Then they sort themselves.', 'Save moments in UTC, show them in local time. Manila is UTC+8.', 'A birthday is a day, not a moment.'],
    [
      (r) => {
        const h = int(r, 0, 23);
        return value(`It is ${String(h).padStart(2, '0')}:00 UTC. How many o’clock is it in Manila? Only the hour, from 0 to 23.`, (h + 8) % 24, h + 8 > 23 ? `${h} + 8 = ${h + 8}, minus 24. In Manila it is already the next day.` : `${h} + 8 = ${h + 8}.`);
      },
      (r) => {
        const y = one(r, [1900, 2000, 2024, 2026, 2028, 2100, 2400]);
        const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
        return pick(`Is ${y} a leap year?`, [leap ? 'Yes' : 'No', leap ? 'No' : 'Yes'], y % 400 === 0 ? 'It can be divided by 400.' : y % 100 === 0 ? 'It can be divided by 100, but not by 400.' : leap ? 'It can be divided by 4 and not by 100.' : 'It cannot be divided by 4.');
      },
      pick('Where do you convert UTC into local time?', ['When a person looks at it', 'When it is saved', 'In every calculation', 'Never'], 'One truth in the database, many clocks on the walls.'),
    ],
  ),

  lesson(
    '{fns} as values',
    'put a piece of behavior into a variable, and hand it to somebody who uses it',
    [
      note(
        'A recipe in your pocket',
        'So far variables held numbers and texts. They can also hold **something to do**. Such a small {fn} without a name is called a **lambda**.',
        by({
          java: [raw('java', `IntBinaryOperator add = (a, b) -> a + b;
Function<String, String> loud = s -> s.toUpperCase() + "!";
System.out.println(add.applyAsInt(3, 4));
System.out.println(loud.apply("hoy"));`, { out: '7\nHOY!' }), 'Left of the arrow: what goes in. Right of it: what comes out. The type in front, like `Function<String, String>`, is an interface with exactly one method.'],
          py: [raw('py', `add = lambda a, b: a + b
loud = lambda s: s.upper() + "!"
print(add(3, 4))
print(loud("hoy"))`, { out: '7\nHOY!' }), 'A lambda is one single expression. For more than that write a normal `def`. You can hand it over just the same, without the brackets: `sorted(names, key=len)`.'],
          ts: [raw('ts', `const add = (a: number, b: number) => a + b;
const loud = (s: string) => s.toUpperCase() + "!";
console.log(add(3, 4));
console.log(loud("hoy"));`, { out: '7\nHOY!' }), 'Left of the arrow: what goes in. Right of it: what comes out. You will write thousands of these, because every button on a web page wants one.'],
          cs: [raw('cs', `Func<int, int, int> add = (a, b) => a + b;
Func<string, string> loud = s => s.ToUpper() + "!";
Console.WriteLine(add(3, 4));
Console.WriteLine(loud("hoy"));`, { out: '7\nHOY!' }), 'In `Func<int, int, int>` the last type is what comes out. If nothing comes out, it is called `Action`.'],
          go: [raw('go', `add := func(a, b int) int { return a + b }
loud := func(s string) string { return strings.ToUpper(s) + "!" }
fmt.Println(add(3, 4))
fmt.Println(loud("hoy"))`, { out: '7\nHOY!' }), 'Go has no short form with an arrow. You leave out the name, that is all.'],
          php: [raw('php', `$add = fn($a, $b) => $a + $b;
$loud = fn($s) => strtoupper($s) . "!";
echo $add(3, 4), "\\n";
echo $loud("hoy"), "\\n";`, { out: '7\nHOY!' }), 'Left of the arrow: what goes in. Right of it: what comes out.'],
          rust: [raw('rust', `let add = |a: i64, b: i64| a + b;
let loud = |s: &str| s.to_uppercase() + "!";
println!("{}", add(3, 4));
println!("{}", loud("hoy"));`, { out: '7\nHOY!' }), 'What goes in stands between two lines. Rust calls it a **closure**.'],
        }),
      ),
      note(
        'Filter, map, reduce',
        'Three things are done with lists all day long. Each one has a name, and to each one you hand over what exactly is to be done.',
        table(['Name', 'What it does', 'Example'], ['**filter**', 'keeps some of them', 'only those who passed'], ['**map**', 'makes something new out of each one', 'two bonus points for everybody'], ['**reduce**', 'makes one thing out of all', 'the sum']),
        by({
          java: [raw('java', `List<Integer> grades = List.of(88, 45, 91, 60);
List<Integer> better = grades.stream()
    .filter(g -> g >= 60)
    .map(g -> g + 2)
    .toList();
int sum = better.stream().reduce(0, (a, b) -> a + b);
System.out.println(better);
System.out.println(sum);`, { out: '[90, 93, 62]\n245' }), 'That is a **stream**: the numbers flow through the stations, one after the other. Without something like `toList()` at the end, nothing flows at all.'],
          py: [raw('py', `grades = [88, 45, 91, 60]
better = [g + 2 for g in grades if g >= 60]
print(better)
print(sum(better))`, { out: '[90, 93, 62]\n245' }), 'Python has `filter` and `map`, too, but everybody writes this instead: a **list comprehension**. Read it from the middle: for each `g` in grades, if it passed, `g + 2`.'],
          ts: [raw('ts', `const grades = [88, 45, 91, 60];
const better = grades.filter((g) => g >= 60).map((g) => g + 2);
const sum = better.reduce((a, b) => a + b, 0);
console.log(better.join(" "));
console.log(sum);`, { out: '90 93 62\n245' }), 'The `0` at the end is where the sum starts. Forget it, and an empty list crashes.'],
          cs: [raw('cs', `int[] grades = { 88, 45, 91, 60 };
var better = grades.Where(g => g >= 60).Select(g => g + 2).ToList();
Console.WriteLine(string.Join(" ", better));
Console.WriteLine(better.Sum());`, { out: '90 93 62\n245' }), 'C# has other names, taken from databases: `Where` is filter, `Select` is map, `Aggregate` is reduce. All of it together is called **LINQ**.'],
          go: ['Go has none of the three. On purpose: a loop is just as good, says Go, and everybody understands it.', raw('go', `grades := []int{88, 45, 91, 60}
better := []int{}
sum := 0
for _, g := range grades {
    if g >= 60 {
        better = append(better, g+2)
        sum += g + 2
    }
}
fmt.Println(better)
fmt.Println(sum)`, { out: '[90 93 62]\n245' }), 'In the next class you will build a `Filter` of your own that works for every type.'],
          php: [raw('php', `$grades = [88, 45, 91, 60];
$better = array_map(fn($g) => $g + 2, array_filter($grades, fn($g) => $g >= 60));
echo implode(" ", $better), "\\n";
echo array_sum($better), "\\n";`, { out: '90 93 62\n245' }), careful('In `array_map` the {fn} comes first, in `array_filter` it comes second. Nobody can remember that. Everybody looks it up.')],
          rust: [raw('rust', `let grades = [88, 45, 91, 60];
let better: Vec<i64> = grades.iter().filter(|g| **g >= 60).map(|g| g + 2).collect();
let sum: i64 = better.iter().sum();
println!("{better:?}");
println!("{sum}");`, { out: '[90, 93, 62]\n245' }), 'Without `collect` at the end nothing happens at all. The stations only work when somebody waits at the end. The two stars are there because `filter` only gets a look at a look at the number.'],
        }),
      ),
      pick('3, 8, 5, 12. Keep only those greater than 4, then multiply each by 10. What comes out?', ['80, 50, 120', '30, 80, 50, 120', '250', '8, 5, 12'], 'filter: 8, 5, 12. map: 80, 50, 120. The order stays.'),
      value('And now reduce that with plus: 80, 50, 120.', 250, 'One number out of all of them.'),
      match('Which one do you need?', { 'Only the open orders': 'filter', 'The name of every customer in capitals': 'map', 'The total of the month': 'reduce', 'The open orders, but only their numbers': 'filter, then map' }, 'If the list gets shorter: filter. If it stays equally long: map. If one thing remains: reduce.'),
      per({
        java: fillraw('Only the long words, in capitals: BAYANIHAN KALAYAAN', 'java', 'List<String> words = List.of("araw", "bayanihan", "kalayaan");\nString all = words.stream()\n    .[[filter|map]](w -> w.length() > 5)\n    .map(w -> w.[[toUpperCase|length]]())\n    .collect(Collectors.joining(" "));\nSystem.out.println(all);', 'First filter by length, then change each one.', { out: 'BAYANIHAN KALAYAAN' }),
        py: fillraw('Only the long words, in capitals: BAYANIHAN KALAYAAN', 'py', 'words = ["araw", "bayanihan", "kalayaan"]\nlong = [w.[[upper|lower]]() for w in words [[if|while]] len(w) > 5]\nprint(" ".join(long))', 'What to do with each one stands in front, the condition at the end.', { out: 'BAYANIHAN KALAYAAN' }),
        ts: fillraw('Only the long words, in capitals: BAYANIHAN KALAYAAN', 'ts', 'const words = ["araw", "bayanihan", "kalayaan"];\nconst long = words.[[filter|map]]((w) => w.length > 5).[[map|filter]]((w) => w.toUpperCase());\nconsole.log(long.join(" "));', 'First filter by length, then change each one.', { out: 'BAYANIHAN KALAYAAN' }),
        cs: fillraw('Only the long words, in capitals: BAYANIHAN KALAYAAN', 'cs', 'string[] words = { "araw", "bayanihan", "kalayaan" };\nvar all = words.[[Where|Select]](w => w.Length > 5).[[Select|Where]](w => w.ToUpper());\nConsole.WriteLine(string.Join(" ", all));', '`Where` keeps some, `Select` changes each one.', { out: 'BAYANIHAN KALAYAAN' }),
        go: fillraw('Only the long words, in capitals: BAYANIHAN KALAYAAN', 'go', 'words := []string{"araw", "bayanihan", "kalayaan"}\nfor _, w := range words {\n    if len(w) [[>|<]] 5 {\n        fmt.Print(strings.[[ToUpper|ToLower]](w), " ")\n    }\n}\nfmt.Println()', 'The `if` is the filter, `ToUpper` is the map.', { out: 'BAYANIHAN KALAYAAN ' }),
        php: fillraw('Only the long words, in capitals: BAYANIHAN KALAYAAN', 'php', '$words = ["araw", "bayanihan", "kalayaan"];\n$long = [[array_filter|array_map]]($words, fn($w) => strlen($w) > 5);\necho implode(" ", array_map(fn($w) => [[strtoupper|strlen]]($w), $long)), "\\n";', 'First filter by length, then change each one.', { out: 'BAYANIHAN KALAYAAN' }),
        rust: fillraw('Only the long words, in capitals: BAYANIHAN KALAYAAN', 'rust', 'let words = ["araw", "bayanihan", "kalayaan"];\nlet long: Vec<String> = words.iter().[[filter|map]](‖w‖ w.len() > 5).[[map|filter]](‖w‖ w.to_uppercase()).collect();\nprintln!("{}", long.join(" "));', 'First filter by length, then change each one.', { out: 'BAYANIHAN KALAYAAN' }),
      }),
      note(
        'Sort by what you want',
        'How should a computer know which student comes first? By name? By grade? You tell it, with a small {fn} that looks at two of them, or that says by what to sort.',
        by({
          java: [raw('java', `record Student(String name, int grade) {}

List<Student> all = new ArrayList<>(List.of(
    new Student("Ben", 88), new Student("Ana", 91), new Student("Carla", 88)));
all.sort(Comparator.comparing(Student::grade).reversed().thenComparing(Student::name));
for (Student s : all) System.out.println(s.name() + " " + s.grade());`, { out: 'Ana 91\nBen 88\nCarla 88' }), '`Student::grade` is a lambda in an even shorter form: s -> s.grade().'],
          py: [raw('py', `all = [("Ben", 88), ("Ana", 91), ("Carla", 88)]
all.sort(key=lambda s: (-s[1], s[0]))
for name, grade in all:
    print(name, grade)`, { out: 'Ana 91\nBen 88\nCarla 88' }), 'The key is a pair: first by grade, and the minus turns the order around. If they are equal, by name.'],
          ts: [raw('ts', `const all = [
  { name: "Ben", grade: 88 },
  { name: "Ana", grade: 91 },
  { name: "Carla", grade: 88 },
];
all.sort((a, b) => b.grade - a.grade || a.name.localeCompare(b.name));
for (const s of all) console.log(s.name, s.grade);`, { out: 'Ana 91\nBen 88\nCarla 88' }), 'Negative: `a` comes first. Positive: `b` comes first. Zero: equal, and then the part behind `||` decides.'],
          cs: [raw('cs', `var all = new[] { ("Ben", 88), ("Ana", 91), ("Carla", 88) };
foreach (var (name, grade) in all.OrderByDescending(s => s.Item2).ThenBy(s => s.Item1))
    Console.WriteLine($"{name} {grade}");`, { out: 'Ana 91\nBen 88\nCarla 88' }), '`OrderBy` gives you a new sequence, the old one stays as it is.'],
          go: [raw('go', `type Student struct {
    Name  string
    Grade int
}

all := []Student{{"Ben", 88}, {"Ana", 91}, {"Carla", 88}}
slices.SortFunc(all, func(a, b Student) int {
    if a.Grade != b.Grade {
        return b.Grade - a.Grade
    }
    return strings.Compare(a.Name, b.Name)
})
for _, s := range all {
    fmt.Println(s.Name, s.Grade)
}`, { out: 'Ana 91\nBen 88\nCarla 88' }), 'Negative: a comes first. Positive: b comes first. Zero: equal.'],
          php: [raw('php', `$all = [["Ben", 88], ["Ana", 91], ["Carla", 88]];
usort($all, fn($a, $b) => $b[1] <=> $a[1] ?: $a[0] <=> $b[0]);
foreach ($all as [$name, $grade]) echo "$name $grade\\n";`, { out: 'Ana 91\nBen 88\nCarla 88' }), '`<=>` is called the spaceship. It says −1, 0 or 1. If it is 0, the part behind `?:` decides.'],
          rust: [raw('rust', `let mut all = vec![("Ben", 88), ("Ana", 91), ("Carla", 88)];
all.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(b.0)));
for (name, grade) in &all {
    println!("{name} {grade}");
}`, { out: 'Ana 91\nBen 88\nCarla 88' }), 'First the grade, b against a, so the biggest comes first. `then`: if they are equal, by name.'],
        }),
      ),
      order('The names of the three best students. Which stations, in which order?', ['filter: only those who took the exam', 'sort by grade, best first', 'take the first three', 'map: only the names'], 'If you take the names first, the grades are gone and you cannot sort anymore.'),
      note(
        'It remembers',
        'A small {fn} can use variables from the place where it was born, even if that place is long gone. That is called a **closure**.',
        by({
          java: [raw('java', `static Supplier<Integer> counter() {
    int[] n = { 0 };
    return () -> ++n[0];
}

Supplier<Integer> a = counter();
Supplier<Integer> b = counter();
a.get();
a.get();
System.out.println(a.get() + " " + b.get());`, { out: '3 1' }), 'A lambda in Java may read variables from outside, but not change them. That is why the number sits in an array of length 1. It is a trick, and in real code you would take a small class.'],
          py: [raw('py', `def counter():
    n = 0
    def up():
        nonlocal n
        n += 1
        return n
    return up

a, b = counter(), counter()
a()
a()
print(a(), b())`, { out: '3 1' }), '`nonlocal` says: this is not a new variable, I mean the one outside.'],
          ts: [raw('ts', `function counter() {
  let n = 0;
  return () => ++n;
}

const a = counter();
const b = counter();
a();
a();
console.log(a(), b());`, { out: '3 1' })],
          cs: [raw('cs', `Func<Func<int>> counter = () => {
    int n = 0;
    return () => ++n;
};

var a = counter();
var b = counter();
a();
a();
Console.WriteLine($"{a()} {b()}");`, { out: '3 1' })],
          go: [raw('go', `func counter() func() int {
    n := 0
    return func() int {
        n++
        return n
    }
}

a, b := counter(), counter()
a()
a()
fmt.Println(a(), b())`, { out: '3 1' })],
          php: [raw('php', `function counter() {
    $n = 0;
    return function () use (&$n) {
        return ++$n;
    };
}

$a = counter();
$b = counter();
$a();
$a();
echo $a(), " ", $b(), "\\n";`, { out: '3 1' }), 'PHP wants to be told what may be taken along: `use (&$n)`. Without the `&` it would only get a copy.'],
          rust: [raw('rust', `fn counter() -> impl FnMut() -> i64 {
    let mut n = 0;
    move || {
        n += 1;
        n
    }
}

fn main() {
    let (mut a, mut b) = (counter(), counter());
    a();
    a();
    println!("{} {}", a(), b());
}`, { out: '3 1' }), '`move` says: take the variable with you. It belongs to the closure from now on.'],
        }),
        'Each counter has an `~n` of its own. Nobody else can reach it, so nobody else can break it.',
      ),
      pick('Why does the second counter say 1 and not 4?', ['Each call made a counter with a number of its own', 'The second one is slower', 'Numbers start again after 3', 'It counts backwards'], 'Two calls, two births, two numbers.'),
      sort('Lambda, or a normal loop?', { 'A lambda is fine': ['Keep the open orders', 'Sort by price', 'What happens when the button is pressed'], 'Better a loop': ['Stop at the first mistake, count tries, write a log', 'Four lists at the same time'] }, 'If you need a minute to read your own line, it is too clever.'),
    ],
    ['A lambda is a small {fn} without a name that you hand to somebody else.', 'filter keeps some, map changes each one, reduce makes one out of all.', 'To sort, say by what: a key, or a comparison of two.', 'A closure remembers the variables from where it was born.', 'Readable beats short.'],
    [
      (r) => {
        const xs = Array.from({ length: 4 }, () => int(r, 1, 9));
        const lim = int(r, 3, 6);
        const kept = xs.filter((x) => x > lim);
        return value(`${xs.join(', ')}. Keep those greater than ${lim}, double each one, add them up. What is the result?`, kept.reduce((a, x) => a + 2 * x, 0), kept.length ? `filter: ${kept.join(', ')}. map: ${kept.map((x) => x * 2).join(', ')}. reduce: ${kept.reduce((a, x) => a + 2 * x, 0)}.` : 'Nothing is left after the filter, so the sum is 0.');
      },
      pick('A list with 10 things goes through map. How many come out?', ['10', '1', 'Fewer than 10', 'That depends'], 'map turns each one into exactly one other thing.'),
      pick('What is a closure?', ['A {fn} that remembers variables from the place where it was made', 'The end of a program', 'A closed file', 'A private class'], 'It carries its little backpack along.'),
    ],
  ),

  lesson(
    'Generic code',
    'write something once that works for numbers, texts and everything else',
    [
      note(
        'The same thing three times',
        'You need the largest of some numbers. Then the largest of some prices, with decimals. Then the last name in the alphabet. Three times the same loop, only the type is different.',
        'Copying is not a solution. If you find a mistake, you have to repair it three times, and you will forget the third one.',
        by({
          java: [raw('java', `static <T extends Comparable<T>> T largest(List<T> all) {
    T best = all.get(0);
    for (T x : all)
        if (x.compareTo(best) > 0) best = x;
    return best;
}

System.out.println(largest(List.of(3, 9, 4)));
System.out.println(largest(List.of("Ana", "Zeny", "Ben")));`, { out: '9\nZeny' }), '`T` is a placeholder. For the first call it means `Integer`, for the second one `String`.'],
          py: [raw('py', `def largest(all):
    best = all[0]
    for x in all:
        if x > best:
            best = x
    return best

print(largest([3, 9, 4]))
print(largest(["Ana", "Zeny", "Ben"]))`, { out: '9\nZeny' }), 'In Python this simply works, because nobody asks for the type. But then nobody warns you either. With type hints your editor can check it:', raw('py', `def largest[T](all: list[T]) -> T:
    return max(all)

print(largest([3, 9, 4]))`, { out: '9' })],
          ts: [raw('ts', `function largest<T>(all: T[]): T {
  let best = all[0]!;
  for (const x of all) if (x > best) best = x;
  return best;
}

console.log(largest([3, 9, 4]));
console.log(largest(["Ana", "Zeny", "Ben"]));`, { out: '9\nZeny' }), '`T` is a placeholder. For the first call it means `number`, for the second one `string`. You do not have to say so, TypeScript sees it.'],
          cs: [raw('cs', `static T Largest<T>(IEnumerable<T> all) where T : IComparable<T> {
    T best = all.First();
    foreach (T x in all)
        if (x.CompareTo(best) > 0) best = x;
    return best;
}

Console.WriteLine(Largest(new[] { 3, 9, 4 }));
Console.WriteLine(Largest(new[] { "Ana", "Zeny", "Ben" }));`, { out: '9\nZeny' }), '`T` is a placeholder. For the first call it means `int`, for the second one `string`.'],
          go: [raw('go', `func Largest[T cmp.Ordered](all []T) T {
    best := all[0]
    for _, x := range all {
        if x > best {
            best = x
        }
    }
    return best
}

fmt.Println(Largest([]int{3, 9, 4}))
fmt.Println(Largest([]string{"Ana", "Zeny", "Ben"}))`, { out: '9\nZeny' }), '`T` is a placeholder, and `cmp.Ordered` says what can be put there: everything that knows bigger and smaller.'],
          php: [raw('php', `/**
 * @template T
 * @param T[] $all
 * @return T
 */
function largest(array $all): mixed {
    $best = $all[0];
    foreach ($all as $x) if ($x > $best) $best = $x;
    return $best;
}

echo largest([3, 9, 4]), "\\n";
echo largest(["Ana", "Zeny", "Ben"]), "\\n";`, { out: '9\nZeny' }), 'PHP itself has no generics. It simply works with everything, and in the comment you write down what you mean. Editors and tools like PHPStan read that and warn you.'],
          rust: [raw('rust', `fn largest<T: PartialOrd + Copy>(all: &[T]) -> T {
    let mut best = all[0];
    for &x in all {
        if x > best {
            best = x;
        }
    }
    best
}

fn main() {
    println!("{}", largest(&[3, 9, 4]));
    println!("{}", largest(&["Ana", "Zeny", "Ben"]));
}`, { out: '9\nZeny' }), '`T` is a placeholder. `PartialOrd` says: it can be compared. `Copy` says: it may be copied without asking.'],
        }),
      ),
      pick('What is the `~T` in generic code?', ['A placeholder for a type that is only known when it is used', 'The type “text”', 'A variable with the value true', 'A temporary file'], 'Like x in math, only for types.'),
      note(
        'Why not simply “anything”?',
        by({
          java: ['You could write `Object` instead of `T`. Before 2004 everybody did. But then the compiler forgets what is in there:', raw('java', `List<Object> box = new ArrayList<>();
box.add("Ana");
box.add(5);
// String s = box.get(1);   does not compile
// String s = (String) box.get(1);   compiles, and crashes while it runs`), 'With `List<String>` the 5 is stopped **before** the program runs.'],
          py: ['Python lets you put anything anywhere. The bill comes later:', raw('py', `box = ["Ana", 5]
try:
    print([x.upper() for x in box])
except AttributeError as e:
    print(e)`, { out: "'int' object has no attribute 'upper'" }), 'With `box: list[str]` and a tool like **mypy** or **pyright**, the 5 is found before the program runs.'],
          ts: ['There is `any`. It switches TypeScript off for this place:', raw('ts', `const box: any[] = ["Ana", 5];
try {
  console.log(box.map((x) => x.toUpperCase()));
} catch (e) {
  console.log((e as Error).message);
}`, { out: 'x.toUpperCase is not a function' }), 'With `string[]` the 5 is underlined in red while you are still typing. If you really do not know what is coming, take `unknown`. Then you have to look before you use it.'],
          cs: ['You could write `object` instead of `T`. Then the compiler forgets what is in there:', raw('cs', `var box = new List<object> { "Ana", 5 };
try {
    string s = (string)box[1];
} catch (InvalidCastException) {
    Console.WriteLine("That was no string.");
}`, { out: 'That was no string.' }), 'With `List<string>` the 5 is stopped **before** the program runs.'],
          go: ['Go has `any`, too. Then you have to ask every single one what it is:', raw('go', `box := []any{"Ana", 5}
for _, x := range box {
    s, ok := x.(string)
    fmt.Println(s, ok)
}`, { out: 'Ana true\n false' }), 'With `[]string` the 5 is stopped **before** the program runs.'],
          php: ['PHP lets you put anything anywhere. The bill comes later:', raw('php', `declare(strict_types=1);
$box = ["Ana", 5];
try {
    foreach ($box as $x) echo strtoupper($x), "\\n";
} catch (TypeError $e) {
    echo "That was no string.\\n";
}`, { out: 'ANA\nThat was no string.' }), 'With `@var string[] $box` in the comment, PHPStan finds the 5 before anybody else does.'],
          rust: ['In Rust you cannot even try. A `Vec` holds one type, and the 5 is stopped before the program runs. If you really want different things in one list, you name them all in an `enum`:', raw('rust', `enum Thing {
    Name(String),
    Number(i64),
}

fn main() {
    for x in [Thing::Name("Ana".into()), Thing::Number(5)] {
        match x {
            Thing::Name(n) => println!("{}", n.to_uppercase()),
            Thing::Number(n) => println!("{}", n + 1),
        }
    }
}`, { out: 'ANA\n6' })],
        }),
        key('Generic code is flexible for you, and still strict with everybody who uses it.'),
      ),
      note(
        'A generic container',
        'Not only {fns} can be generic. Think of a shelf that takes only one sort of things, but you decide which.',
        by({
          java: [raw('java', `class Shelf<T> {
    private final List<T> items = new ArrayList<>();
    void put(T x) { items.add(x); }
    T last() { return items.get(items.size() - 1); }
}

Shelf<String> books = new Shelf<>();
books.put("Noli");
books.put("Fili");
System.out.println(books.last());`, { out: 'Fili' }), '`books.put(5)` does not compile. You have used this all the time: `List<String>` and `Map<String, Integer>` are made exactly like that.'],
          py: [raw('py', `class Shelf[T]:
    def __init__(self) -> None:
        self.items: list[T] = []

    def put(self, x: T) -> None:
        self.items.append(x)

    def last(self) -> T:
        return self.items[-1]

books = Shelf[str]()
books.put("Noli")
books.put("Fili")
print(books.last())`, { out: 'Fili' }), 'You have used this all the time: `list[str]` and `dict[str, int]` are made exactly like that. How classes work comes in the next subject.'],
          ts: [raw('ts', `class Shelf<T> {
  private items: T[] = [];
  put(x: T) {
    this.items.push(x);
  }
  last(): T | undefined {
    return this.items.at(-1);
  }
}

const books = new Shelf<string>();
books.put("Noli");
books.put("Fili");
console.log(books.last());`, { out: 'Fili' }), 'You have used this all the time: `Map<string, number>` is made exactly like that. How classes work comes in the next subject.'],
          cs: [raw('cs', `var books = new Shelf<string>();
books.Put("Noli");
books.Put("Fili");
Console.WriteLine(books.Last());

class Shelf<T> {
    private readonly List<T> items = new();
    public void Put(T x) => items.Add(x);
    public T Last() => items[^1];
}`, { out: 'Fili' }), '`books.Put(5)` does not compile. You have used this all the time: `List<string>` and `Dictionary<string, int>` are made exactly like that.'],
          go: [raw('go', `type Shelf[T any] struct {
    items []T
}

func (s *Shelf[T]) Put(x T) { s.items = append(s.items, x) }
func (s *Shelf[T]) Last() T { return s.items[len(s.items)-1] }

books := Shelf[string]{}
books.Put("Noli")
books.Put("Fili")
fmt.Println(books.Last())`, { out: 'Fili' }), '`books.Put(5)` does not compile. And here is the `Filter` from last class:', raw('go', `func Filter[T any](all []T, keep func(T) bool) []T {
    out := []T{}
    for _, x := range all {
        if keep(x) {
            out = append(out, x)
        }
    }
    return out
}

fmt.Println(Filter([]int{88, 45, 91}, func(g int) bool { return g >= 60 }))`, { out: '[88 91]' })],
          php: [raw('php', `/** @template T */
class Shelf {
    /** @var T[] */
    private array $items = [];
    /** @param T $x */
    public function put(mixed $x): void { $this->items[] = $x; }
    /** @return T */
    public function last(): mixed { return end($this->items); }
}

/** @var Shelf<string> $books */
$books = new Shelf();
$books->put("Noli");
$books->put("Fili");
echo $books->last(), "\\n";`, { out: 'Fili' }), 'PHP itself would accept a `$books->put(5)`. The tool that reads the comments would not.'],
          rust: [raw('rust', `struct Shelf<T> {
    items: Vec<T>,
}

impl<T> Shelf<T> {
    fn new() -> Self {
        Shelf { items: Vec::new() }
    }
    fn put(&mut self, x: T) {
        self.items.push(x);
    }
    fn last(&self) -> Option<&T> {
        self.items.last()
    }
}

fn main() {
    let mut books = Shelf::new();
    books.put("Noli");
    books.put("Fili");
    println!("{:?}", books.last());
}`, { out: 'Some("Fili")' }), 'You have used this all the time: `Vec<T>`, `Option<T>` and `HashMap<K, V>` are made exactly like that.'],
        }),
      ),
      pick('A shelf for texts, and somebody puts a 5 on it. When should that be noticed?', ['Before the program runs', 'When the customer clicks on it', 'At the end of the month', 'Never, a 5 is fine'], 'The earlier a mistake is found, the cheaper it is.'),
      note(
        'What must T be able to do?',
        'Inside of generic code you know nothing about `~T`. Can it be compared? Can it be printed? If you need something, you have to **demand** it. That is called a constraint.',
        table(['You want to', 'So T must be'], ['put it into a list and take it out again', 'anything'], ['find the largest', 'comparable'], ['use it as a key in a map', 'comparable for equality, and hashable'], ['add them up', 'a number']),
        by({
          java: ['In Java with `extends`: `<T extends Comparable<T>>`. And only objects are allowed, so `List<Integer>`, never `List<int>`.'],
          ts: ['In TypeScript with `extends`: `<T extends { price: number }>` means everything that has a price.'],
          cs: ['In C# with `where`: `where T : IComparable<T>`, or `where T : INumber<T>` for numbers.'],
          go: ['In Go it stands right behind the name: `[T cmp.Ordered]`, `[K comparable, V any]`.'],
          rust: ['In Rust it is called a trait bound: `T: PartialOrd + Copy`. If you forget one, the compiler tells you which.'],
        }),
      ),
      match('What must `~T` be able to do?', { 'last(list)': 'nothing special', 'largest(list)': 'be compared', 'sum(list)': 'be added', 'countEach(list)': 'be a key in a map' }, 'Demand as little as possible. Then the most things fit in.'),
      sort('Is generic code worth it here?', { Yes: ['A cache for whatever', 'Reverse a list', 'A page of results, of any kind'], No: ['Calculate the BIR tax of a salary', 'Used for exactly one type, forever'] }, 'First write it for one type. When you copy it for the second time, make it generic.'),
      pick('You copy the same {fn} for the third time, only with another type. What do you do?', ['Make one generic version out of all three', 'Copy it, it works', 'Turn everything into text first', 'Delete the other two'], 'Two copies can happen. Three are a sign.'),
    ],
    ['Generic: written once, used for many types.', '`~T` is a placeholder for a type.', 'Strict with whoever uses it: mistakes are found before the program runs.', 'A constraint says what T must be able to do. Demand as little as possible.', 'Make it generic when you copy it for the third time, not earlier.'],
    [
      pick('Why is a list of texts better than a list of anything?', ['A wrong thing in it is noticed before the program runs', 'It is faster to type', 'It needs no memory', 'It is sorted'], 'And your editor can suggest what a text can do.'),
      pick('What is a constraint?', ['What a type must be able to do so that it may be used here', 'A maximum length', 'An error message', 'A private variable'], 'largest needs something that can be compared.'),
    ],
  ),

  lesson(
    'Testing with a tool',
    'let the computer check your code every time you change something',
    [
      note(
        'Print and look',
        'In the first subject you tested like this: change something, run it, look if it is right. That works for one {fn}. For fifty, you would have to look at fifty results after every change. Nobody does that. So mistakes come back.',
        'An **automatic test** knows what is right. It runs, compares, and only says something if it is not.',
        code('fn fare(km: int, student: bool) -> int\n    total = 13\n    if km > 4\n        total += (km - 4) * 2\n    if student\n        total = total * 80 / 100\n    return total\n\nfn check(name: str, got: int, want: int)\n    if got == want\n        print "ok {name}"\n    else\n        print "WRONG {name}: {got}, not {want}"\n\ncheck("short ride", fare(3, false), 13)\ncheck("exactly 4 km", fare(4, false), 13)\ncheck("long ride", fare(6, false), 17)\ncheck("student", fare(4, true), 10)'),
        'Three lines of code, and you have a tool of your own. The real ones do the same, only more comfortable.',
      ),
      fill('The test must say what is **right**, not what the program prints. Which value belongs there? 10 km: 13 pesos, and 2 for each of the 6 kilometers after the fourth.', 'fn fare(km: int) -> int\n    if km <= 4\n        return 13\n    return 13 + (km - 4) * 2\n\nif fare(10) == [[25|33]]\n    print "ok"\nelse\n    print "WRONG"', '13 + 6 × 2 = 25. Calculate it by hand first. If you copy the result of the program into the test, you are testing whether the program does what it does.'),
      note(
        'The real tool',
        by({
          java: ['In Java everybody uses **JUnit**. The test lies in a file of its own, `FareTest.java`:', raw('java', `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class FareTest {
    @Test
    void studentsPayLess() {
        int got = Fare.of(4, true);
        assertEquals(10, got);
    }

    @Test
    void negativeDistanceIsRefused() {
        assertThrows(IllegalArgumentException.class, () -> Fare.of(-1, false));
    }
}`), 'Start it with `mvn test`, `gradle test`, or the green arrow in your IDE. In `assertEquals` the expected value comes **first**.'],
          py: ['Everybody uses **pytest**: `pip install pytest`. The file begins with `test_`, each {fn} too:', raw('py', `import pytest
from fare import fare

def test_students_pay_less():
    assert fare(4, student=True) == 10

def test_negative_distance_is_refused():
    with pytest.raises(ValueError):
        fare(-1)`), 'Start it with `pytest`. When something is wrong, it shows you both values without being asked.'],
          ts: ['Node has a test tool built in. Many use **Vitest**, which looks nearly the same. The file is called `fare.test.ts`:', raw('ts', `import { test } from "node:test";
import assert from "node:assert/strict";
import { fare } from "./fare.ts";

test("students pay less", () => {
  assert.equal(fare(4, true), 10);
});

test("a negative distance is refused", () => {
  assert.throws(() => fare(-1, false));
});`), 'Start it with `node --test`.'],
          cs: ['In C# most use **xUnit**: `dotnet new xunit`.', raw('cs', `using Xunit;

public class FareTests {
    [Fact]
    public void StudentsPayLess() {
        Assert.Equal(10, Fare.Of(4, student: true));
    }

    [Theory]
    [InlineData(3, 13)]
    [InlineData(4, 13)]
    [InlineData(6, 17)]
    public void Distance(int km, int want) => Assert.Equal(want, Fare.Of(km, false));
}`), 'Start it with `dotnet test`. A `Theory` runs once for every line of data.'],
          go: ['Go has it built in. The file ends with `_test.go`, each {fn} begins with `Test`:', raw('go', `package fare

import "testing"

func TestFare(t *testing.T) {
    cases := []struct {
        km      int
        student bool
        want    int
    }{
        {3, false, 13},
        {4, false, 13},
        {6, false, 17},
        {4, true, 10},
    }
    for _, c := range cases {
        if got := Fare(c.km, c.student); got != c.want {
            t.Errorf("Fare(%d, %v) = %d, not %d", c.km, c.student, got, c.want)
        }
    }
}`), 'Start it with `go test ./...`. A table of cases with one loop is the Go way.'],
          php: ['Everybody uses **PHPUnit**: `composer require --dev phpunit/phpunit`.', raw('php', `use PHPUnit\\Framework\\TestCase;

final class FareTest extends TestCase {
    public function testStudentsPayLess(): void {
        $this->assertSame(10, fare(4, true));
    }

    public function testNegativeDistanceIsRefused(): void {
        $this->expectException(InvalidArgumentException::class);
        fare(-1, false);
    }
}`), 'Start it with `vendor/bin/phpunit`. Take `assertSame`, not `assertEquals`. The second one thinks that "10" and 10 are the same.'],
          rust: ['Rust has it built in. The tests stand at the end of the same file:', raw('rust', `#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn students_pay_less() {
        assert_eq!(fare(4, true), 10);
    }

    #[test]
    #[should_panic]
    fn negative_distance_is_refused() {
        fare(-1, false);
    }
}`), 'Start it with `cargo test`.'],
        }),
      ),
      note(
        'Three steps',
        'A good test has three parts, and you can see them at one glance:',
        steps('**Arrange**: prepare what you need', '**Act**: do the one thing that you want to test', '**Assert**: compare with what must come out'),
        'And its name says what is supposed to be true: “students pay less”, not “test3”. When it turns red in half a year, the name is the first thing you read.',
      ),
      order('A test for “removing a student makes the list shorter”.', ['Make a list with three students', 'Remove one of them', 'Check that two are left'], 'Arrange, act, assert.'),
      note(
        'What do you test?',
        'Not everything that is possible, but everything that is **different**.',
        table(['Kind', 'For the fare, new price after 4 km'], ['The normal case', '3 km, 10 km'], ['Exactly **on the border**', '4 km, 5 km'], ['Nothing', '0 km, an empty list, an empty text'], ['Nonsense', '−1 km'], ['The bug from last week', 'the exact case that was wrong']),
        key('Mistakes live at the borders. If somebody wrote > instead of >=, only the border knows.'),
      ),
      pick('You pass with 60 or more. Somebody wrote `~grade > 60`. Which test finds that?', ['60', '59', '75', '61'], '59 fails either way, 61 passes either way. Only 60 sees the difference.'),
      pick('A customer finds a bug. What do you do first?', ['Write a test that fails because of it, then repair it', 'Repair it, and hope', 'Say that it works on your computer', 'Delete the test that did not find it'], 'So you know that you have really found it, and it can never come back unnoticed.'),
      note(
        'Red, green, clean',
        'Some write the test **before** the code. That sounds upside down, but it forces you to think first about what should come out.',
        steps('**Red**: write a test for something that does not exist yet. It fails, of course', '**Green**: write just enough code to make it pass', '**Clean**: make the code nice. The test tells you if you break something'),
        'It is called **test-driven development**. You do not have to do it always. But try it with something small and tricky, like a discount with five rules.',
      ),
      sort('What does a good test do?', { Good: ['Runs in milliseconds', 'Gives the same result every time', 'Tests one thing'], Bad: ['Only works after another test has run', 'Needs the internet', 'Fails on every 29th of February'] }, 'A test that is sometimes red for no reason will be ignored, and then it is worse than none.'),
      note(
        'What tests cannot do',
        list('They show that a mistake is there. They never show that there is none', '“100% coverage” means that every line has run once. Not that somebody looked at the result', 'They check what you thought of. For the rest there are users, unfortunately'),
        'They still change how you work. With tests you dare to clean up old code. Without them you do not touch it, and in three years nobody does.',
      ),
      pick('All 200 tests are green. What does that mean?', ['The things that were tested work', 'The program has no mistakes', 'The code is fast', 'You can delete the tests now'], 'Not more, but that is already a lot.'),
    ],
    ['An automatic test compares what comes out with what must come out.', 'Arrange, act, assert. And a name that says what should be true.', 'Test the borders, nothing, nonsense, and every bug that you have found.', 'A bug gets a test first, then the repair.', 'Green means that the tested things work. Not more.'],
    [
      (r) => {
        const b = one(r, [10, 18, 50, 100]);
        return pick(`The rule: from ${b} on it is cheaper. Which three values are the best tests?`, [`${b - 1}, ${b}, ${b + 1}`, `1, 2, 3`, `${b * 2}, ${b * 3}, ${b * 4}`, `${b}, ${b}, ${b}`], 'Just before the border, exactly on it, just after it.');
      },
      pick('Where does the expected value in a test come from?', ['From thinking, or calculating by hand', 'From running the program and copying the result', 'From the internet', 'It is always 0'], 'Otherwise the test only confirms the mistake.'),
      order('Red, green, clean. What is the order?', ['Write a test that fails', 'Write just enough code', 'Make the code nice'], 'And then the next small step.'),
    ],
  ),

  lesson(
    'More than one file',
    'cut a big program into parts that can be understood one at a time',
    [
      note(
        '2,000 lines',
        'It starts nicely. One file, 80 lines. Then a menu, then saving, then the discount. In December the file has 2,000 lines, everything depends on everything, and you search for the place where the total is calculated.',
        'The solution is boring: **one file for one subject**. You should be able to say in one sentence, without “and”, what a file is for.',
        table(['File', 'In one sentence'], ['product', 'what a product is'], ['cart', 'what is in the cart, and what it costs'], ['storage', 'reading from and writing to the disk'], ['menu', 'talking to the person'], ['main', 'starts everything']),
      ),
      note(
        'How your language does it',
        by({
          java: [raw('txt', `src/
  store/
    Main.java
    Product.java
    Cart.java
    Storage.java`), 'One public class in each file, and the file has the name of the class. The folder is the **package**, and it stands in the first line of the file:', raw('java', `package store;

import java.util.ArrayList;
import java.util.List;

public class Cart {
    private final List<Product> items = new ArrayList<>();
}`), 'Classes in the same package see each other. Others need an `import store.Cart;`.'],
          py: [raw('txt', `store/
  __init__.py
  product.py
  cart.py
  storage.py
main.py`), 'Every file is a **module**, every folder a **package**. You get things with `import`:', raw('py', `from store.cart import Cart
from store import storage

if __name__ == "__main__":
    cart = Cart()
    storage.save(cart)`), 'The strange line with `__name__` means: only do this if the file was started, not if it was imported.', careful('Never call a file `random.py` or `json.py`. Python would find yours instead of its own, and the errors make no sense at all.')],
          ts: [raw('txt', `src/
  product.ts
  cart.ts
  storage.ts
  main.ts`), 'Every file is a **module**. What others may use gets an `export`:', raw('ts', `// cart.ts
import type { Product } from "./product.ts";

const items: Product[] = [];
export const add = (p: Product) => items.push(p);
export const total = () => items.reduce((a, p) => a + p.price, 0);`), raw('ts', `// main.ts
import { add, total } from "./cart.ts";`), 'The list `items` has no `export`. Nobody outside can touch it.'],
          cs: [raw('txt', `Store/
  Store.csproj
  Program.cs
  Product.cs
  Cart.cs
  Storage.cs`), 'One class in each file. All files of a project see each other, you do not have to import them. **Namespaces** give things a last name, so that two classes with the same name do not get in each other’s way:', raw('cs', `namespace Store;

public class Cart {
    private readonly List<Product> items = new();
}`), 'From another namespace you need `using Store;`.'],
          go: [raw('txt', `store/
  go.mod
  main.go
  cart/
    cart.go
    product.go
  storage/
    storage.go`), 'A folder is a **package**. All files in it belong together. From outside, only names with a **capital** letter can be seen:', raw('go', `package cart

type Product struct {
    Name  string
    Price int
}

var items []Product // small: only for this package

func Add(p Product) { items = append(items, p) }`), raw('go', `import "store/cart"

cart.Add(cart.Product{Name: "Egg", Price: 9})`), 'No word like public or private. The first letter says it.'],
          php: [raw('txt', `composer.json
src/
  Product.php
  Cart.php
  Storage.php
main.php`), 'In the past people wrote `require "Cart.php";` everywhere. Today every class gets a **namespace**, and **Composer** loads the file by itself when it is needed:', raw('php', `namespace Store;

final class Cart {
    /** @var Product[] */
    private array $items = [];
}`), raw('php', `require "vendor/autoload.php";

use Store\\Cart;

$cart = new Cart();`), 'In `composer.json` you say once that `Store\\` lies in the folder `src/`.'],
          rust: [raw('txt', `Cargo.toml
src/
  main.rs
  cart.rs
  product.rs
  storage.rs`), 'Every file is a **module**. `main.rs` says which ones exist, and only what is `pub` can be seen from outside:', raw('rust', `// cart.rs
use crate::product::Product;

#[derive(Default)]
pub struct Cart {
    items: Vec<Product>, // no pub: only this module can reach it
}`), raw('rust', `// main.rs
mod cart;
mod product;

use cart::Cart;`)],
        }),
      ),
      pick('Which file is cut well?', ['cart: what is in the cart, and what it costs', 'helpers: everything that did not fit anywhere else', 'part1, part2, part3: always 500 lines', 'ana, ben, carla: whoever wrote it'], 'A file called “helpers” or “utils” is a drawer in the kitchen. After a year nobody knows what is in it.'),
      note(
        'Three layers',
        'Most programs have three jobs, and they should not know too much about each other.',
        graph([['u', 'Talking to people---menu, buttons, web page', 0, 0, 'gold'], ['r', 'Rules---prices, discounts, who may do what', 0, 1, 'blue'], ['d', 'Storage---file, database', 0, 2, 'red']], [['u', 'r'], ['r', 'd']], 'Each layer only knows the one below'),
        list('The rules do **not** print anything. So they can be tested, and used by a web page tomorrow', 'The menu does **not** calculate anything', 'Only one place knows that there is a file. When a database comes, only that place changes'),
        key('If you can exchange the screen without touching the rules, you have cut it well.'),
      ),
      sort('Where does it belong?', { People: ['“Please enter a number”', 'Color of the button'], Rules: ['20% off for seniors', 'Nobody can buy more than there is'], Storage: ['Write the line into the file', 'SELECT * FROM products'] }, 'Ask: would this change if we had a web page instead of a menu? If we had a database instead of a file?'),
      pick('In the {fn} that calculates the discount, somebody asks the user: “Are you a senior?” Why is that bad?', ['It cannot be tested or used on a web page', 'It is too short', 'It is slow', 'Seniors do not like it'], 'Give it the answer from outside, as a parameter. Then it does not matter who asked.'),
      note(
        'No circles',
        'cart needs product. If product also needs cart, you have a circle. You can no longer understand or test one without the other, and some languages refuse to work at all.',
        graph([['c', 'cart', 0, 0], ['p', 'product', 1, 0], ['s', 'storage', 0, 1], ['m', 'menu', 1, 1, 'red']], [['c', 'p'], ['s', 'c'], ['m', 's'], ['p', 'm']], 'Where is the circle?'),
        'Follow the arrows: cart, product, menu, storage, and back to cart. The arrow that has no business there is the one from product to menu. A product does not need to know that there is a menu.',
      ),
      pick('How do you get rid of the circle?', ['Product no longer uses the menu. The menu asks the product', 'Put everything back into one file', 'Import everything twice', 'Rename the files'], 'Arrows go from the outside to the inside: from the screen to the rules, never back.'),
      note(
        'Code from others',
        'You do not write everything yourself. For dates, PDFs or passwords there are finished packages. A **package manager** fetches them, and writes down which ones, in which version.',
        by({
          java: [table(['', 'Java'], ['Tool', 'Maven or Gradle'], ['List', '`pom.xml` or `build.gradle`'], ['Where from', 'Maven Central'])],
          py: [table(['', 'Python'], ['Tool', '`pip`, or the faster `uv`'], ['List', '`requirements.txt` or `pyproject.toml`'], ['Where from', 'PyPI']), careful('Always make a **virtual environment** first: `python -m venv .venv`. Otherwise all your projects share one pile of packages, and they will fight.')],
          ts: [table(['', 'TypeScript'], ['Tool', '`npm`, `pnpm` or `yarn`'], ['List', '`package.json`, and the lock file next to it'], ['Where from', 'npmjs.com'])],
          cs: [table(['', 'C#'], ['Tool', '`dotnet add package`'], ['List', 'the `.csproj` file'], ['Where from', 'NuGet'])],
          go: [table(['', 'Go'], ['Tool', '`go get`'], ['List', '`go.mod` and `go.sum`'], ['Where from', 'directly from where the code lives, mostly GitHub'])],
          php: [table(['', 'PHP'], ['Tool', '`composer require`'], ['List', '`composer.json` and `composer.lock`'], ['Where from', 'Packagist'])],
          rust: [table(['', 'Rust'], ['Tool', '`cargo add`'], ['List', '`Cargo.toml` and `Cargo.lock`'], ['Where from', 'crates.io'])],
        }),
        'Before you take a package: Is it still looked after? Who uses it? Do you need it at all? Every package is code from a stranger that runs with your rights.',
      ),
      note(
        'What a version number says',
        'Nearly all packages count like this: **2.4.1**. It is called semantic versioning.',
        table(['Which number', 'Means', 'After 2.4.1'], ['the last one', 'a mistake was repaired', '2.4.2'], ['the middle one', 'something new, the old still works', '2.5.0'], ['the first one', 'something works **differently** now', '3.0.0']),
        'So 2.4.1 to 2.9.0 should be harmless. For 3.0.0, read what has changed before you update on a Friday.',
      ),
      value('A package has version 1.7.3. They add something new, and everything old still works. Which version comes next?', '1.8.0', 'The middle number goes up, the last one starts again at 0.'),
    ],
    ['One file, one subject. You can say it in one sentence without “and”.', 'Layers: people, rules, storage. Each one only knows the one below.', 'Rules neither print nor ask.', 'No circles.', 'Version 2.4.1: change, addition, repair.'],
    [
      (r) => {
        const [a, b, c] = [int(r, 0, 4), int(r, 0, 9), int(r, 0, 9)];
        const what = int(r, 0, 2);
        const next = [`${a + 1}.0.0`, `${a}.${b + 1}.0`, `${a}.${b}.${c + 1}`][what]!;
        return value(`Version ${a}.${b}.${c}. ${['Something works differently now, old code breaks.', 'Something new came in, the old still works.', 'Only a mistake was repaired.'][what]} What is the next version?`, next, ['The first number goes up, the others start at 0.', 'The middle number goes up, the last starts at 0.', 'Only the last number goes up.'][what]!);
      },
      pick('Why should the rules of a program not print anything?', ['So they can be tested and used with another screen', 'Printing is slow', 'It is forbidden', 'It saves paper'], 'They give back a result. Somebody else shows it.'),
      pick('What is a lock file good for?', ['Everybody gets exactly the same versions', 'It protects the code with a password', 'It makes the program faster', 'It hides mistakes'], 'Commit it. Otherwise it works for you and not for your groupmate.'),
    ],
  ),

  lesson(
    'Git, the time machine',
    'save every state of your code, go back, and work with others without sending ZIP files',
    [
      note(
        'thesis_FINAL2.zip',
        'You know these names. **Git** solves this. It remembers every state that you tell it to remember, who changed what, when, and why. And you can go back to every one of them.',
        table(['Word', 'Means'], ['Repository', 'a folder that Git watches'], ['Commit', 'one saved state, with a message'], ['Branch', 'a line of commits with a name'], ['Remote', 'a copy somewhere else, for example on GitHub']),
        'Git is the tool on your computer. **GitHub** is a website that keeps copies. You can use the first without the second.',
      ),
      pick('What is the difference between Git and GitHub?', ['Git is the tool, GitHub is a website that keeps repositories', 'They are the same', 'GitHub is the new version of Git', 'Git is for Linux, GitHub for Windows'], 'There are others besides GitHub, such as GitLab and Bitbucket.'),
      note(
        'Every day',
        raw('sh', `git status                    # what has changed?
git add cart.py               # this goes into the next commit
git commit -m "Add discount for seniors"
git log --oneline             # what has happened so far?
git diff                      # what exactly is different now?`),
        'Why two steps, `~add` and then `~commit`? You often change three things at once. With `~add` you choose what belongs together. In between lies the **staging area**, like a box that you pack before you close it.',
        graph([['w', 'Your folder', 0, 0], ['s', 'Staging area', 0, 1, 'gold'], ['r', 'Repository', 0, 2, 'blue']], [['w', 's', 'git add'], ['s', 'r', 'git commit']]),
      ),
      order('A new project, up to the first commit.', ['git init', 'Write a .gitignore', 'git add .', 'git commit -m "Start"'], 'The .gitignore first. Otherwise 40,000 files from node_modules are in it, forever.'),
      note(
        'Good commits',
        list('**Small**: one thought, one commit', 'The message says what it does and why: “Fix total when the cart is empty”. Not “asdf”, not “changes”', 'It runs. Do not commit something broken into the shared branch', 'Often. A commit costs nothing'),
        'In half a year you ask yourself: why is this line here? `~git blame` shows you the commit. Then you read “asdf”, and it was you.',
      ),
      pick('Which message helps the most?', ['“Refuse negative amounts at checkout”', '“update”', '“final na talaga”', '“fixed stuff”'], 'What, and where. A sentence like an order: Fix, Add, Remove.'),
      note(
        'Branches',
        'You want to try something without breaking the version that works. So you make a **branch**, work there, and bring it back when it is good.',
        raw('sh', `git switch -c discount        # new branch, and go there
# work, add, commit
git switch main               # back
git merge discount            # bring it in`),
        graph([['a', 'A', 0, 1, 'round'], ['b', 'B', 1, 1, 'round'], ['c', 'C', 2, 0, 'gold'], ['d', 'D', 3, 0, 'gold'], ['e', 'E', 2, 1, 'round'], ['m', 'M', 4, 1, 'blue']], [['a', 'b'], ['b', 'c'], ['c', 'd'], ['b', 'e'], ['e', 'm'], ['d', 'm']], 'C and D are the branch, M brings both together'),
      ),
      match('Which command?', { 'What has changed since the last commit?': 'git status', 'Save this state': 'git commit', 'Try something without a risk': 'git switch -c', 'Bring a branch back in': 'git merge', 'Get what the others did': 'git pull' }, 'With these five you get through a normal week.'),
      note(
        'Conflicts',
        'Ana and Ben change **the same line**. Git cannot know who is right, so it asks:',
        raw('txt', `<<<<<<< HEAD
discount = 20
=======
discount = 25
>>>>>>> ben`),
        steps('Read both. Talk to each other, that is allowed', 'Write what it should be, and delete the three lines with the signs', 'Test it', '`~git add`, `~git commit`'),
        'It is not a mistake and not an accident. It only means that two people cared about the same line.',
      ),
      pick('Git reports a conflict. What do you do with the lines like `~<<<<<<<`?', ['Decide what is right, then delete the markers', 'Leave them, Git removes them', 'Delete the whole file', 'Always take your own version'], 'If you leave them in, your program does not even start.'),
      note(
        'With others',
        raw('sh', `git clone https://github.com/ana/store.git   # get it, once
git pull                                     # get what is new
git push                                     # send your commits`),
        steps('`~git pull` before you begin', 'A branch of your own for each task', 'Push the branch, open a **pull request** on GitHub', 'Somebody else reads it before it is merged'),
        'That somebody reads your code feels bad for a week. After that you cannot imagine it without.',
      ),
      note(
        'What does not belong in it',
        'Everything in a repository stays there, in every old commit, even if you delete the file. So:',
        list('**Never** passwords, keys, tokens, `~.env` files', 'No packages that can be fetched again: `~node_modules`, `~.venv`, `~target`', 'No personal data of real people', 'Nothing with 500 MB'),
        raw('txt', `# .gitignore
.env
node_modules/
.venv/
target/
*.log`),
        careful('A password was pushed? Deleting the line does not help, robots search GitHub all day and find it within minutes. **Change the password at once.** Clean up afterwards.'),
      ),
      pick('You pushed a key for the payment service to a public repository five minutes ago. What first?', ['Make the key invalid and create a new one', 'Delete the line and push again', 'Make the repository private', 'Wait and see if something happens'], 'It is out, and somebody may have it already. Only a new key helps.'),
      note(
        'Going back',
        table(['What happened', 'What helps'], ['I changed a file and want the old one back', '`~git restore cart.py`'], ['I added too much', '`~git restore --staged cart.py`'], ['A typo in the last message', '`~git commit --amend`, only if it was not pushed yet'], ['An old commit was a mistake', '`~git revert a1b2c3`: a new commit that undoes it'], ['Everything is on fire', '`~git reflog`: Git remembers even what you think is lost']),
        key('What was committed is nearly impossible to lose. What was never committed is gone.'),
      ),
    ],
    ['add chooses, commit saves, push sends.', 'Small commits with a message that says what and why.', 'A branch for each task, a pull request, somebody reads it.', 'Conflict: decide, delete the markers, test, commit.', 'Never passwords or keys. If it happened: change them at once.'],
    [
      pick('What does `~git add` do?', ['It chooses what goes into the next commit', 'It sends everything to GitHub', 'It adds a new user', 'It adds up numbers'], 'Packing the box. commit closes it.'),
      pick('Which file belongs into .gitignore?', ['.env', 'README.md', 'main.py', 'LICENSE'], 'It holds passwords. They do not belong into any repository.'),
      order('Working on a task in a team.', ['git pull', 'git switch -c my-task', 'Work, add, commit', 'git push', 'Open a pull request'], 'And then somebody else reads it.'),
    ],
  ),
];

export const LAB1 = lab(
  'The attendance sheet',
  'A table, a map, a set and some dirty text',
  note(
    'The job',
    'The class of 40 signs in with a tablet at the door. The tablet writes lines like this one, and it does not check anything:',
    raw('txt', `Mon, Ana
Mon,ben
Mon,  CARLA
Tue,Ana
Tue,Ana
Wed,Ben`),
    'You want to know: who was there how often? Who was there **every** day? And who signed in twice, for a friend?',
  ),
  fill('First clean up. Every name should look the same: small letters, no blanks. It should print ana, ben, carla.', 'lines: arr<str> = ["Mon, Ana", "Mon,ben", "Mon,  CARLA"]\nfor l in lines\n    parts = l.split(",")\n    name = parts[[[1|0]]].trim().[[lower|upper]]()\n    print name', 'Place 0 is the day, place 1 the name.'),
  fill('Now count. How often did Ana sign in? It should print 3.', 'names: arr<str> = ["ana", "ben", "carla", "ana", "ana", "ben"]\ncount: map<str, int> = {}\nfor n in names\n    count[n] = count.get(n, 0) + [[1|2]]\nprint count["ana"]\nprint [[count.len|names.len]]', 'Three different people in the map. The list has six entries.'),
  note('Three times?', 'There were only three days, and Ana signed in on Monday and twice on Tuesday. So a simple count is wrong. We need to know on how many **different days** she was there.', 'The trick: put day **and** name together into a set. A set takes everything only once.'),
  fill('Count each person only once a day. It should print 2.', 'days: arr<str> = ["mon", "tue", "tue"]\nseen: set<str> = set()\nana = 0\nfor d in days\n    who = d + "-ana"\n    if who [[not in|in]] seen\n        seen.add(who)\n        ana += 1\nprint ana', 'The second “tue-ana” is in the set already.'),
  fill('And whoever is in the set already has signed in twice. Print the days on which that happened: tue.', 'days: arr<str> = ["mon", "tue", "tue"]\nseen: set<str> = set()\nfor d in days\n    if d in seen\n        print [[d|"mon"]]\n    seen.add(d)', 'First look, then add. The other way round everybody would be a cheater.'),
  note('As a table', 'For the dean it has to be a table: rows are students, columns are days. 1 means present.', table(['', 'Mon', 'Tue', 'Wed'], ['Ana', '1', '1', '0'], ['Ben', '1', '0', '1'], ['Carla', '1', '1', '1'])),
  fill('Who was there every day? It should print Carla.', 'names: arr<str> = ["Ana", "Ben", "Carla"]\nt: arr<arr<int>> = [[1, 1, 0], [1, 0, 1], [1, 1, 1]]\nfor r in 0..3\n    days = 0\n    for c in 0..3\n        days += t[r][c]\n    if days == [[3|2]]\n        print names[[[r|days - 3]]]', 'A row of ones adds up to the number of days.'),
  fill('How many were there on Tuesday? It should print 2.', 't: arr<arr<int>> = [[1, 1, 0], [1, 0, 1], [1, 1, 1]]\ntuesday = 0\nfor r in 0..3\n    tuesday += t[[[r|1]]][[[1|0]]]\nprint tuesday', 'The column stands still, the row runs.'),
  pick('The list of 40 names is searched for every line of the tablet, and there are 200,000 lines from the whole year. It takes forever. What do you change?', ['Use a map from name to row number', 'Buy a faster computer', 'Sort the lines', 'Read only half of the lines'], 'A map finds the row at once instead of looking at up to 40 names each time.'),
  pick('Somebody signs in as “Ana M.” and another day as “Ana Mendoza”. What helps?', ['Let people sign in with their student number', 'Nothing, computers are stupid', 'A longer regular expression', 'Print the names bigger'], 'Names are not keys. Numbers that belong to exactly one person are.'),
);

export const LAB2 = lab(
  'A month at the store',
  'From lines in a file to the answer that the owner wants',
  note(
    'The file',
    'Aling Nena’s cash register saves every sale as one line: date, product, how many, price. The month has 3,000 of them. We practice with six.',
    raw('txt', `2026-03-01,rice,2,55
2026-03-01,egg,12,9
2026-03-02,load,1,50
2026-03-02,egg,6,9
2026-03-03,rice,1,55
2026-03-03,sardines,3,25`),
  ),
  fill('One line first. How much was it? It should print 110.', 'line = "2026-03-01,rice,2,55"\nparts = line.split(",")\nn = num(parts[[[2|1|0]]])\nprice = num(parts[[[3|2]]])\nprint n * price', 'Date is 0, product 1, how many 2, price 3.'),
  value('Do it once by hand, so that you know what must come out: the total of all six lines.', 452, 'Rice 110, eggs 108, load 50, eggs 54, rice 55, sardines 75. Together 452.'),
  fill('Now all of them.', 'lines: arr<str> = ["2026-03-01,rice,2,55", "2026-03-01,egg,12,9", "2026-03-02,load,1,50", "2026-03-02,egg,6,9", "2026-03-03,rice,1,55", "2026-03-03,sardines,3,25"]\ntotal = 0\nfor l in lines\n    parts = l.split(",")\n    n = num(parts[2])\n    price = num(parts[3])\n    total [[+=|=]] n * price\nprint total', 'Add, do not replace.'),
  note('What sells best?', 'Now group by product. That is always a map: the key is what you group by, the value is what you add up.'),
  fill('How many eggs were sold? It should print 18.', 'lines: arr<str> = ["2026-03-01,rice,2,55", "2026-03-01,egg,12,9", "2026-03-02,egg,6,9"]\nsold: map<str, int> = {}\nfor l in lines\n    parts = l.split(",")\n    what = parts[1]\n    n = num(parts[2])\n    sold[what] = sold.get(what, 0) + [[n|1]]\nprint sold["egg"]', 'Add the number of pieces, not 1 for each line.'),
  fill('And per day? Take the date as the key. It should print 218.', 'lines: arr<str> = ["2026-03-01,rice,2,55", "2026-03-01,egg,12,9", "2026-03-02,egg,6,9"]\nday: map<str, int> = {}\nfor l in lines\n    parts = l.split(",")\n    d = parts[[[0|1]]]\n    n = num(parts[2])\n    price = num(parts[3])\n    day[d] = day.get(d, 0) + n * price\nprint day["2026-03-01"]', '110 for rice and 108 for eggs.'),
  pick('Line 1,877 of the real file says `~2026-03-14,egg,,9`. What happens in your program?', ['The empty text cannot be turned into a number, and it fails', 'It counts as 1', 'It counts as 0', 'The line is skipped by itself'], 'In some languages it crashes, in others a wrong value slips in. Both are bad, the second is worse.'),
  pick('What should it do instead?', ['Skip the line, count it, and report “1 line was not readable: line 1877”', 'Stop the whole report', 'Skip it and say nothing', 'Guess 12, because eggs are sold by the dozen'], 'The owner gets her report, and knows that something is missing.'),
  order('Bring the parts of the program in order.', ['Read the lines from the file', 'Check and convert each line', 'Group and add up', 'Sort by amount', 'Print the report'], 'Input, rules, output. Only the first and the last know where things come from and go to.'),
  pick('The report should also work on a web page. Which parts do you have to change?', ['Only the last one', 'All of them', 'Only the first one', 'None, it works by itself'], 'If the rules do not print anything, only the output changes.'),
);

export const PROJECT = project(
  'The grade book',
  'Everything from this subject in one program: files, maps, errors, sorting, tests',
  note(
    'The order',
    'A teacher keeps grades in a file and wants to know: the average of everybody, a ranking, who is in danger. And it must not crash, because she does that at eleven in the evening before the deadline.',
    raw('txt', `name,quiz1,quiz2,exam
Ana,90,85,88
Ben,60,55,48
Carla,95,x,91
Dan,72,80,75`),
    'Carla’s second quiz says “x”. It was too late in the evening.',
  ),
  order('Plan first. What does the program do, step by step?', ['Read the file', 'Skip the first line', 'Split each line and check it', 'Calculate the average', 'Sort by average', 'Print the ranking and the warnings'], 'Six small jobs. Each one gets a {fn}, and each one can be tested alone.'),
  sort('Which file does it go into?', { storage: ['Read the lines from the disk'], rules: ['Average of three grades', 'Who is in danger?'], report: ['Print the ranking', 'Two decimals, right-aligned'] }, 'The rules do not know that there is a file, and do not print.'),
  note('The average', 'Quizzes count 25% each, the exam 50%. As whole numbers: add quiz 1, quiz 2 and two times the exam, divide by 4.'),
  value('By hand first: Ana has 90, 85, 88. What is (90 + 85 + 2 × 88) / 4, without decimals?', 87, '90 + 85 + 176 = 351, divided by 4 is 87.75. Without decimals: 87.'),
  fill('Now as code, with a test right behind it. It should print ok twice.', 'fn average(q1: int, q2: int, exam: int) -> int\n    return (q1 + q2 + exam * [[2|1]]) / [[4|3]]\n\nif average(90, 85, 88) == 87\n    print "ok"\nif average(60, 55, 48) == 52\n    print "ok"', 'The exam counts twice, so there are four parts.'),
  note('The dirty line', 'What do you do with “x”? You do not know what it was. A 0 would be unfair, a guess would be a lie. So: leave Carla out of the ranking, and **say so**.'),
  fill('Is it a number? It should print Ana and Dan, and say that Carla is not readable.', 'fn digits(x: str) -> bool\n    if x.len == 0\n        return false\n    for c in x\n        if c < \'0\' [[or|and]] c > \'9\'\n            return false\n    return [[true|false]]\n\nlines: arr<str> = ["Ana,85", "Carla,x", "Dan,80"]\nfor l in lines\n    parts = l.split(",")\n    if digits(parts[1])\n        print parts[0]\n    else\n        print "Not readable: {l}"', 'A sign that is smaller than 0 **or** greater than 9 is no digit. If no sign was wrong, it is a number. And an empty text is none.'),
  pick('What do you test for `~digits`?', ['"85", "x", "" and "8a"', '"1", "2", "3" and "4"', 'Only "85"', 'Nothing, it is simple'], 'Normal, wrong, empty, half wrong. Especially empty.'),
  fill('The ranking. Swap two if they stand in the wrong order: best first. It should print Ana, Dan, Ben.', 'names: arr<str> = ["Ben", "Ana", "Dan"]\navg: arr<int> = [52, 87, 75]\nfor i in 0..3\n    for j in 0..2\n        if avg[j] [[<|>]] avg[j + 1]\n            swap avg[j], avg[j + 1]\n            swap names[j], names[j + 1]\nfor n in names\n    print n', 'If the left one is smaller, it has to go to the right. And the names have to go along.'),
  pick('In real life you would not write this sorting yourself. What would you do?', ['Use the sort of the language and tell it by what to sort', 'Sort by hand', 'Not sort at all', 'Copy it from a friend'], 'One line, faster, and tested by millions of people.'),
  fill('Who is in danger? Less than 60. It should print one name and then 1.', 'names: arr<str> = ["Ana", "Dan", "Ben"]\navg: arr<int> = [87, 75, 52]\nn = 0\nfor i in 0..names.len\n    if avg[i] [[<|>=]] 60\n        print names[i]\n        n += 1\nprint n', 'With >= it would list the ones who are safe.'),
  order('It works. How do you save it with Git?', ['git status', 'git add', 'git commit -m "Add ranking and warnings"', 'git push'], 'Look first, then pack, then close, then send.'),
  pick('The teacher’s file has real names and grades. Does it belong into the repository?', ['No. Put it into .gitignore, and commit an invented example', 'Yes, the program needs it', 'Yes, if the repository is private', 'Only the grades'], 'Grades are personal data. An example with Ana and Ben does the same job.'),
  pick('Next year the grades come from a database. What has to change?', ['Only the part that reads them', 'Everything', 'The ranking', 'The tests of the average'], 'That is what the layers are for. You will be glad about it in Information Management.'),
);
