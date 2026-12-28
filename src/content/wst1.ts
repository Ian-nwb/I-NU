/** Web Systems, first half: HTML and CSS, from the first tag to a page that fits every screen. */
import { careful, fillweb, graph, int, key, lab, lesson, list, match, note, one, order, pick, picture, raw, sort, steps, table, tryit, value, web, type Maker } from './types.ts';

const STATUS = [[200, 'everything is fine'], [301, 'moved for good to another address'], [304, 'nothing has changed, take the one you have'], [400, 'the request makes no sense'], [401, 'sign in first'], [403, 'signed in, but not allowed'], [404, 'does not exist'], [500, 'the server itself has made a mistake']] as const;
const status: Maker = (r) => {
  const [n, says] = one(r, STATUS);
  return value(`Which status code means: ${says}?`, n, `${n}. ${n < 300 ? '2xx: success.' : n < 400 ? '3xx: look somewhere else.' : n < 500 ? '4xx: you have made a mistake.' : '5xx: the server has made a mistake.'}`);
};
const box: Maker = (r) => {
  const [w, p, b] = [int(r, 10, 30) * 10, int(r, 1, 6) * 5, int(r, 1, 4)];
  const all = r() < 0.5;
  return value(
    `\`width: ${w}px; padding: ${p}px; border: ${b}px solid\`, with \`box-sizing: ${all ? 'border-box' : 'content-box'}\`. How many pixels wide is the box on the screen, border included?`,
    all ? w : w + 2 * p + 2 * b,
    all ? `With border-box, width means the whole box: ${w}. Padding and border are inside.` : `${w} + 2 × ${p} + 2 × ${b} = ${w + 2 * p + 2 * b}. Padding and border come on top.`,
  );
};
const weight: Maker = (r) => {
  const [a, b, wins, why] = one(r, [
    ['#menu', '.menu', 0, 'An id beats any number of classes.'],
    ['.card p', 'p', 0, 'A class and a tag beat a single tag.'],
    ['p', '.note', 1, 'A class beats a tag.'],
    ['.a.b', '.a', 0, 'Two classes beat one.'],
    ['nav a', 'nav a.on', 1, 'The second one has a class in addition.'],
  ] as const);
  return pick(`Both rules fit the same element. \`${a} { color: red }\` and \`${b} { color: blue }\`. Which color wins?`, wins ? ['blue', 'red'] : ['red', 'blue'], `${why} The order in the file only counts if both are equally strong.`);
};

