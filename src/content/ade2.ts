/** Applications Development, second half: lists, screens, data that stays, the network, and what is coming. */
import { across, bar, btn, card, fab, field, item, phone, phones, tx, wait } from './phone.ts';
import { careful, fillraw, graph, int, key, lesson, list, match, note, one, order, pick, project, raw, sort, steps, table, value, type Maker } from './types.ts';

const together: Maker = (r) => {
  const [a, b, c] = [int(r, 1, 4), int(r, 1, 4), int(r, 1, 4)];
  const par = r() < 0.5;
  return value(
    `Three questions to a server take ${a}, ${b} and ${c} seconds. You ask them ${par ? 'all **at the same time**, with async' : 'one **after the other**'}. After how many seconds do you have everything?`,
    par ? Math.max(a, b, c) : a + b + c,
    par ? `They run next to each other. The slowest one decides: ${Math.max(a, b, c)}.` : `${a} + ${b} + ${c} = ${a + b + c}. With async it would only be ${Math.max(a, b, c)}.`,
  );
};
const update: Maker = (r) => {
  const [old, step] = [int(r, 3, 40), one(r, [1, 1, 1, 5])];
  return pick(`In the store there is versionCode ${old}. Which one can the next update have?`, [String(old + step), String(old), String(old - 1), '1.0.' + (old + 1)], 'A whole number that is bigger than the last one. What people see is versionName.');
};