export const WST1 = [
  lesson(
    'What happens when you open a page',
    'take an address apart, and read what browser and server say to each other',
    [
      note(
        'Two who talk',
        'The web is a conversation. On one side the **client**, mostly a browser. On the other side a **server**, a computer that waits for questions. The client asks, the server answers, done. The server never begins.',
        graph([['b', 'Browser---asks', 0, 0, 'blue'], ['s', 'Server---answers', 0, 1, 'gold'], ['d', 'Database', 1, 1, 'db']], [['b', 's', 'request, response', 'both'], ['s', 'd', '', 'both']]),
        'What comes back is nearly always text, in three languages:',
        table(['Language', 'Is', 'In a house'], ['**HTML**', 'what is there', 'walls and doors'], ['**CSS**', 'what it looks like', 'paint and furniture'], ['**JavaScript**', 'what it does', 'electricity']),
      ),
      sort('HTML, CSS or JavaScript?', { HTML: ['This is a headline', 'Here is a picture'], CSS: ['Headlines are blue', 'The boxes stand next to each other'], JavaScript: ['When you click, the menu opens', 'The number of letters is counted while you type'] }, 'If you mix them up, it still works somehow. But nobody can repair it anymore.'),
      note(
        'An address in pieces',
        raw('txt', `https://shop.example/shoes?size=42#price
\\___/   \\__________/\\____/\\______/\\____/
scheme      host     path   query  part`),
        table(['Part', 'Says'], ['scheme', 'how to talk: https is encrypted'], ['host', 'which computer. A port can follow, like `:8080`. If there is none, it is 443 for https'], ['path', 'what you want there'], ['query', 'details, `name=value`, several with `&`'], ['part', 'where to scroll to. The server never gets to see it']),
      ),
      match('Which part is it, in `https://uni.example/subjects/web?term=2#labs`?', { 'uni.example': 'host', '/subjects/web': 'path', 'term=2': 'query', '#labs': 'place in the page' }, 'The path often looks like a folder on a disk. In the past it was one.'),
      note(
        'The conversation, word for word',
        raw('txt', `GET /shoes?size=42 HTTP/1.1
Host: shop.example
Accept-Language: en

HTTP/1.1 200 OK
Content-Type: text/html
Cache-Control: max-age=60

<!DOCTYPE html>
<html> ...`),
        'The first word is the **method**: what do you want to do?',
        table(['Method', 'Means'], ['**GET**', 'give me. Changes nothing'], ['**POST**', 'here is something new'], ['**PUT**, **PATCH**', 'change this'], ['**DELETE**', 'throw it away']),
        'And the answer begins with a **number**, the status code:',
        table(['Range', 'Means', 'For example'], ['2xx', 'worked', '200'], ['3xx', 'look over there', '301 moved'], ['4xx', '**you** made a mistake', '404 not found'], ['5xx', '**the server** made a mistake', '500']),
      ),
      pick('A page shows “500 Internal Server Error”. Who can repair it?', ['Those who run the server', 'You, by typing the address correctly', 'Your internet provider', 'The browser maker'], 'With 4xx look at yourself, with 5xx at the server.'),
      pick('Why should a GET never delete anything?', ['Browsers, search engines and previews call GET addresses on their own', 'GET is too short', 'It is slower', 'It is allowed'], 'There was a company whose content was deleted by Google: the robot had followed all links, also the ones called “delete”.'),
      note(
        'The best teacher: F12',
        'Every browser on a PC has **developer tools**: F12, or right click, Inspect. There you can look into every page of the world.',
        list('**Elements**: the HTML as it is right now, and all CSS rules for it. You can change it, only for you', '**Console**: messages and errors. You can type JavaScript in', '**Network**: every single question to the server, with number, size and time'),
        'You see a page that you like? F12, and look how they did it. That is how most web developers in the world have learned.',
      ),
      order('The page is there. In which order did it happen?', ['The browser asks for the address', 'The server sends HTML', 'The browser reads it, and finds links to CSS, pictures and JavaScript', 'It asks for each of them', 'It draws the page'], 'A big page asks a hundred times. Look into the Network tab of a news site, and be shocked.'),
    ],
    ['The client asks, the server answers.', 'HTML: what is there. CSS: how it looks. JavaScript: what it does.', 'Scheme, host, path, query, place in the page.', 'GET fetches, POST brings something new.', '4xx is your mistake, 5xx is that of the server.'],
    [status, status, pick('Which method sends a filled-in order?', ['POST', 'GET', 'DELETE', 'HEAD'], 'Something new is created. If it was sent twice, there would be two orders.'), pick('What does the server **not** get to see?', ['What stands behind the #', 'The path', 'The query', 'The host'], 'The browser keeps that for itself.')],
  ),

  lesson(
    'HTML that means something',
    'write a page whose elements say what they are, not what they look like',
    [
      note(
        'Tags',
        'An HTML page is text with labels. The label is called a **tag**. Most have a beginning and an end: `<p>` and `</p>`. Everything in between is the content.',
        web(`<h1>Lugawan ni Aling Rosa</h1>
<p>Open <strong>every day</strong> from 6.</p>
<ul>
  <li>Lugaw, 35 pesos</li>
  <li>Tokwa't baboy, 60 pesos</li>
</ul>
<a href="https://example.com">How to get there</a>`),
        'Some tags have **attributes**: `href` says where the link goes. And they are nested like boxes: whoever is opened last is closed first.',
      ),
      fillweb('A headline, a paragraph, and a list with two things.', 'html', `<[[h1|p]]>My week</[[h1|p]]>
<p>What I have to do:</p>
<[[ul|h2]]>
  <[[li|p]]>Laundry</[[li|p]]>
  <li>Quiz on Friday</li>
</[[ul|h2]]>`, 'ul is an unordered list, ol an ordered one with numbers. In both, each entry is an li.'),
      note(
        'The skeleton',
        raw('html', `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width">
    <title>Lugawan ni Aling Rosa</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    ...
  </body>
</html>`, { file: 'index.html' }),
        table(['Line', 'Without it'], ['`<!DOCTYPE html>`', 'the browser behaves like in 1998'], ['`lang="en"`', 'the screen reader pronounces everything wrong'], ['`charset="utf-8"`', 'ñ and ₱ become garbage'], ['`viewport`', 'on the phone everything is tiny'], ['`<title>`', 'the tab is called “Untitled”']),
        'In the **head** is what is **about** the page, in the **body** what you see.',
      ),
      match('What is missing?', { 'Everything is tiny on the phone': 'viewport', 'It says “piÃ±a” instead of “piña”': 'charset', 'The tab has no name': 'title', 'All colors are missing': 'the link to the CSS file' }, 'Learn the skeleton by heart once, or let the editor write it: in VS Code type ! and press Tab.'),
      note(
        'What is it? Not: what does it look like?',
        'You could build everything out of `<div>`. It would look the same. But for a screen reader, for Google and for your colleague it would be a gray mush. So there are tags that say what something **is**:',
        table(['Tag', 'Is'], ['`<header>`', 'the top of the page or of an article'], ['`<nav>`', 'the main links'], ['`<main>`', 'the actual content, only once'], ['`<article>`', 'makes sense on its own: a post, a product'], ['`<section>`', 'a chapter with a headline'], ['`<aside>`', 'something on the side'], ['`<footer>`', 'the bottom'], ['`<button>`', 'something happens **here**'], ['`<a>`', 'you go **somewhere else**']),
        key('Take the tag that says what it is. How it looks is decided by CSS.'),
      ),
      sort('Button or link?', { '`<button>`': ['Open the menu', 'Like a post', 'Delete the draft'], '`<a href>`': ['To the page “About us”', 'To the next article'] }, 'A div with a click on it is neither. It cannot be reached with the keyboard, and nobody hears that it can be pressed.'),
      note(
        'Headlines are a table of contents',
        '`<h1>` to `<h6>` are levels, not sizes. One h1 per page, below it h2, below that h3. Do not jump from h2 to h4 because the size looks nicer. Blind people jump from headline to headline, like you do with your eyes.',
        raw('txt', `h1  Lugawan ni Aling Rosa
  h2  Menu
    h3  Hot
    h3  Cold
  h2  Where we are`),
      ),
      pick('You want small, bold text somewhere. Someone suggests `<h5>`. Is that right?', ['No, if it is not a headline of this level. Take CSS for the size', 'Yes, h5 is small', 'Yes, h5 is bold', 'Only on phones'], 'The tag says what it is. The size is a matter for CSS.'),
      note(
        'Pictures',
        raw('html', `<img src="lugaw.jpg" alt="A bowl of lugaw with egg"
     width="600" height="400">`),
        list('**alt**: what is to be seen. For people who cannot see it, and for the moment when it does not load', 'If a picture is only decoration: `alt=""`, empty, but there', '**width and height**: so that the browser keeps the place free, and the text does not jump when the picture arrives'),
      ),
      pick('Which alt text is good for a photo of the team?', ['The five of us in front of the shop, on opening day', 'IMG_4711.jpg', 'picture', 'photo photo photo restaurant best lugaw Manila'], 'Imagine you are describing it to somebody on the phone.'),
      note('Your turn', tryit('html', 'Turn this into a recipe: a headline, a list of ingredients, and numbered steps.', `<h1>Champorado</h1>
<p>For rainy mornings.</p>

<h2>You need</h2>
<ul>
  <li>malagkit rice</li>
</ul>`)),
    ],
    ['Tags label the text, attributes add details.', 'doctype, lang, charset, viewport, title.', 'Say what it is: nav, main, article, button.', 'Button: something happens here. Link: you go somewhere.', 'Every picture has an alt, if necessary an empty one.'],
    [
      pick('What does `<ol>` make?', ['A numbered list', 'A list with dots', 'An old text', 'A line'], 'ordered list. ul is the one with dots.'),
      pick('Where does the title of the tab stand?', ['In `<title>`, in the head', 'In `<h1>`', 'In the footer', 'In the CSS'], 'What is about the page stands in the head.'),
      fillweb('A link and a picture.', 'html', `<a [[href|src]]="https://example.com">Menu</a>
<img [[src|href]]="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='40'%3E%3Crect width='60' height='40' fill='orange'/%3E%3C/svg%3E" [[alt|title]]="An orange box">`, 'href: where to. src: where from. Everybody mixes them up at the beginning.'),
    ],
  ),

  lesson(
    'Forms',
    'ask people for something, without annoying them',
    [
      note(
        'The place where the money is',
        'Registering, ordering, searching, paying: everything important on the web goes through a form. And nowhere do so many people give up.',
        web(`<form action="/order" method="post">
  <label for="name">Name</label>
  <input id="name" name="name" required>

  <label for="mail">Email</label>
  <input id="mail" name="mail" type="email">

  <button>Order</button>
</form>`, `label { display: block; margin-top: 10px }
input { font-size: 16px; padding: 6px; width: 90% }
button { margin-top: 14px; padding: 8px 16px }`),
        table(['Attribute', 'For'], ['`action`', 'where to send it'], ['`method`', 'get or post'], ['`name`', 'the name under which the server gets the value. **Without name it is not sent!**'], ['`id`', 'the connection to the label'], ['`required`', 'may not stay empty']),
      ),
      pick('You fill in a field, press Send, and the server knows nothing about it. What is missing, very probably?', ['The `name` of the field', 'The `id`', 'A color', 'The label'], 'id is for label, CSS and JavaScript. name is for the server.'),
      note(
        'The label is not decoration',
        '`<label for="mail">` belongs to the field with the id `mail`. If you tap on the word, the field is active. On a phone that doubles the size of the target. And the screen reader says what is to be typed in.',
        careful('A placeholder, gray text **in** the field, does not replace a label. As soon as you type, it is gone, and you ask yourself: was that the first name or the last name?'),
      ),
      fillweb('Connect label and field.', 'html', `<label [[for|name]]="city">City</label>
<input [[id|class]]="city" [[name|value]]="city" placeholder="Manila">`, 'for points to the id. And the name is there for the server.'),
      note(
        'The right type',
        'The type decides which keyboard comes up on the phone, and what the browser checks by itself:',
        table(['type', 'Brings'], ['`email`', 'keyboard with @, checks for @'], ['`tel`', 'number pad'], ['`number`', 'numbers, with min and max'], ['`date`', 'a calendar'], ['`password`', 'dots'], ['`search`', 'a small x for deleting'], ['`checkbox`, `radio`', 'several of them, or exactly one']),
        web(`<label>Date <input type="date" name="day"></label>
<label>People <input type="number" name="n" min="1" max="12" value="2"></label>
<label><input type="radio" name="t" checked> Lunch</label>
<label><input type="radio" name="t"> Dinner</label>`, `label { display: block; margin: 8px 0 }
input { font-size: 16px }`),
        'Radio buttons with the **same name** belong together: only one can be chosen.',
        careful('A phone number, a postal code and a card number are **not** `number`. They are not calculated with, and they can begin with 0. Take `tel`, or text with `inputmode="numeric"`.'),
      ),
      match('Which type?', { 'Mobile number': 'tel', 'Date of birth': 'date', 'I agree': 'checkbox', 'Small, medium or large?': 'radio' }, 'For more than about seven options take `<select>`, for a longer text `<textarea>`.'),
      note(
        'Checking, twice',
        'The browser already checks a lot: `required`, `minlength="8"`, `pattern="[0-9]{4}"`, `min`, `max`. That is **friendly**: the person sees the mistake at once.',
        'It is **not safe**. Anybody can switch it off with F12, or send something to the server without any browser. So the server checks everything **once more**.',
        key('In the browser you check for the person. On the server you check for yourself.'),
      ),
      pick('A field has `max="5"`. Can the server rely on getting at most 5?', ['No, the request can be sent without the form', 'Yes, the browser makes sure of it', 'Yes, with POST', 'Only with HTTPS'], 'Somebody once ordered −3 pizzas, and got money back.'),
      note(
        'GET or POST?',
        table(['', 'GET', 'POST'], ['Where are the values?', 'in the address: `?q=shoes`', 'in the body, not visible'], ['Can be bookmarked', 'yes', 'no'], ['For', 'searching, filtering', 'ordering, signing in, everything that changes something']),
        'A password with GET stands in the address bar, in the history, and in the log of the server. So never.',
      ),
      sort('GET or POST?', { GET: ['Search for “rice cooker”', 'Show only products under 500 pesos'], POST: ['Create an account', 'Send a comment', 'Pay'] }, 'Would it be bad if it was sent twice? Then POST.'),
      order('A form that people finish.', ['Only ask what you really need', 'One column, one below the other', 'Labels above the fields', 'Errors next to the field, in plain words', 'A button that says what it does'], 'One travel site removed a single field (“Company”), and earned 12 million dollars more a year. People had typed in their bank there.'),
    ],
    ['name is for the server, id for the label.', 'Every field has a visible label.', 'The type brings the right keyboard.', 'Checking in the browser is kind, on the server it is necessary.', 'GET for searching, POST for changing.'],
    [
      pick('What connects a label with its field?', ['`for` with the `id`', '`name` with the `id`', '`class`', 'The order'], 'Or the field lies inside of the label.'),
      pick('Which field is right for a mobile number?', ['`type="tel"`', '`type="number"`', '`type="password"`', '`type="date"`'], 'With number, the zero at the front disappears.'),
      pick('Why is `required` not enough for the server?', ['Anybody can send a request without the form', 'It is spelled wrong', 'It only works on phones', 'It is too new'], 'Never trust the client.'),
    ],
  ),

  lesson(
    'CSS: everything is a box',
    'choose elements, and control the space around and inside of them',
    [
      note(
        'A rule',
        web(`<h2>Menu</h2>
<p class="price">35 pesos</p>
<p>With egg: 15 more</p>`, `h2 {
  color: darkred;
  border-bottom: 2px solid;
}
.price {
  font-size: 24px;
  font-weight: bold;
}`),
        'In front of the braces stands **who** is meant, the selector. In between: property, colon, value, semicolon.',
        table(['Selector', 'Means'], ['`p`', 'all paragraphs'], ['`.price`', 'everything with class="price"'], ['`#top`', 'the one with id="top"'], ['`nav a`', 'links **inside** of nav'], ['`nav > a`', 'only the direct children'], ['`a:hover`', 'while the mouse is on it'], ['`li:first-child`', 'the first one in the list']),
      ),
      fillweb('Make only the prices red, not everything.', 'css', `[[.price|p|#price]] {
  color: [[crimson|3px]];
}`, 'A dot for a class. p would hit both paragraphs, # looks for an id that does not exist.', { html: '<p>Lugaw</p>\n<p class="price">35 pesos</p>', h: 124 }),
      note(
        'The box',
        'Every element is a box. Even a single word. From the inside to the outside: content, **padding**, border, **margin**.',
        picture('<div class="m"><div class="b"><div class="p"><div class="c">content</div></div></div></div>', `.m { background: #f6d9a8; padding: 22px; position: relative; font: 600 13px system-ui }
.b { background: #3a4160; padding: 5px }
.p { background: #bfe3c8; padding: 22px }
.c { background: #a9c6f5; padding: 14px; text-align: center }
.m::before { content: "margin"; position: absolute; top: 2px; left: 8px }
.p::before { content: "padding"; display: block; margin: -19px 0 3px -14px }`, 170),
        table(['Part', 'Color of the box?', 'For'], ['padding', 'yes', 'air between text and border'], ['margin', 'no, transparent', 'distance to the neighbors']),
        'Four values go clockwise: `margin: 10px 20px 5px 0` is top, right, bottom, left. Two: top and bottom, then left and right.',
      ),
      sort('Padding or margin?', { padding: ['The text sticks to the edge of the button', 'The colored area should get bigger'], margin: ['Two cards stick together', 'More distance below the headline'] }, 'Inside: padding. Outside: margin.'),
      note(
        'The width that lies',
        'You say `width: 300px`, add 20 px of padding and a border, and suddenly the box is 344 px wide, and falls out of the line. Because width normally only means the **content**.',
        'Nobody wants that. So nearly every stylesheet in the world begins with:',
        raw('css', `* {
  box-sizing: border-box;
}`),
        'Now 300 means 300, with everything.',
      ),
      value('`width: 200px`, `padding: 10px`, `border: 5px`, without border-box. How wide is the box?', 230, '200 + 2 × 10 + 2 × 5.'),
      note(
        'If two rules contradict each other',
        'The paragraph should be blue, says one rule. Red, says another. Who wins? That is the C in CSS, the **cascade**:',
        steps('The **more precise** one: id beats class, class beats tag', 'If they are equally strong: the **later** one'),
        table(['Selector', 'ids', 'classes', 'tags'], ['`p`', '0', '0', '1'], ['`.price`', '0', '1', '0'], ['`nav a.on`', '0', '1', '2'], ['`#top`', '1', '0', '0']),
        'Compare from left to right, like with medals: one gold beats a hundred silver.',
        careful('`!important` beats everything. It is like shouting in a meeting. It works, and from then on everybody has to shout. Better write a more precise selector.'),
      ),
      fillweb('The link should be white. Which selector is strong enough?', 'css', `nav a { color: gray }
[[nav .on|a]] { color: white }`, 'nav .on has a class and beats nav a. A single a would lose, although it stands further down.', { html: '<style>nav{background:#23408f;padding:12px}</style><nav><a class="on">Home</a> <a>Menu</a></nav>', h: 76 }),
      note(
        'Block, inline, and gone',
        table(['display', 'Behaves like', 'Who by default'], ['`block`', 'takes the whole line', 'p, h1, div'], ['`inline`', 'flows in the text, width does not work', 'a, strong, span'], ['`inline-block`', 'flows, but has width and height', 'button'], ['`none`', 'is gone, takes no space', '']),
        'Most “my width does not work!” come from the fact that it is an inline element.',
      ),
      pick('You give a link `width: 200px`, and nothing happens. Why?', ['A link is inline. With display: inline-block it works', 'Links cannot be wide', 'The unit is wrong', 'You need !important'], 'Or make a flex container out of its parent. That comes in two classes.'),
    ],
    ['Selector, property, value.', 'Content, padding, border, margin.', 'box-sizing: border-box, always.', 'id beats class, class beats tag, then the later one.', 'inline elements have no width.'],
    [box, box, weight, weight, pick('Which selector hits all links inside of nav?', ['nav a', 'nav.a', 'nav, a', '#nav a'], 'A blank means “inside of”. With a comma you would hit both, everywhere.')],
  ),

  lesson(
    'Color and type',
    'choose colors with enough contrast, and make text pleasant to read',
    [
      note(
        'How to write a color',
        table(['Way', 'Example', 'Good for'], ['name', '`tomato`', 'trying out'], ['hex', '`#ff6347`', 'copying from a design'], ['rgb', '`rgb(255 99 71 / 50%)`', 'half transparent'], ['**hsl**', '`hsl(9 100% 64%)`', 'thinking']),
        'With **hsl** you say: which color on the circle (0 red, 120 green, 240 blue), how strong, how light. So you get a darker version for the hover by only making the last number smaller.',
        web('<div class="row"><b class="a"></b><b class="b"></b><b class="c"></b><b class="d"></b></div>', `.row { display: flex; gap: 6px }
b { height: 46px; flex: 1; border-radius: 6px }
.a { background: hsl(220 80% 30%) }
.b { background: hsl(220 80% 45%) }
.c { background: hsl(220 80% 65%) }
.d { background: hsl(220 80% 88%) }`),
        'One color, four shades. More you hardly ever need: one main color with shades, a gray with shades, and one accent.',
      ),
      pick('You need a slightly darker blue for the hover. How do you do it in `hsl(220 80% 45%)`?', ['Make the last number smaller: 38%', 'Make the first number bigger', 'Make the middle one 0', 'Add black.png'], 'Lightness. The first is the hue, the second how strong it is.'),
      note(
        'Can one read that?',
        'Light gray on white looks elegant. On the designer’s 40,000-peso screen, in the dark. In the jeepney it is a white rectangle.',
        picture('<p class="a">2.3 : 1. Elegant, unreadable</p><p class="b">4.6 : 1. Just enough</p><p class="c">12 : 1. Pleasant</p>', `p { margin: 8px 0; font-size: 17px }
.a { color: #aaa } .b { color: #757575 } .c { color: #333 }`, 126),
        key('Text needs a contrast of at least 4.5 to 1. Big text 3 to 1. F12 shows you the number.'),
        'And never say something with color **alone**. Red and green look the same to one man in twelve.',
      ),
      sort('Is it enough for normal text?', { Enough: ['7 : 1', '4.6 : 1', 'Black on white, 21 : 1'], 'Not enough': ['3.1 : 1', 'Yellow on white, 1.1 : 1'] }, 'The number is calculated from the brightness of both colors. You do not have to guess.'),
      note(
        'Text for reading',
        web(`<p>Every morning at five, Aling Rosa lights the stove. The first customers are the drivers, then come the students, half asleep, and at ten the pot is empty.</p>`, `p {
  font-family: Georgia, serif;
  font-size: 1.05rem;
  line-height: 1.6;
  max-width: 65ch;
}`),
        table(['Property', 'Rule of thumb'], ['size', '16 px or more for text'], ['line-height', '1.5 to 1.7. Without a unit'], ['line length', '45 to 75 letters: `max-width: 65ch`'], ['fonts', 'two are enough, often one'], ['centered', 'only short things, never paragraphs']),
        'In `font-family` you write several: if the first one does not exist, the next one comes. At the end always `serif`, `sans-serif` or `monospace`.',
      ),
      note(
        'Units: px, rem, em, %, vw',
        table(['Unit', 'Relative to'], ['`px`', 'nothing, fixed'], ['`rem`', 'the font size that the **person** has set in the browser. Mostly 16 px'], ['`em`', 'the font size of this element'], ['`%`', 'the parent'], ['`vw`, `vh`', 'one hundredth of the window']),
        '**rem** for text. If somebody with weak eyes has set 20 px in his browser, everything grows with it. With px he stands in front of a closed door.',
      ),
      value('In the browser 16 px are set. How many px are 1.5rem?', 24, '1.5 × 16.'),
      value('Somebody has set 20 px. How many px are 1.5rem now?', 30, 'That is the point of it.'),
      note(
        'Give things names: variables',
        web('<button>Order</button> <a href="#">Menu</a>', `:root {
  --main: hsl(9 75% 42%);
  --round: 8px;
}
button {
  background: var(--main);
  color: white;
  border: 0;
  padding: 10px 18px;
  border-radius: var(--round);
}
a { color: var(--main) }`),
        'The color stands in **one** place. The customer wants green? One line. You will love this on the day when he wants it.',
      ),
      fillweb('Use the variable.', 'css', `:root { [[--brand|brand]]: teal }
h2 { color: [[var(--brand)|--brand]] }`, 'Two dashes at the front when you define it, and var( ) when you use it.', { html: '<h2>Karinderya</h2>', h: 100 }),
      match('What makes text easier to read?', { 'Lines are too long': 'max-width: 65ch', 'Lines stick together': 'line-height: 1.6', 'Gray on gray': 'more contrast', 'Letters stay small although the person wants them big': 'rem instead of px' }, 'Good typography is not noticed. Bad typography is noticed by everybody, without being able to say why.'),
    ],
    ['hsl: hue, strength, lightness.', 'Contrast of at least 4.5 to 1.', 'At least 16 px, line-height 1.6, 65 letters per line.', 'rem respects what the person has set.', 'Variables: --name and var(--name).'],
    [
      (r) => {
        const [base, k] = [one(r, [16, 18, 20]), one(r, [0.5, 1.25, 1.5, 2, 2.5])];
        return value(`The font size of the page is ${base} px. How many px are ${k}rem?`, base * k, `${k} × ${base} = ${base * k}.`);
      },
      pick('Which contrast does normal text need at least?', ['4.5 : 1', '1.5 : 1', '3 : 1', '21 : 1'], '3 : 1 is enough for big headlines.'),
      pick('What does `rem` refer to?', ['The font size of the page', 'The parent element', 'The width of the window', 'A fixed number of pixels'], 'r for root. em refers to the element itself.'),
    ],
  ),

  lesson(
    'Flexbox: things in a row',
    'line up elements, distribute the space, and center something at last',
    [
      note(
        'One line, and it works',
        'For twenty years, putting two boxes next to each other was an art with dirty tricks. Then came flexbox. You give the **parent** `display: flex`, and the children stand in a row.',
        web('<nav><b>Rosa</b><a>Menu</a><a>Contact</a></nav>', `nav {
  display: flex;
  gap: 14px;
  align-items: center;
  padding: 12px;
  background: #23408f;
  color: white;
}
b { font-size: 22px }`),
        table(['On the parent', 'Does'], ['`gap`', 'distance between the children'], ['`justify-content`', '**along** the row: start, center, end, space-between'], ['`align-items`', '**across**: stretch, center, start, end'], ['`flex-direction`', 'row or column'], ['`flex-wrap: wrap`', 'may break into a new line']),
      ),
      note(
        'Along the row',
        picture('<div class="r s"><i>1</i><i>2</i><i>3</i></div><div class="r c"><i>1</i><i>2</i><i>3</i></div><div class="r e"><i>1</i><i>2</i><i>3</i></div><div class="r b"><i>1</i><i>2</i><i>3</i></div>', `.r { display: flex; gap: 6px; background: #dfe8f5; padding: 6px; margin-bottom: 22px; border-radius: 6px; position: relative }
.r::after { position: absolute; bottom: -18px; left: 4px; font: 13px ui-monospace, monospace; color: #3a4160 }
.s::after { content: "flex-start" } .c::after { content: "center" } .e::after { content: "flex-end" } .b::after { content: "space-between" }
.c { justify-content: center } .e { justify-content: flex-end } .b { justify-content: space-between }
i { background: #23408f; color: #fff; padding: 6px 14px; border-radius: 4px; font-style: normal }`, 292),
        '**space-between** pushes the first to the left, the last to the right. That is the bar at the top of nearly every website: logo on the left, menu on the right.',
      ),
      fillweb('Logo on the left, menu on the right, both at the same height.', 'css', `header {
  display: [[flex|block]];
  justify-content: [[space-between|center]];
  align-items: [[center|stretch]];
}`, 'Along the row: all space in between. Across: in the middle.', { html: '<style>header{background:#7a1526;color:#fff;padding:12px}b{font-size:24px}</style><header><b>Rosa</b><span>Menu</span></header>', h: 88 }),
      note(
        'The famous question',
        '“How do I center a div?” Millions of people have typed that into Google. Here is the answer:',
        web('<div class="box"><p>Hello</p></div>', `.box {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 120px;
  background: #fff2a3;
}`),
        'Three lines. In 2005 you would have been famous for that.',
      ),
      note(
        'Who gets the rest?',
        'On the **children** you can say who may grow:',
        web('<div class="s"><input placeholder="Search"><button>Go</button></div>', `.s { display: flex; gap: 8px }
input {
  flex: 1;
  min-width: 0;
  padding: 8px;
  font-size: 16px;
}
button { padding: 8px 14px }`),
        '`flex: 1` means: take the space that is left. If two have it, they share it equally. If one has `flex: 2`, it gets twice as much of it.',
        careful('A flex child does not want to become smaller than its content. If a long word pushes everything out of the screen: `min-width: 0` on the child.'),
      ),
      value('A row is 300 px wide, without gap. Box A has `flex: 1`, box B `flex: 2`, both empty. How wide is B in px?', 200, 'Three parts of 100. B gets two of them.'),
      match('Which line?', { 'Distance between the buttons': 'gap: 12px', 'Everything to the right': 'justify-content: flex-end', 'Icon and text at the same height': 'align-items: center', 'The search field takes the rest': 'flex: 1' }, 'With these four you build 80% of all bars, buttons and rows.'),
      note(
        'And in a column?',
        'With `flex-direction: column` everything turns by 90 degrees: along is now from top to bottom. So `justify-content` is suddenly vertical.',
        'With that you build a page whose footer always sticks to the bottom, even if there is hardly any content:',
        raw('css', `body {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
main { flex: 1 }`),
      ),
      pick('`flex-direction: column`, and you want to center the children **horizontally**. Which property?', ['align-items: center', 'justify-content: center', 'text-align: middle', 'gap: center'], 'justify is always along the direction, align across it.'),
      note('Play', tryit('html', 'Change justify-content, flex-direction and gap. Then give one of the boxes flex: 1.', `<style>
.row { display: flex; gap: 8px; background: #dfe8f5; padding: 8px }
.row b { background: #23408f; color: white; padding: 12px }
</style>
<div class="row">
  <b>One</b>
  <b>Two</b>
  <b>Three</b>
</div>`)),
    ],
    ['display: flex on the parent, the children stand in a row.', 'justify-content along, align-items across.', 'gap for the distance.', 'flex: 1 takes the rest.', 'With column, both directions are swapped.'],
    [
      fillweb('Center it in both directions.', 'css', `div {
  display: flex;
  [[justify-content|text-align]]: center;
  [[align-items|align-text]]: center;
  height: 90px;
  background: #d5f0e2;
}`, 'Along and across.', { html: '<div>Here</div>', h: 120 }),
      pick('Where do you write `display: flex`?', ['On the parent', 'On each child', 'On the body only', 'In the HTML'], 'The parent arranges its children.'),
      (r) => {
        const [a, b] = [int(r, 1, 3), int(r, 1, 4)];
        const w = (a + b) * int(r, 4, 12) * 10;
        return value(`A row is ${w} px wide, no gap. Two empty boxes with \`flex: ${a}\` and \`flex: ${b}\`. How wide is the second one, in px?`, (w / (a + b)) * b, `${a + b} parts of ${w / (a + b)} px. The second one gets ${b} of them: ${(w / (a + b)) * b}.`);
      },
    ],
  ),

  lesson(
    'Grid: rows and columns',
    'arrange a whole page or a gallery in columns that adapt by themselves',
    [
      note(
        'Flex is a line, grid is a table',
        'If you need rows **and** columns that fit together, take `grid`. You draw the lines, the children take their places.',
        web('<div class="g"><b>1</b><b>2</b><b>3</b><b>4</b><b>5</b><b>6</b></div>', `.g {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px;
}
b {
  background: #7a1526;
  color: white;
  padding: 14px;
  text-align: center;
}`),
        '**fr** is a fraction: a part of the space that is left. `1fr 1fr 1fr` are three equal columns, `repeat(3, 1fr)` is the same, shorter. `200px 1fr` is a fixed one and one that takes the rest.',
      ),
      value('A grid is 640 px wide, `grid-template-columns: 200px 1fr 1fr`, gap 20 px. How wide is the last column, in px?', 200, '640 − 200 − 2 × 20 = 400, divided by two.'),
      note(
        'The magic line',
        'As many columns as fit, each at least 90 px wide. On the phone two, on the tablet six, without any further rule:',
        web('<div class="g"><b>Rice</b><b>Eggs</b><b>Soap</b><b>Salt</b><b>Milk</b></div>', `.g {
  display: grid;
  grid-template-columns:
    repeat(auto-fit, minmax(90px, 1fr));
  gap: 8px;
}
b {
  background: #0f6b45;
  color: white;
  padding: 18px 6px;
  text-align: center;
}`),
        'Read it aloud: **repeat** as many as fit (**auto-fit**), each at **least** 90 px, at **most** an equal share. With this one line you build product lists, galleries and dashboards.',
      ),
      value('The page is 320 px wide, gap 0, `repeat(auto-fit, minmax(100px, 1fr))`. How many columns next to each other?', 3, '320 / 100 = 3.2. Three fit, and they share the 320 px.'),
      note(
        'Over several fields',
        'A child can be bigger than one field:',
        web('<div class="g"><b class="big">Today: Lugaw</b><b>Egg</b><b>Tofu</b><b class="wide">Drinks</b></div>', `.g { display: grid; gap: 8px;
  grid-template-columns: 2fr 1fr }
.big { grid-row: span 2 }
.wide { grid-column: 1 / -1 }
b { background: #23408f; color: white; padding: 14px }`),
        '`span 2`: over two. `1 / -1`: from the first to the last line, so the whole width.',
      ),
      fillweb('The headline should go over all columns.', 'css', `.g {
  display: grid;
  grid-template-columns: [[repeat(3, 1fr)|3]];
  gap: 6px;
}
h2 { grid-column: [[1 / -1|1]] }`, 'From the first line to the last one, no matter how many columns there are.', { html: '<style>h2{margin:0;font-size:18px;background:#fff2a3;padding:6px}i{background:#dfe8f5;padding:10px}</style><div class="g"><h2>Gallery</h2><i>1</i><i>2</i><i>3</i></div>', h: 120 }),
      note(
        'A whole page, drawn with words',
        web('<div class="p"><header>Rosa</header><nav>Menu</nav><main>Welcome!</main><footer>2026</footer></div>', `.p {
  display: grid;
  gap: 6px;
  grid-template-columns: 80px 1fr;
  grid-template-areas:
    "head head"
    "nav  main"
    "foot foot";
}
header { grid-area: head }
nav { grid-area: nav }
main { grid-area: main; min-height: 70px }
footer { grid-area: foot }
.p > * { background: #dfe8f5; padding: 10px }`),
        'You see the page in the code. If it should look different on the phone, you only draw another map.',
      ),
      sort('Flex or grid?', { Flex: ['Icon and text in a button', 'A row of tags that may wrap'], Grid: ['A gallery with equal cards', 'The layout of the whole page', 'A calendar'] }, 'One direction: flex. Two directions: grid. And a grid may well have flex boxes in it.'),
      match('What does it do?', { '1fr': 'an equal part of the rest', 'repeat(4, 1fr)': 'four equal columns', 'grid-column: span 2': 'twice as wide', 'minmax(90px, 1fr)': 'at least 90 px, otherwise an equal share' }, 'With four words you have the whole of grid.'),
      pick('What is the advantage of auto-fit with minmax over fixed columns?', ['The number of columns adapts to the width by itself', 'It is faster', 'It works without CSS', 'It saves pictures'], 'No media query, no JavaScript.'),
    ],
    ['Grid for rows and columns, flex for one direction.', 'fr is a part of what is left.', 'repeat(auto-fit, minmax(…, 1fr)): as many as fit.', 'span 2 or 1 / -1 for bigger ones.', 'grid-template-areas: draw the page with words.'],
    [
      (r) => {
        const [n, gap] = [int(r, 2, 4), one(r, [0, 10, 20])];
        const col = int(r, 5, 15) * 10;
        return value(`${n} columns with \`1fr\`, gap ${gap} px, the grid is ${n * col + (n - 1) * gap} px wide. How wide is a column, in px?`, col, `${n * col + (n - 1) * gap} − ${n - 1} × ${gap} = ${n * col}, divided by ${n} is ${col}.`);
      },
      pick('What is `1fr`?', ['A part of the free space', 'One frame', 'One pixel', 'One percent'], 'fraction.'),
      pick('Which one do you take for a photo gallery?', ['Grid', 'A table', 'Flex with ten rules', 'position: absolute'], 'Rows and columns.'),
    ],
  ),

  lab(
    'A card',
    'The most frequent thing on the web: picture, title, text, button. Built once, properly',
    note(
      'The goal',
      'Such a card is in every shop, every app, every news page. At the end it looks like this:',
      picture('<article><div class="i"></div><div class="t"><h3>Lugaw with egg</h3><p>Hot, with ginger and fried garlic.</p><div class="f"><b>₱50</b><button>Order</button></div></div></article>', `* { box-sizing: border-box; margin: 0 }
article { border-radius: 12px; overflow: hidden; background: #fff; box-shadow: 0 2px 10px #0003; max-width: 260px }
.i { height: 90px; background: linear-gradient(135deg, #f2b71f, #e2632f) }
.t { padding: 14px; display: grid; gap: 8px }
.f { display: flex; justify-content: space-between; align-items: center }
b { font-size: 20px }
button { background: #7a1526; color: #fff; border: 0; border-radius: 8px; padding: 9px 16px; font-size: 15px }
body { background: #eef3fa }`, 262),
    ),
    pick('First the HTML. Which tag for the whole card?', ['`<article>`: it makes sense on its own', '`<table>`', '`<p>`', '`<card>`'], 'A tag called card does not exist. (You could invent your own, but that is another subject.)'),
    fillweb('The structure.', 'html', `<article>
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='70'%3E%3Crect width='200' height='70' fill='orange'/%3E%3C/svg%3E" [[alt|title]]="A bowl of lugaw">
  <[[h3|b]]>Lugaw with egg</[[h3|b]]>
  <p>Hot, with ginger.</p>
  <[[button|a]]>Order</[[button|a]]>
</article>`, 'A real headline, a real button, and an alt text. It is not pretty yet. But it is already right.'),
    fillweb('Round corners, a shadow, and nothing may stick out.', 'css', `article {
  border-radius: [[12px|round]];
  overflow: [[hidden|visible]];
  box-shadow: 0 2px 10px #0003;
}`, 'Without overflow: hidden, the corners of the picture stay square, and look out.', { html: '<style>body{background:#eef3fa}article{background:#fff;max-width:220px}.i{height:70px;background:orange}p{padding:0 12px}</style><article><div class="i"></div><p>Lugaw</p></article>', h: 160 }),
    fillweb('Air inside.', 'css', `.text {
  [[padding|margin]]: 14px;
  display: grid;
  [[gap|space]]: 8px;
}`, 'padding for the distance to the edge. grid with gap gives all children the same distance, without a single margin.', { html: '<style>*{margin:0}article{background:#fff;border:1px solid #ccc}</style><article><div class="text"><h3>Lugaw</h3><p>Hot, with ginger.</p></div></article>', h: 110 }),
    fillweb('Price on the left, button on the right.', 'css', `.foot {
  display: flex;
  justify-content: [[space-between|flex-start]];
  align-items: [[center|flex-start]];
}`, 'You could write this in your sleep by now.', { html: '<style>b{font-size:22px}button{padding:9px 16px}</style><div class="foot"><b>₱50</b><button>Order</button></div>', h: 70 }),
    fillweb('And now many of them.', 'css', `.menu {
  display: grid;
  grid-template-columns: repeat([[auto-fit|3]], minmax([[110px|1fr]], 1fr));
  gap: 10px;
}`, 'On the phone two next to each other, on the laptop eight. One line.', { html: '<style>article{background:#dfe8f5;padding:16px;border-radius:8px}</style><div class="menu"><article>Lugaw</article><article>Goto</article><article>Arroz caldo</article></div>', h: 150 }),
    pick('A dish is called “Ginataang bilo-bilo with extra langka”. What happens in your card?', ['The title wraps, the card grows, everything stays in place', 'The text runs out of the card', 'The button disappears', 'The page breaks'], 'Because you have not given it a fixed height. **Never** give boxes with text a fixed height.'),
    pick('Test with the keyboard: Tab. What must you see?', ['A clear frame around the button', 'Nothing', 'A new page', 'The title gets bigger'], 'Never write `outline: none` without a replacement. Some people only have the keyboard.'),
    order('What was your way?', ['HTML that says what it is', 'The big box', 'Space inside', 'Arranging', 'Testing with long text and keyboard'], 'Always from the outside to the inside, and the meaning before the looks.'),
  ),
];