export const ADE2 = [
  lesson(
    'Lists that never end',
    'show a hundred things and only build the ten that are visible',
    [
      note(
        'A Column with a thousand children',
        'You have 1,000 products, and put them into a Column with a loop. It works. It takes three seconds, eats memory, and stutters. Why? It builds **all** 1,000, although only nine fit on the screen.',
        '**LazyColumn** is lazy, in the best sense: it only builds what can be seen. If you scroll, it reuses the rows at the top for those at the bottom.',
        raw('kotlin', `data class Product(val id: Int, val name: String, val pesos: Int)

@Composable
fun ProductList(products: List<Product>) {
    LazyColumn {
        items(products, key = { it.id }) { p ->
            ProductRow(p)
        }
    }
}`),
        phone(bar('Products', '🔍'), item('Rice, 1 kg', 'Food', '₱55'), item('Eggs', 'Food', '₱9'), item('Candle', 'Home', '₱12'), item('Shampoo', 'Care', '₱8'), fab()),
      ),
      pick('What is the difference between Column and LazyColumn?', ['LazyColumn only builds the rows that are visible', 'LazyColumn is slower', 'Column cannot hold text', 'LazyColumn sorts the list'], 'For five entries in a menu, a Column is just right. For anything that can grow: lazy.'),
      note(
        'What is the key for?',
        'You delete the second row. Without a key, Compose thinks: position 2 has different content now, position 3 as well, and so on. It draws everything anew, and the tick that belonged to “Eggs” suddenly stands at “Candle”.',
        'With `key = { it.id }` it knows: **this one** is gone, the others have moved up. You need it for animations, too.',
        key('Every row in a list needs an id that belongs to the thing, not to its position.'),
      ),
      pick('Which one is a good key?', ['The id from the database', 'The position in the list', 'A random number', 'The name'], 'The position changes when you sort. A random number is a new one each time. Two products can have the same name.'),
      fillraw('A list with a headline, and all expenses below it.', 'kotlin', `LazyColumn {
    [[item|items]] { Text("This week", style = MaterialTheme.typography.titleLarge) }
    [[items|item]](expenses, key = { [[it.id|it]] }) { e ->
        ExpenseRow(e)
    }
}`, 'item for a single thing, items for a list. Both may be mixed as you like.'),
      note(
        'A row that looks like something',
        raw('kotlin', `@Composable
fun ProductRow(p: Product, onClick: () -> Unit) {
    Card(
        onClick = onClick,
        modifier = Modifier.fillMaxWidth().padding(8.dp)
    ) {
        Row(Modifier.padding(16.dp)) {
            Text(p.name, Modifier.weight(1f))
            Text("₱\${p.pesos}", fontWeight = FontWeight.Bold)
        }
    }
}`),
        phone(card(across('between', tx('Rice, 1 kg'), '<b>₱55</b>')), card(across('between', tx('A product with a really long name that does not fit'), '<b>₱1,299</b>'))),
        '`weight(1f)` lets the name take whatever the price leaves over. So long names wrap, instead of pushing the price off the screen. Always test with the **longest** name that you can find.',
      ),
      note(
        'The empty list',
        'What does somebody see who opens your app for the first time? Nothing. A white screen. Is it broken?',
        phones(['bad', bar('Expenses')], ['good', bar('Expenses'), '<div class="wait">🪙</div>', tx('No expenses yet', 'mid'), tx('Lucky you. Press + when that changes.', 'mid small gray'), fab()]),
        raw('kotlin', `if (expenses.isEmpty()) {
    EmptyHint("No expenses yet. Press + when that changes.")
} else {
    ExpenseList(expenses)
}`),
        'The empty screen is the first one that people see, and the last one that programmers think of.',
      ),
      order('Your list stutters. What do you check?', ['Is it a LazyColumn?', 'Does each row have a key?', 'Are the pictures much too big?', 'Do I calculate something heavy inside of a row?'], 'And measure in the release version. The debug version always stutters.'),
      fillraw('Search: only show what fits. Calculated, not stored.', 'kotlin', `data class P(val name: String)
val all = listOf(P("Rice"), P("Ice candy"), P("Eggs"))
val search = "ice"

val shown = all.[[filter|map]] { it.name.[[contains|equals]](search, ignoreCase = [[true|false]]) }
println(shown.map { it.name })`, 'Rice contains ice as well. Computers are precise, not clever.', { out: '[Rice, Ice candy]' }),
      sort('Column or LazyColumn?', { Column: ['Four settings', 'Name, address, phone number'], LazyColumn: ['All songs', 'Chat messages', 'Search results'] }, 'The question is: can it grow?'),
    ],
    ['LazyColumn only builds what is visible.', 'Every row needs a key: the id, not the position.', '`item { }` for one, `items(list) { }` for many.', 'weight(1f): take the rest. Test with long names.', 'Think of the empty list first.'],
    [
      pick('You have 5,000 messages. What do you use?', ['LazyColumn', 'Column with a loop', 'Row', '5,000 activities'], 'Only the visible ones are built.'),
      pick('What happens if you leave out the key and delete a row?', ['States like ticks can jump to the wrong row', 'Nothing can be deleted', 'The list is sorted', 'The app does not compile'], 'It goes by the position, and that has changed.'),
    ],
  ),

  lesson(
    'More than one screen',
    'move between screens, hand something over, and use other apps',
    [
      note(
        'A stack of paper',
        'Each new screen is laid **on top** of the last one. The back button takes the top sheet away. That is a stack, and you know it from Data Structures. It is called the **back stack**.',
        raw('kotlin', `@Serializable object Home
@Serializable data class Detail(val id: Int)

@Composable
fun App() {
    val nav = rememberNavController()
    NavHost(nav, startDestination = Home) {
        composable<Home> {
            HomeScreen(onOpen = { id -> nav.navigate(Detail(id)) })
        }
        composable<Detail> { entry ->
            val detail: Detail = entry.toRoute()
            DetailScreen(detail.id, onBack = { nav.popBackStack() })
        }
    }
}`),
        phones(['Home', bar('Expenses'), item('Lunch', 'today', '₱75'), item('Jeepney', 'today', '₱13')], ['Detail(1)', bar('‹ Lunch'), tx('₱75', 'big'), tx('Karinderya, 12:10', 'small gray'), btn('Delete', 'red')]),
      ),
      pick('You are on: Home, List, Detail. You press back twice. Where are you?', ['Home', 'List', 'Detail', 'Outside of the app'], 'Two sheets are taken away. One more, and you are outside.'),
      fillraw('Open the detail screen of an expense, and go back.', 'kotlin', `ExpenseRow(e, onClick = { nav.[[navigate|open]](Detail([[e.id|e]])) })

IconButton(onClick = { nav.[[popBackStack|navigate]]() }) {
    Icon(Icons.Default.ArrowBack, contentDescription = "Back")
}`, 'You hand over the id, not the whole object.'),
      note(
        'Only the number',
        'Why not the whole object? Because then there would be **two** of them: the one in the list, and the copy on the next screen. If you change one, the other is old. So: hand over the id, and let the screen get the rest from the database.',
        'And another rule: a screen does **not know** the navigation. It only says “somebody has pressed on 5”. What happens then is decided by the one above it. So you can use the screen elsewhere, and show it in a preview.',
      ),
      note(
        'Asking other apps: intents',
        'You do not have to build a map, a camera, or a way to send mails. You **ask** Android: who can do this? That is called an **intent**, an intention.',
        raw('kotlin', `// Open the dialer with a number
val call = Intent(Intent.ACTION_DIAL, Uri.parse("tel:1326"))
context.startActivity(call)

// Share a text: the user chooses the app
val send = Intent(Intent.ACTION_SEND).apply {
    type = "text/plain"
    putExtra(Intent.EXTRA_TEXT, "I have ₱120 left until Friday")
}
context.startActivity(Intent.createChooser(send, "Share with"))`),
        table(['Kind', 'You say'], ['**explicit**', 'exactly which screen: mostly one of your own'], ['**implicit**', 'what you want done. Android finds somebody']),
      ),
      sort('Which kind of intent?', { Implicit: ['Show this place on a map', 'Share this picture', 'Open this web page'], Explicit: ['Open the settings screen of my own app'] }, 'With an implicit one, the user decides which map he likes. That is polite, and less work for you.'),
      note(
        'Permission, please',
        'Camera, location, microphone, contacts: for these you have to ask, **while the app is running**, and the person may say no.',
        steps('Ask only at the moment in which it makes sense: when he presses on the camera, not at the start', 'Say why, in one sentence, before the question of the system comes', 'If he says no: the app goes on working, just without that', 'If he says no twice, Android does not ask anymore. Then only the way over the settings is left'),
        careful('An app that asks for contacts, location and microphone at the first start is deleted. Or it should be.'),
      ),
      pick('Your app wants to scan a receipt. When do you ask for the camera?', ['When somebody presses “Scan receipt”', 'At the first start', 'During the installation', 'Never, simply use it'], 'Then the question answers itself, and nearly everybody says yes.'),
      match('What does it do?', { NavHost: 'a list of all screens, and where it begins', 'navigate(…)': 'puts a screen on top of the stack', 'popBackStack()': 'takes the top one away', 'ACTION_DIAL': 'opens the dialer, but does not call' }, 'With ACTION_DIAL the person still presses on “call” himself. That is why you need no permission for it.'),
    ],
    ['Screens lie in a stack. Back takes the top one away.', 'Hand over the id, not the object.', 'A screen reports what was pressed, others decide where to go.', 'Intents: let other apps do what they do better.', 'Ask for permission at the moment when it makes sense.'],
    [
      pick('What do you hand over to a detail screen?', ['The id', 'The whole object', 'The screen before it', 'Nothing'], 'And the screen gets the current data itself.'),
      pick('What is an implicit intent?', ['A wish that any suitable app can fulfill', 'A secret permission', 'A screen of your own', 'An error'], 'Android asks around who can do it.'),
    ],
  ),

  lesson(
    'The brain behind the screen',
    'separate logic from drawing with a ViewModel',
    [
      note(
        'When a screen knows too much',
        'Your screen draws, calculates, loads, saves, sorts. 400 lines. When you turn it, it loads everything again. And testing it? Only by hand.',
        'So you divide the work. The screen **draws**. The **ViewModel** thinks, and it survives turning.',
        graph([['s', 'Screen---draws, reports taps', 0, 0, 'blue'], ['v', 'ViewModel---holds state, decides', 0, 1, 'gold'], ['r', 'Repository---where from? where to?', 0, 2], ['d', 'Database', 0, 3, 'db'], ['n', 'Network', 1, 3]], [['s', 'v', 'events, state', 'both'], ['v', 'r', '', 'both'], ['r', 'd', '', 'both'], ['r', 'n', '', 'both']]),
        key('State flows down, events flow up. And nobody jumps over a floor.'),
      ),
      sort('Who does it?', { Screen: ['Draw the total in red', 'Report that somebody pressed on Save'], ViewModel: ['Decide if the input is valid', 'Hold the list and the filter'], Repository: ['Ask the server, or take what is stored'] }, 'A test: if tomorrow you built the same app for a watch, what could stay as it is? Everything except for the screen.'),
      note(
        'One of them, complete',
        raw('kotlin', `class CounterViewModel : ViewModel() {
    private val _count = MutableStateFlow(0)
    val count: StateFlow<Int> = _count.asStateFlow()

    fun add() {
        _count.update { it + 1 }
    }
}

@Composable
fun CounterScreen(vm: CounterViewModel = viewModel()) {
    val count by vm.count.collectAsStateWithLifecycle()
    Button(onClick = { vm.add() }) {
        Text("$count passengers")
    }
}`),
        list('**StateFlow**: a value that can be watched, like a tap that always gives the latest one', 'Two names: `_count` can be changed, but only in here. `count` is what others see, and they can only read', '`collectAsStateWithLifecycle`: turns it into state for Compose, and stops listening when nobody is looking'),
      ),
      pick('Why is `_count` private and `count` public?', ['So that only the ViewModel can change the value', 'To save memory', 'Because of the spelling', 'So that it is faster'], 'Encapsulation, like in OOP: whoever wants to change something has to ask. Here: `add()`.'),
      fillraw('A ViewModel for a search.', 'kotlin', `class SearchViewModel : [[ViewModel|Activity]]() {
    [[private|public]] val _text = MutableStateFlow("")
    val text = _text.asStateFlow()

    fun type(new: String) {
        _text.[[value|text]] = new
    }
}`, 'Inside changeable, outside only readable, and a function with a name that says what happened.'),
      note(
        'One state for the whole screen',
        'With five separate values, there are combinations that make no sense: loading **and** error at the same time. Better one object:',
        raw('kotlin', `data class UiState(
    val expenses: List<Expense> = emptyList(),
    val loading: Boolean = false,
    val error: String? = null,
) {
    val total get() = expenses.sumOf { it.pesos }
}

fun remove(e: Expense) = _state.update { old ->
    old.copy(expenses = old.expenses - e)
}`),
        'There it is again, `copy`: you never change the old state, you make a new one. So Compose sees that something has changed. If you only call `add` on the same list, it sees the same list, and nothing happens on the screen.',
      ),
      pick('You call `state.expenses.add(e)` on a mutable list, and the screen stays the same. Why?', ['It is still the same list object, so no change was noticed', 'The list is full', 'add needs a permission', 'The phone is too slow'], 'Make a new list: `old.expenses + e`.'),
      note(
        'What must not be in there',
        table(['Not in the ViewModel', 'Why'], ['Text, Button, Color', 'it should not know what it looks like'], ['Context, Activity', 'it lives longer than the activity. If it holds on to it, the old one can never be cleaned up: a memory leak'], ['“Navigate to screen 2”', 'it says **what** happened: “saved”. Where to go is decided by the screen']),
      ),
      note(
        'And now you can test it',
        raw('kotlin', `@Test
fun adding_makes_the_total_bigger() {
    val vm = BaonViewModel()
    vm.add("Lunch", 75)
    vm.add("Jeepney", 13)
    assertEquals(88, vm.state.value.total)
}`),
        'No phone, no emulator, 20 milliseconds. That is the real reward for the separation.',
      ),
      order('Somebody presses “Save”. Bring it in order.', ['The screen calls vm.save()', 'The ViewModel checks the input', 'The repository writes it into the database', 'The state changes', 'The screen is drawn anew'], 'A circle again. You will find it in every modern app.'),
      match('What is the right place?', { 'Is the amount valid?': 'ViewModel', 'How big is the headline?': 'Screen', 'SELECT * FROM expense': 'Database', 'First the cache, then the server': 'Repository' }, 'In your capstone you will be asked exactly this. Now you have an answer.'),
    ],
    ['Screen draws, ViewModel thinks, repository gets.', 'A ViewModel survives turning.', '`_state` private and changeable, `state` public and readable.', 'Never change the old state: copy.', 'No views and no context in the ViewModel.'],
    [
      pick('What does a ViewModel survive?', ['Turning the phone', 'Closing the app', 'Deleting the app', 'A restart of the phone'], 'For the rest you need a database.'),
      pick('Why should a ViewModel not hold an Activity?', ['The old activity could never be cleaned up', 'It is too big', 'It is forbidden by the store', 'Then it cannot count'], 'It lives longer than the activity.'),
    ],
  ),

  lesson(
    'Data that stays',
    'store things on the phone with Room, and let the screen follow the database',
    [
      note(
        'SQLite in every pocket',
        'In every Android phone there is a real database: SQLite. You already speak its language, from Information Management. **Room** is a thin layer above it: you write Kotlin and SQL, and it checks your SQL **while compiling**.',
        'It has three parts. The table:',
        raw('kotlin', `@Entity
data class Expense(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val what: String,
    val pesos: Int,
    val day: String,
)`),
        'The questions:',
        raw('kotlin', `@Dao
interface ExpenseDao {
    @Query("SELECT * FROM Expense ORDER BY id DESC")
    fun all(): Flow<List<Expense>>

    @Insert
    suspend fun add(e: Expense)

    @Delete
    suspend fun remove(e: Expense)
}`),
        'And the database itself:',
        raw('kotlin', `@Database(entities = [Expense::class], version = 1)
abstract class AppDb : RoomDatabase() {
    abstract fun expenses(): ExpenseDao
}`),
      ),
      match('Which part is it?', { '@Entity': 'a table', '@Dao': 'the questions to it', '@Database': 'brings both together', '@PrimaryKey': 'the id' }, 'DAO: data access object. The only place in your app where there is SQL.'),
      fillraw('All expenses of one day, the most expensive one first.', 'kotlin', `@Query("SELECT * FROM Expense WHERE day = [[:day|day]] ORDER BY pesos [[DESC|ASC]]")
fun onDay(day: String): Flow<List<Expense>>`, 'With the colon you use the parameter of the function. Room puts it in safely, so there is no SQL injection.'),
      note(
        'The live wire',
        'Look at `all()`: it does not give back a list, but a **Flow** of lists. A flow is like a water pipe: whenever something changes in the table, a new list comes out.',
        raw('kotlin', `class BaonViewModel(private val dao: ExpenseDao) : ViewModel() {
    val expenses = dao.all().stateIn(
        viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList()
    )

    fun add(what: String, pesos: Int) = viewModelScope.launch {
        dao.add(Expense(what = what, pesos = pesos, day = today()))
    }
}`),
        'After `add` you do **not** have to refresh the list. The database reports the change, the flow gives a new list, the screen draws itself. You never write “refresh” again.',
        key('The database is the truth. The screen only shows it.'),
      ),
      pick('You insert an expense. What do you have to do so that the list on the screen shows it?', ['Nothing, the Flow reports it', 'Restart the app', 'Call all() again', 'Draw the row by hand'], 'As long as you ask with Flow and not only once.'),
      note(
        'Never on the main thread',
        'The `suspend` in front of a function means: this can take a while, it may be paused. The main thread draws the screen, 60 or 120 times a second. If it waits for the disk, the picture freezes. Room simply refuses, and crashes with a clear message. That is a kindness.',
        '`viewModelScope.launch { … }` starts something on the side. And if the ViewModel dies, everything in it is stopped, too.',
      ),
      pick('What does `suspend` mean?', ['The function may be paused without blocking the thread', 'The function is slow', 'The function is forbidden', 'The function runs forever'], 'More about that in the next class.'),
      note(
        'Version 2',
        'You add a column `kind`. On your phone: crash. The old table does not have this column. What now?',
        table(['Way', 'What happens'], ['Delete the app, install it again', 'fine for you, while developing'], ['`fallbackToDestructiveMigration`', 'deletes **all data of all users**'], ['Migration', 'the right way: ALTER TABLE, once, for everybody']),
        raw('kotlin', `val MIGRATION_1_2 = object : Migration(1, 2) {
    override fun migrate(db: SupportSQLiteDatabase) {
        db.execSQL("ALTER TABLE Expense ADD COLUMN kind TEXT NOT NULL DEFAULT 'other'")
    }
}`),
        careful('The second way is in many tutorials, because it is short. It has erased many years of diaries.'),
      ),
      order('You change a table in an app that is already used.', ['Change the entity', 'Increase the version of the database', 'Write a migration', 'Test it with a copy of an old database', 'Publish the update'], 'Step four is the one that everybody skips. Once.'),
      note(
        'Small things do not need a database',
        'Dark or light? Which language? For settings there is **DataStore**: name and value, nothing else. (In old code you find `SharedPreferences`. The same idea, older.)',
        sortNote(),
      ),
      sort('Where does it go?', { DataStore: ['Dark mode on or off', 'The name of the user'], Room: ['2,000 expenses', 'Tasks with date and category'], 'Encrypted storage': ['The token of the login'] }, 'Lists that you want to search, sort and filter belong into a database.'),
    ],
    ['Entity: the table. DAO: the questions. Database: both together.', 'Flow reports every change, the screen follows.', 'suspend and viewModelScope: never wait on the main thread.', 'If the table changes, you need a migration.', 'Settings go into DataStore.'],
    [
      pick('What is a DAO?', ['The interface with the questions to the database', 'A table', 'A screen', 'A kind of thread'], 'Data access object.'),
      pick('What does Room check while compiling?', ['Whether your SQL is right', 'Whether the phone has enough space', 'The spelling of the texts', 'The internet'], 'A typing mistake in a column name does not even get onto the phone.'),
      fillraw('How much was spent in total?', 'kotlin', `@Query("SELECT [[SUM(pesos)|COUNT(pesos)]] FROM Expense")
fun total(): Flow<Int?>`, 'With a question mark, because the sum of an empty table is NULL.'),
    ],
  ),

  lesson(
    'Asking the world',
    'load data from a server without freezing the app, and show what happens in the meantime',
    [
      note(
        'Waiting without standing around',
        'A **coroutine** is a piece of work that can take a break. While it waits for the server, the thread does something else. Like a cook: he puts the rice on, and cuts the onions in the meantime. He does not stand in front of the pot.',
        raw('kotlin', `import kotlinx.coroutines.*

fun main() = runBlocking {
    launch {
        delay(200)
        println("the rice is ready")
    }
    println("I am cutting onions")
}`, { out: 'I am cutting onions\nthe rice is ready' }),
        table(['Word', 'Means'], ['`suspend fun`', 'may take a break'], ['`launch { }`', 'begin, I do not need an answer'], ['`async { }` and `await()`', 'begin, I will collect the answer later'], ['`delay(200)`', 'a break of 200 ms, without blocking']),
      ),
      pick('What is printed first in the example?', ['I am cutting onions', 'the rice is ready', 'Both at the same time', 'Nothing'], 'launch only starts it. The line below goes on at once.'),
      note(
        'Two things at once',
        raw('kotlin', `import kotlinx.coroutines.*

suspend fun weather(): String { delay(300); return "rain" }
suspend fun traffic(): String { delay(300); return "EDSA" }

fun main() = runBlocking {
    val w = async { weather() }
    val t = async { traffic() }
    println("\${w.await()} and \${t.await()}")
}`, { out: 'rain and EDSA' }),
        'That takes 300 ms, not 600. Without `async`, one after the other, it would be double.',
      ),
      note(
        'Retrofit: an interface is enough',
        'You describe **what** the server can do. The library Retrofit writes the rest.',
        raw('kotlin', `@Serializable
data class Rate(val code: String, val pesos: Double)

interface MoneyApi {
    @GET("rates/{code}")
    suspend fun rate(@Path("code") code: String): Rate
}

val api = Retrofit.Builder()
    .baseUrl("https://api.example.com/")
    .addConverterFactory(Json.asConverterFactory("application/json".toMediaType()))
    .build()
    .create(MoneyApi::class.java)`),
        'From `{"code": "USD", "pesos": 58.2}` a `Rate` object is made. And do not forget the manifest:',
        raw('html', '<uses-permission android:name="android.permission.INTERNET" />', { file: 'AndroidManifest.xml' }),
      ),
      pick('Everything is right, but every request fails at once. The app is brand new. What was forgotten, very often?', ['The INTERNET permission in the manifest', 'The icon', 'The version number', 'A bigger screen'], 'Everybody forgets it once. The message in Logcat even says so.'),
      note(
        'What everybody forgets: it goes wrong',
        'In your room the internet is always there. In the MRT, in the basement, on the island, it is not. A screen that loads has **three faces**:',
        phones(['loading', bar('Dollar'), wait('one moment')], ['ready', bar('Dollar'), tx('₱58.20', 'big'), tx('10:42', 'small gray')], ['failed', bar('Dollar'), tx('No connection', 'red'), btn('Try again', 'line')]),
        raw('kotlin', `sealed interface UiState {
    data object Loading : UiState
    data class Ready(val rate: Rate) : UiState
    data class Failed(val why: String) : UiState
}

fun load() = viewModelScope.launch {
    _state.value = UiState.Loading
    _state.value = try {
        UiState.Ready(api.rate("USD"))
    } catch (e: IOException) {
        UiState.Failed("No connection")
    }
}`),
      ),
      fillraw('Draw all three faces.', 'kotlin', `when (val s = state) {
    [[UiState.Loading|UiState.Wait]] -> CircularProgressIndicator()
    is UiState.Ready -> Text("₱\${[[s.rate.pesos|rate]]}")
    is UiState.Failed -> Column {
        Text(s.why)
        Button(onClick = { vm.[[load()|stop()]] }) { Text("Try again") }
    }
}`, 'After `is` the compiler knows what is in there. And no else: if you add a fourth state, it reports you.'),
      order('A clean request.', ['Set the state to Loading', 'Ask the server in a coroutine', 'Turn JSON into objects', 'Set the state to Ready, or to Failed', 'The screen follows'], 'If Loading is missing, people press the button four times.'),
      note(
        'Secrets do not belong in the app',
        'Many services want a **key**. You write it into the code: `val key = "sk-live-8812…"`. Now everybody has it. An APK can be unpacked in one minute, and there are programs that do nothing else all day.',
        list('Keys for paid services (AI, SMS, maps) stay on **your server**. The app asks your server', 'Never commit them to GitHub, not even “only for a moment”', 'If it happened: lock the key **at once**. Deleting the commit does not help, it is in the history'),
        'It has happened more than once that a student got a bill of several thousand dollars over a weekend.',
      ),
      pick('Your app is supposed to use a paid AI. Where does the key go?', ['On a server of your own that the app asks', 'Into strings.xml', 'Into the code, but encrypted', 'Into the manifest'], 'What is in the app can be read by anybody who has the app. Encrypted as well, because the key for that is also in there.'),
      note(
        'First show the old one',
        'The best apps never show an empty screen. They show at once what they knew yesterday, from Room, and ask the server in the background. Then the pattern looks like this: **server → database → screen**. The screen only knows the database.',
        'So your app also works in the tunnel. It is called **offline first**, and in the Philippines it is no luxury.',
      ),
    ],
    ['Coroutines wait without blocking.', 'launch without an answer, async and await with one.', 'Loading, ready, failed: always three faces.', 'Keys belong on the server, never into the app.', 'Offline first: server, database, screen.'],
    [together, together, pick('What does `launch` do?', ['Starts a coroutine and goes on at once', 'Starts the app', 'Waits for the result', 'Opens a screen'], 'If you need the result: async and await.'), pick('Which three states does a loading screen have?', ['Loading, ready, failed', 'Red, yellow, green', 'Start, middle, end', 'On, off, unknown'], 'Most people only build the middle one.')],
  ),

  lesson(
    'What is coming, and what only pretends to',
    'tell a useful new technology from a fashionable one, and say what each one can do',
    [
      note(
        'The curve of excitement',
        'New technologies nearly always go the same way: a small success, then everybody goes crazy, then the disappointment, and then, quietly, it becomes really useful. Only that nobody writes about it anymore.',
        drawn(),
        'If somebody says “this will change everything next year”, it is on the first hill. If somebody says “that was only hype”, it is in the valley. Both are often wrong about the time.',
      ),
      note(
        'AI in your app',
        table(['Way', 'Good', 'Watch out'], ['**On the device**', 'fast, free, private, offline', 'small models, only for certain things'], ['**Over an API**', 'very capable', 'costs money per question, needs internet, data leaves the phone']),
        'On the device you already get for free: reading text from a photo, recognizing barcodes, translating, finding faces. With **ML Kit** that is 20 lines. You do not have to train anything.',
        key('Do not ask: “How do I get AI into it?” Ask: “What annoys the person, and what is the simplest thing that helps?”'),
      ),
      sort('Where do you let it run?', { 'On the device': ['Read the amount from a receipt', 'Scan a QR code', 'Recognize a face in front of the camera'], 'Over an API': ['Summarize a text of 40 pages', 'Answer questions about a long contract'] }, 'With faces and receipts, one thing speaks for the device above all: the data does not leave it.'),
      note(
        'IoT: things with internet',
        'A small computer for 300 pesos, like an ESP32, plus a sensor. That becomes: a flood gauge at the creek, a light that switches itself off, an alarm for the freezer.',
        graph([['s', 'Sensor---water level', 0, 0], ['e', 'ESP32---reads, sends', 0, 1, 'gold'], ['b', 'Server---collects, warns', 0, 2, 'blue'], ['p', 'Phone---shows it', 0, 3]], [['s', 'e'], ['e', 'b', 'Wi-Fi, LoRa'], ['b', 'p', 'message']]),
        table(['Radio', 'Reaches', 'For'], ['Bluetooth LE', 'about 10 to 50 m', 'watch, lock, beacon'], ['Wi-Fi', 'the house', 'a lot of data'], ['LoRa', 'kilometers', 'very little data, battery for years'], ['Mobile', 'everywhere with a signal', 'costs load']),
        'The hardest thing is not the code. It is the rain, the battery, and the person who has to change it.',
      ),
      match('Which radio?', { 'Water level at a river, 4 km away': 'LoRa', 'A fitness watch': 'Bluetooth LE', 'A camera at the front door': 'Wi-Fi', 'Tracking a truck to Baguio': 'mobile network' }, 'Range, amount of data, power: you can only have two of the three.'),
      note(
        'AR, VR and the glasses',
        '**AR** puts things into the real picture: the sofa in your living room before you buy it, the arrow on the street. **VR** replaces the world completely: training for firefighters, without a fire.',
        'What works: measuring, trying on furniture, learning a dangerous job. What does not: anything for which a normal screen is enough. Nobody puts on glasses to read his mails.',
      ),
      note(
        'And the others, honestly',
        table(['Technology', 'Good for', 'Not good for'], ['**Blockchain**', 'a common list among people who trust nobody', 'nearly everything for which a database is enough'], ['**Quantum computers**', 'certain calculations in chemistry and with codes, some day', 'your app'], ['**5G**', 'many devices in one place', 'making a slow server fast'], ['**Wearables**', 'one glance, one tap', 'long texts']),
      ),
      pick('A school wants to store grades “on the blockchain”. What do you ask first?', ['Who does not trust whom here, and why is a database not enough?', 'Which color should the coin have?', 'How many graphics cards are there?', 'When do we start?'], 'The registrar is trusted already. And if a grade was wrong, it has to be corrected. That is exactly what a blockchain prevents.'),
      note(
        'Six questions for the next miracle',
        steps('Which problem of which **person** does it solve?', 'How do they solve it today, and what is wrong with that?', 'What would the **boring** solution look like?', 'Who has been using it for more than a year? Not: who has announced it?', 'What happens if the company behind it stops?', 'What does it cost at 10,000 users?'),
        'If the boring solution wins, take it. Boring means: thousands have already made the mistakes for you.',
      ),
      order('The boss comes from a conference: “We need this now!” What do you do?', ['Ask which problem it is supposed to solve', 'Compare it with the boring solution', 'Try it for one week, as small as possible', 'Show what came out, with numbers', 'Then decide'], 'One week is cheap. “We have been rebuilding for a year” is not.'),
      pick('Which sign speaks **for** a new technology?', ['Companies like yours have been using it quietly for two years', 'A famous person is talking about it', 'There is a coin for it', 'It has been announced for next year'], 'Boring use beats an exciting announcement.'),
    ],
    ['Hill, valley, and then it becomes useful.', 'AI on the device: private, free, offline. Over an API: capable, costs money.', 'Range, data, power: with radio you can have two of the three.', 'Ask for the problem and for the boring solution.', 'One week to try beats one year of rebuilding.'],
    [
      pick('Which radio sends little data over kilometers with little power?', ['LoRa', 'Wi-Fi', 'Bluetooth', 'Infrared'], 'For sensors far away.'),
      pick('What is the difference between AR and VR?', ['AR adds to the real world, VR replaces it', 'AR is older', 'VR is only for games', 'There is none'], 'A for augmented, V for virtual.'),
      pick('What is an advantage of AI on the device?', ['The data does not leave the phone', 'It knows more', 'It needs a fast connection', 'It costs per question'], 'And it works in the tunnel.'),
    ],
  ),

  lesson(
    'Into the hands of others',
    'build a signed app, give it to others, and survive the store',
    [
      note(
        'APK and AAB',
        table(['', 'APK', 'AAB (bundle)'], ['What', 'the finished app', 'the parts for all phones'], ['For', 'giving it away directly, testing', 'the Play Store'], ['Size', 'everything in it', 'each phone only gets what it needs']),
        'An **APK** can be sent over chat and installed. That is called sideloading. The store has wanted the **bundle** since 2021, and makes the right APK out of it for each phone.',
      ),
      note(
        'The signature',
        'Each app is **signed** with a key that only you have. Android checks: is this update from the same person as the last one? If not, it refuses.',
        steps('Build, Generate Signed App Bundle or APK', 'Create a keystore: a file with your key, and a password', 'Put both in a safe place. **Two** places', 'Never into GitHub'),
        careful('If you lose the key, you can never update your app again outside of the store. In the store, Google keeps one key for you, and you can have your own one replaced.'),
      ),
      pick('You have lost the keystore of an app that you give away as an APK. What now?', ['Existing users have to delete it and install a new one', 'Create a new key with the same password', 'Nothing, Android does not check that', 'Rename the file'], 'And with deleting, their data is gone as well. So: two copies, one of them not in your laptop.'),
      order('From the code to an update that arrives.', ['Increase versionCode', 'Build the release version', 'Sign it with the same key', 'Test the **release** version on a real phone', 'Hand it out'], 'The release version is different from the debug version: smaller, faster, and sometimes broken in a different way.'),
      note(
        'The Play Store',
        'What you need, as of the end of 2026:',
        list('An account: **25 dollars**, once', 'A private account has to do a **closed test** first: at least **12 people for 14 days** without a break', 'A recent target version of Android. In 2026 that is Android 16', 'A privacy policy, and honest answers about what data you collect', 'Icon, pictures, description, age rating'),
        'Then somebody looks at it. That takes from hours to a week. Refused? They say why. Mostly it is a form, not the code.',
        careful('Such rules change every year. Look into the Play Console help before you promise anybody a date.'),
      ),
      value('You begin the closed test on June 3 with 12 people. On which day of June are the 14 full days over at the earliest?', 17, '3 + 14 = 17. If one of them drops out in between, it may take longer. Clever people take 20 testers.'),
      note(
        'Without a store',
        'For your barangay, your org, your class: a link to the APK is enough. Whoever wants to install it has to allow it, and Android warns. That is right: with files like these, bank apps are being faked.',
        list('Only offer it over a page that really belongs to you', 'Say what it is allowed to do, and why', 'Say how updates come'),
        'Something is changing here. Since autumn 2026, Google has been introducing, country by country, that developers outside of the store also have to **prove who they are**. For students and hobbyists there is a free account for a small number of devices, and whoever really wants to install something unknown can still do it, after a waiting time. Look up how far it is when you get there.',
      ),
      note(
        'A page in the store that people read',
        table(['Not like this', 'Like this'], ['“The ultimate next-gen budgeting solution”', '“See how much baon is left until Friday”'], ['a screenshot of the login', 'a picture of the thing it is good for'], ['“Bug fixes and improvements”', '“The total was wrong after midnight. Fixed. Thank you, Jun!”']),
        'And answer reviews, especially the bad ones. “Does not work” with one star often becomes four, if somebody answers within a day.',
      ),
      pick('A review: “App is garbage, does not even open!!” What do you write?', ['“Sorry! Which phone do you have? I will look at it today.”', '“It works on mine.”', 'Nothing', '“Read the manual.”'], 'Everybody else reads your answer as well. It is advertising that you do not pay for.'),
      sort('Before the release, or can it wait?', { 'Before the release': ['Test on an old, slow phone', 'Remove test data and log lines', 'Try it without internet'], 'Can wait': ['A second language', 'Animations between the screens', 'A tablet version'] }, 'Small and working beats big and nearly finished.'),
      match('What is it?', { APK: 'the app as one file', AAB: 'what the store wants', keystore: 'the file with your key', versionCode: 'must grow each time' }, 'With these four words you can talk to every Android developer.'),
    ],
    ['APK to give away, AAB for the store.', 'The key belongs to you, twice, and never on GitHub.', 'versionCode up, same key, test the release version.', 'Play Store: 25 dollars, 12 testers, 14 days, honest answers.', 'Write in the store what it is good for.'],
    [
      update,
      update,
      pick('Why does an update have to be signed with the same key?', ['So that Android knows that it comes from the same developer', 'So that it is smaller', 'So that it is faster', 'Because of the color'], 'Otherwise anybody could give you a “bank update”.'),
      pick('What does the Play Store want for a new app?', ['An AAB', 'An APK', 'A ZIP', 'The source code'], 'It makes the fitting APK for each phone out of it.'),
    ],
  ),

  project(
    'Baon',
    'An app for your allowance: how much is left until Friday? From the idea to the APK',
    note(
      'The idea',
      'On Monday there is money. On Thursday there is none. In between, something happened. The app is supposed to answer **one** question: how much may I still spend today?',
      phones(['Home', bar('Baon'), tx('₱84', 'big mid'), tx('for today, 3 days left', 'small gray mid'), item('Lunch', 'today', '₱75'), item('Jeepney', 'today', '₱13'), fab()], ['Add', bar('‹ New'), field('What?', 'Milk tea'), field('Pesos', '120'), btn('Save', 'wide'), tx('Then you have ₱44 a day', 'small gray')]),
    ),
    pick('What belongs in version 1?', ['Set the allowance, add expenses, show what is left per day', 'Login, friends, chat', 'Statistics for five years', 'Taking photos of receipts with AI'], 'One question, answered well. The rest is version 2, if anybody asks for it.'),
    fillraw('The heart: how much a day? Pure Kotlin, without Android.', 'kotlin', `fun perDay(allowance: Int, spent: Int, daysLeft: Int): Int {
    val left = allowance [[- spent|+ spent]]
    if (left <= 0 || daysLeft [[<= 0|> 0]]) return 0
    return left / daysLeft
}

println(perDay(500, 248, 3))
println(perDay(500, 600, 2))
println(perDay(500, 100, 0))`, 'What is left, divided by the days. And the two cases in which it would crash or become negative come first.', { out: '84\n0\n0' }),
    value('500 pesos, already spent 200, 4 days left. What does the app show?', 75, '(500 − 200) / 4 = 75.'),
    fillraw('The table.', 'kotlin', `[[@Entity|@Dao]]
data class Expense(
    [[@PrimaryKey(autoGenerate = true)|@Insert]] val id: Int = 0,
    val what: String,
    val pesos: [[Int|String]],
    val day: String,
)`, 'Whole pesos are enough here. With centavos you would store centavos, also as a whole number.'),
    fillraw('The questions to the database.', 'kotlin', `@Dao
interface ExpenseDao {
    @Query("SELECT * FROM Expense WHERE day >= :from ORDER BY id DESC")
    fun since(from: String): [[Flow|Array]]<List<Expense>>

    [[@Insert|@Query]]
    [[suspend|private]] fun add(e: Expense)
}`, 'Flow, so that the screen follows by itself. suspend, so that nothing freezes.'),
    sort('Which class does it go into?', { Screen: ['A field for the amount', 'The big number'], ViewModel: ['Is the amount valid?', 'perDay(…)'], DAO: ['SELECT … WHERE day >= :from'] }, 'Three classes, three jobs. In the capstone it is the same, only more of it.'),
    fillraw('Adding, with a check.', 'kotlin', `fun add(what: String, amount: String) {
    val pesos = amount.toIntOrNull()
    if (what.isBlank() || pesos == null || pesos [[<= 0|> 0]]) {
        _error.value = "Name and amount, please"
        return
    }
    viewModelScope.[[launch|wait]] { dao.add([[Expense(what = what, pesos = pesos, day = today())|what]]) }
}`, 'First throw out everything that is not okay, then go on in peace.'),
    order('Three evenings. In which order do you build?', ['perDay, with tests', 'Home screen with invented data', 'Room, instead of the invented data', 'The screen for adding', 'Empty list, wrong input, turning', 'Icon, name, signed APK'], 'After each evening there is something that runs. Whoever begins with the database has nothing to show for two evenings.'),
    pick('Your sister tests it. She types “-50” and suddenly has more money. What do you do?', ['Refuse amounts of 0 and less, and add a test for it', 'Tell her not to do that', 'Delete her account', 'Leave it, it is a feature'], 'Brothers and sisters are the best testers in the world. They want to break it.'),
    match('What did you learn it in?', { 'A row for each expense': 'LazyColumn', 'The amount survives turning': 'rememberSaveable', 'The list is still there tomorrow': 'Room', 'The app can be updated': 'keystore' }, 'Four classes, one small app. And it is not a toy: people pay money for less.'),
    pick('It is finished. What is the best next step?', ['Give it to three people and watch, without saying anything', 'Put in ten more functions', 'Write it anew', 'Buy an advertisement'], 'What they do with their thumbs in the first minute tells you more than any survey. In Human-Computer Interaction you will do exactly this.'),
  ),
];

/** The curve of excitement: up, down, and slowly up again. */
function drawn() {
  const pts: [number, number][] = [[14, 128], [40, 120], [62, 70], [84, 22], [106, 60], [128, 104], [150, 112], [180, 98], [215, 78], [262, 66]];
  const d = pts.map(([x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = pts[i - 1]!;
    const m = (px + x) / 2;
    return `C${m} ${py} ${m} ${y} ${x} ${y}`;
  });
  const t = (x: number, y: number, s: string) => `<text x="${x}" y="${y}" class="t" text-anchor="middle">${s}</text>`;
  return { b: 'draw' as const, w: 276, h: 158, svg: `<path d="M8 134H268" class="l n"/><path d="${d.join('')}" class="ca n"/>${t(30, 150, 'it works!')}${t(92, 12, 'it changes everything!')}${t(142, 128, 'only hype')}${t(224, 58, 'useful, and boring')}${t(238, 150, 'years')}`, cap: 'The way of most new technologies' };
}
function sortNote() {
  return raw('kotlin', `val DARK = booleanPreferencesKey("dark")

suspend fun setDark(on: Boolean) = store.edit { it[DARK] = on }
val dark: Flow<Boolean> = store.data.map { it[DARK] ?: false }`);
}
