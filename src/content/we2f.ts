/** Advanced Web Programming, sixth part: files, and pages that are always up to date. */
import { answers, careful, fillhost, fillraw, fillreact, fillserve, flow, lesson, list, match, mend, note, one, order, pick, raw, react, serve, sort, table, value, type Maker } from './types.ts';

/* ----------------------------------------------------------- a file arrives */

const bytes: Maker = (r) => {
  const all = [
    ['ffd8ffe0', 'A JPEG', 'JPEG files begin with `ffd8ff`.'],
    ['89504e47', 'A PNG', '`504e47` are the letters PNG.'],
    ['25504446', 'A PDF', 'These are the letters %PDF.'],
    ['3c68746d', 'A web page', '`3c` is the sign `<`, and the rest are the letters htm.'],
  ] as const;
  const [hex, right, why] = one(r, all);
  const name = one(r, ['cat.jpg', 'photo.png', 'homework.jpg']);
  return pick(`Somebody uploads \`${name}\`. Its first bytes are \`${hex}\`. What is it?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right)], `${why} The name says nothing.`);
};
const heavy: Maker = (r) => {
  const n = one(r, [200, 500, 1000]);
  const mb = one(r, [2, 3, 4]);
  return value(`${n} people upload one picture per day, each one of ${mb} MB. How many GB are that per month of 30 days? (1 GB = 1000 MB)`, (n * mb * 30) / 1000, `${n} × ${mb} MB × 30 = ${(n * mb * 30).toLocaleString('en')} MB. If the server makes them small first, a tenth of it is enough.`);
};

const FIRST = `import express from 'express';
import multer from 'multer';

const app = express();
const upload = multer({ dest: 'uploads/' });

app.post('/photos', upload.single('photo'), (req, res) => {
  console.log(req.body);
  console.log(req.file);
  res.status(201).json({ id: req.file.filename });
});

app.listen(3000);`;
const BIG = `import express from 'express';
import multer from 'multer';

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
});

app.post('/photos', upload.single('photo'), (req, res) => {
  res.status(201).json({ bytes: req.file.size });
});

app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'At most 2 MB, please' });
  }
  next(err);
});

app.listen(3000);`;
const LIES = `import express from 'express';
import multer from 'multer';

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.post('/photos', upload.single('photo'), (req, res) => {
  const { originalname, mimetype, buffer } = req.file;
  console.log('He says:  ', originalname, mimetype);
  console.log('It begins:', buffer.subarray(0, 4).toString('hex'));
  res.sendStatus(204);
});

app.listen(3000);`;
const TRUST = `import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import express from 'express';
import multer from 'multer';

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.post('/photos', upload.single('photo'), async (req, res) => {
  const name = req.file.originalname;
  await writeFile(\`uploads/\${name}\`, req.file.buffer);
  res.status(201).json({ name });
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(413).json({ error: 'Too big' });
  }
  next(err);
});

app.listen(3000);`;
const TICKET = `import { createHmac } from 'node:crypto';
import express from 'express';

const app = express();
const sign = (text) => createHmac('sha256', process.env.KEY)
  .update(text).digest('hex').slice(0, 16);

// Your server: whoever may see the picture gets a ticket.
app.get('/photos/:name', (req, res) => {
  const path = \`/files/\${req.params.name}\`;
  const until = Date.now() + 5 * 60_000;
  res.json({ url: \`\${path}?until=\${until}&sig=\${sign(path + until)}\` });
});

// The storage: it knows nobody. It only looks at the ticket.
app.get('/files/:name', (req, res) => {
  const { until, sig } = req.query;
  if (Date.now() > until) return res.status(403).send('Too late');
  if (sig !== sign(req.path + until)) {
    return res.status(403).send('This ticket is wrong');
  }
  res.type('jpg').send('(the cat)');
});

app.listen(3000);`;
const PAGE = `import { useState } from 'react';

export default function App() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');

  async function send() {
    const form = new FormData();
    form.append('photo', file);
    const res = await fetch('/photos', { method: 'POST', body: form });
    const answer = await res.json();
    setText(res.ok ? \`Stored as \${answer.name}\` : answer.error);
  }

  return (
    <>
      <label>
        A picture
        <input type="file" accept="image/*"
          onChange={(e) => setFile(e.target.files[0])} />
      </label>
      <button disabled={!file} onClick={send}>Upload</button>
      <p role="status">{text}</p>
    </>
  );
}`;
const SAFE = `import { randomUUID } from 'node:crypto';
import express from 'express';
import multer from 'multer';

const KINDS = { ffd8ff: 'jpg', '89504e': 'png' };
const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

app.post('/photos', upload.single('photo'), (req, res) => {
  const start = req.file.buffer.subarray(0, 3).toString('hex');
  const kind = KINDS[start];
  if (!kind) return res.status(415).json({ error: \`This is no JPEG and no PNG. It begins with \${start}.\` });
  res.status(201).json({ name: \`\${randomUUID()}.\${kind}\` });
});
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) return res.status(413).json({ error: 'At most 8 MB, please' });
  next(err);
});

app.listen(3000);`;

/* ------------------------------------------------------ the line stays open */

const often: Maker = (r) => {
  const n = one(r, [200, 500, 1000, 3000]);
  const s = one(r, [2, 5, 10]);
  return value(`${n.toLocaleString('en')} fans have the page open. It asks every ${s} seconds whether there is something new. How many requests per second are that?`, n / s, `${n.toLocaleString('en')} ÷ ${s} = ${(n / s).toLocaleString('en')} per second. And nearly all of them get the answer: nothing new.`);
};
const which: Maker = (r) => {
  const all = [
    ['A chat in which people see that the other one is typing', 'WebSocket', 'Both sides talk, and often.'],
    ['The score of a game, shown to a thousand fans', 'Server-Sent Events', 'Only the server has something to say.'],
    ['Whether a report is finished that takes two minutes', 'Asking again now and then', 'One question every five seconds is enough, and it is the simplest thing.'],
    ['A game for four players who move at the same time', 'WebSocket', 'Small messages in both directions, as fast as possible.'],
    ['A bell with new notifications', 'Server-Sent Events', 'It only goes from the server to the page.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`${what}. What fits best?`, [right, ...['WebSocket', 'Server-Sent Events', 'Asking again now and then'].filter((x) => x !== right)], why);
};
const who: Maker = (r) => {
  const all = [
    ["io.emit('chat', m)", 'Everybody, also Joy', '`io` is everybody who is connected.'],
    ["socket.emit('chat', m)", 'Only Joy', '`socket` is the one line to Joy.'],
    ["socket.broadcast.emit('chat', m)", 'Everybody except Joy', '`broadcast` leaves out the one who has spoken.'],
    ["io.to('g7').emit('chat', m)", 'Everybody in the room g7', '`to` chooses a room.'],
  ] as const;
  const [code, right, why] = one(r, all);
  return pick(`Joy has sent something, and she is not in any room. The server says \`${code}\`. Who gets it?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right)], why);
};

const TALKS = `import express from 'express';

const app = express();
const fans = new Set();

app.get('/games/g7/live', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
  });
  res.write('data: {"home":20,"away":18}\\n\\n');
  fans.add(res);
  req.on('close', () => fans.delete(res));
});

// In real life, the referee does this.
let home = 20;
setInterval(() => {
  home += 2;
  for (const res of fans) res.write(\`data: {"home":\${home},"away":18}\\n\\n\`);
}, 3000);

app.listen(3000);`;
/** Express that tells all fans what the referee does. */
const LIVE = `import express from 'express';

const app = express();
app.use(express.json());
const game = { home: 20, away: 18 };
const fans = new Set();

app.get('/live', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/event-stream' });
  res.write(\`data: \${JSON.stringify(game)}\\n\\n\`);
  fans.add(res);
  req.on('close', () => fans.delete(res));
});
app.post('/points', (req, res) => {
  game[req.body.team] += req.body.n;
  for (const f of fans) f.write(\`data: \${JSON.stringify(game)}\\n\\n\`);
  res.sendStatus(204);
});

app.listen(3000);`;
const FAN = `import { useEffect, useState } from 'react';

const points = (team, n) => fetch('/points', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ team, n }),
});

export default function App() {
  const [game, setGame] = useState(null);

  useEffect(() => {
    const line = new EventSource('/live');
    line.onmessage = (e) => setGame(JSON.parse(e.data));
    return () => line.close();
  }, []);

  if (!game) return <p>One moment …</p>;
  return (
    <>
      <h1>Kapre {game.home} : {game.away} Duwende</h1>
      <button onClick={() => points('home', 2)}>+2 Kapre</button>
      <button onClick={() => points('away', 3)}>+3 Duwende</button>
    </>
  );
}`;
const EVENTS = `import express from 'express';

const app = express();
const news = ['Tip-off!', 'Joy scores', 'Time-out', 'Dino fouls'];

app.get('/news', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/event-stream' });
  // What was the last thing that this fan has heard?
  let n = Number(req.get('Last-Event-ID') ?? 0);
  const timer = setInterval(() => {
    if (n === news.length) return res.write('event: over\\ndata: Bye\\n\\n');
    n += 1;
    res.write(\`id: \${n}\\ndata: \${news[n - 1]}\\n\\n\`);
  }, 1000);
  req.on('close', () => clearInterval(timer));
});

app.listen(3000);`;
const BOTH = `import { createServer } from 'node:http';
import express from 'express';
import { WebSocketServer } from 'ws';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/chat' });

wss.on('connection', (socket) => {
  socket.send('Welcome to the chat!');

  socket.on('message', (data) => {
    for (const other of wss.clients) other.send(data.toString());
  });
  socket.on('close', () => console.log('left:', wss.clients.size));
});

server.listen(3000);`;
const ROOMS = `import { createServer } from 'node:http';
import express from 'express';
import { Server } from 'socket.io';

const app = express();
const http = createServer(app);
const io = new Server(http);

io.on('connection', (socket) => {
  socket.on('join', (game) => socket.join(game));

  socket.on('chat', (game, text, done) => {
    if (!socket.rooms.has(game)) return done('Join first');
    io.to(game).emit('chat', { text, at: new Date() });
    done('ok');
  });
});

http.listen(3000);`;
const CHAT = `import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const socket = io();
socket.on('connect', () => socket.emit('join', 'g7'));

export default function App() {
  const [all, setAll] = useState([]);

  useEffect(() => {
    const add = (m) => setAll((old) => [...old, m.text]);
    socket.on('chat', add);
    return () => socket.off('chat', add);
  }, []);

  const send = (form) => socket.emit('chat', 'g7', form.get('text'),
    (answer) => console.log('The server says:', answer));

  return (
    <>
      <form action={send}>
        <input name="text" aria-label="Your message" />
        <button>Send</button>
      </form>
      {all.map((t, i) => <p key={i}>{t}</p>)}
    </>
  );
}`;
const DOOR = `import { createServer } from 'node:http';
import express from 'express';
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';

const http = createServer(express());
const io = new Server(http);

io.use((socket, next) => {
  try {
    const { token } = socket.handshake.auth;
    socket.data.user = jwt.verify(token, process.env.SECRET, { algorithms: ['HS256'] });
    next();
  } catch {
    next(new Error('Please sign in'));
  }
});

io.on('connection', (socket) => {
  socket.on('chat', (text) => {
    if (typeof text !== 'string' || !text.trim() || text.length > 200) return;
    io.emit('chat', { by: socket.data.user.name, text });
  });
});

http.listen(3000);`;

export const WE2F = [
  /* ----------------------------------------------------------- 13 */
  lesson(
    'Somebody sends a cat',
    'take in files without filling your disk, trusting a name, or showing where somebody lives',
    [
      note(
        'A form with a parcel',
        'JSON consists of text. A picture consists of bytes, and you can only press it into JSON if it gets a third bigger. So browsers send files in another way: `multipart/form-data`, a parcel with several things in it, one below the other. `express.json()` does not open it. The package **multer** does:',
        serve(FIRST, { asks: ['POST /photos form {"title":"My cat","photo":"@cat.jpg image/jpeg 300KB JPEG"}'] }),
        'The normal fields are in `req.body`, the file is in `req.file`. `single(\'photo\')` means: one file, in the field `photo`. With `dest`, multer puts it into this folder, under a name drawn by chance.',
      ),
      pick('On the phone of Joy, the file is called `cat (2) final.jpg`. Where does the server find this name?', ['`req.file.originalname`', '`req.file.filename`', '`req.file.path`', '`req.body.photo`'], '`filename` is what multer has drawn, and `path` is where it lies. The original name comes from the sender, and he can write whatever he wants into it.'),
      note(
        'Two gigabytes, please',
        'Without a limit, everybody may send as much as he likes. The disk is full, or the memory, and the server falls over. Nobody needs to be clever for that, a holiday video is enough. So:',
        serve(BIG, { oops: true, asks: ['POST /photos form {"photo":"@cat.jpg image/jpeg 300KB JPEG"}', 'POST /photos form {"photo":"@holiday.mp4 video/mp4 700MB"}', 'POST /photos form {"video":"@cat.jpg image/jpeg 300KB JPEG"}'] }),
        'Multer stops reading as soon as it is too much, and hands over an error with a `code`. 413 means: **Payload Too Large**. The third request has the file in the wrong field. That one is still a 500, which is not fair, because it is the fault of the sender.',
        careful('`memoryStorage` keeps the file in memory. With 100 uploads of 20 MB at the same time, that is 2 GB. For big files, use a folder, or the way at the end of this class.'),
      ),
      fillserve('The error handler. A file that is too big gets 413, every other complaint of multer 400, and the rest goes on.', `import express from 'express';
import multer from 'multer';

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  [[limits|max|rules]]: { fileSize: 1024 * 1024 },
});

app.post('/photos', upload.single('photo'), (req, res) => {
  res.sendStatus(201);
});
app.get('/oops', () => { throw new Error('The disk is full'); });

app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.sendStatus([[413|404|201]]);
  if (err instanceof [[multer.MulterError|Error|express.Router]]) return res.sendStatus(400);
  [[next(err)|next()]];
});

app.listen(3000);`, 'Only errors of multer are the fault of the sender. If the disk is full, that is your problem, and it stays a 500.', { oops: true, asks: ['POST /photos form {"photo":"@cat.jpg image/jpeg 3MB JPEG"}', 'POST /photos form {"foto":"@cat.jpg image/jpeg 30KB JPEG"}', 'GET /oops'] }),
      note(
        'He says it is a picture',
        'The name and the type of the file come from the sender. He can write `cat.jpg` and `image/jpeg` onto anything:',
        serve(LIES, { asks: ['POST /photos form {"photo":"@cat.jpg image/jpeg 300KB JPEG"}', 'POST /photos form {"photo":"@cat.jpg image/jpeg 1KB <html><script>"}'] }),
        'What does not lie are the first bytes of the content itself. Nearly every kind of file begins with something that is always the same, the **magic bytes**:',
        table(['Kind', 'Begins with'], ['JPEG', '`ff d8 ff`'], ['PNG', '`89 50 4e 47`'], ['PDF', '`25 50 44 46`'], ['ZIP, also DOCX', '`50 4b 03 04`']),
        'Make a list of what you **allow**. A list of what is forbidden is never complete.',
      ),
      sort('What can you believe?', { 'Measured by you': ['`file.size`', 'the first bytes of `file.buffer`', 'the user in the session'], 'Said by the sender': ['`file.originalname`', '`file.mimetype`', '`req.body.title`'] }, 'A useful question for everything that arrives: have I looked at it myself, or has somebody told me?'),
      note(
        'Never his name',
        'Would you store a file under the name that somebody has written on it? Then think of these three:',
        list('`cat.jpg`, for the second time today. The first cat is gone', '`../../server.js`, a name that walks out of the folder', '`page.html`, which your own server then shows to everybody'),
        'So throw dice for the name, and choose the ending yourself, from what the bytes say. The old name may go into the database, as a text to show, nothing more:',
        raw('js', "const name = `${randomUUID()}.jpg`;\nawait writeFile(`uploads/${name}`, buffer);\nawait Photo.create({\n  name,\n  title: req.file.originalname,\n  by: req.user.id,\n});"),
      ),
      mend('This server believes everything. Repair it: only JPEG and PNG, checked by their first three bytes (415 for the others), at most 1 MB, and 400 if no file has come. The name is a `randomUUID()` with the right ending.', TRUST, [
        ['POST /photos form {"photo":"@cat.jpg image/jpeg 300KB JPEG"}', '201 {"name":"…-…-….jpg"}'],
        ['POST /photos form {"photo":"@sea.JPG image/jpeg 80KB PNG"}', '201 {"name":"…-…-….png"}'],
        ['POST /photos form {"photo":"@cat.jpg image/jpeg 1KB <html>"}', '415 …'],
        ['POST /photos form {"photo":"@big.jpg image/jpeg 3MB JPEG"}', '413 …'],
        ['POST /photos form {"title":"I forgot it"}', '400 …'],
      ], [
        ["const app = express();\nconst upload = multer({ storage: multer.memoryStorage() });", "const KINDS = { ffd8ff: 'jpg', '89504e': 'png' };\nconst app = express();\nconst upload = multer({\n  storage: multer.memoryStorage(),\n  limits: { fileSize: 1024 * 1024 },\n});"],
        ["  const name = req.file.originalname;\n", "  if (!req.file) return res.status(400).json({ error: 'No picture' });\n  const start = req.file.buffer.subarray(0, 3).toString('hex');\n  const kind = KINDS[start];\n  if (!kind) return res.status(415).json({ error: 'JPEG or PNG' });\n  const name = `${randomUUID()}.${kind}`;\n"],
      ], ['The limit goes into the brackets of `multer({ … })`: `limits: { fileSize: 1024 * 1024 }`.', '`req.file.buffer.subarray(0, 3).toString(\'hex\')` gives you `ffd8ff` or `89504e`.', 'An object with these two as keys gives you the ending: `{ ffd8ff: \'jpg\', \'89504e\': \'png\' }`. If nothing comes out, it is a 415.'], '415 means: Unsupported Media Type. Did you see the second one? It is called .JPG, and it is a PNG. It happens all the time, without any bad intention.'),
      note(
        'Giving it back',
        'The folder with the uploads never belongs into `public`. Give the files back through a route of your own. There you can ask who may see them, and say what they are:',
        raw('js', "app.get('/photos/:id', signedIn, async (req, res) => {\n  const photo = await Photo.findById(req.params.id);\n  if (!photo?.by.equals(req.user.id)) return res.sendStatus(404);\n  res.type(photo.name);\n  res.set('X-Content-Type-Options', 'nosniff');\n  res.sendFile(photo.name, { root: 'uploads' });\n});"),
        '`nosniff` tells the browser: do not guess what this could be. For things that people only want to have, like a PDF, add `Content-Disposition: attachment`. Then it is downloaded and not shown.',
        careful('An SVG is a picture, and also a document that may contain JavaScript. If somebody opens it at your address, it runs with the rights of your page. So do not allow SVG, or make a PNG out of it.'),
      ),
      pick('Why is it dangerous to show an uploaded web page at your own address?', ['Its script runs as if you had written it, with the session of the visitor', 'The browser refuses all pages of the server afterwards', 'Web pages need too much space on the disk', 'The visitor sees the name of the sender'], 'For the browser, the address counts, and it is yours. That is why big sites keep the files of their users under a completely different domain.'),
      note(
        'Not on this computer',
        'You have put the pictures into `uploads/`, and everything works. Then you put a new version online, and all pictures are gone. On most platforms, the server gets a **fresh disk** with every start. And if there are two servers, the picture lies on one, and the next request goes to the other.',
        'Files belong into an **object storage**: Amazon S3, Cloudflare R2, the storage of Firebase or Supabase. It is a huge drawer: under a name there lies a file. Your database only remembers the name.',
        table(['Where', 'What'], ['Database', 'whose picture it is, the title, the name'], ['Object storage', 'the bytes'], ['Your server', 'nothing that has to survive']),
        'And how does the picture get there? Not through your server. It only hands out a **ticket**, and the phone brings the parcel itself:',
        flow(['io', 'Phone: I have a JPEG of 2 MB'], ['do', 'Server: checks who it is, signs a ticket'], ['io', 'Phone: brings the file to the storage'], ['do', 'Storage: checks the ticket'], ['io', 'Phone: tells the server that it is there']),
      ),
      note(
        'A ticket for one file',
        'Such a ticket is a normal address with a date and a signature. It is called a **signed URL** (or presigned URL). You already know everything that is in it from class 7. Here both sides are in one file, so that you can watch:',
        serve(TICKET, { env: { KEY: 'only-we-two-know-this' }, asks: ['GET /photos/cat.jpg > url', 'GET {{url}}', 'GET {{url}}7', 'wait 6m', 'GET {{url}}'] }),
        'The storage needs no list of users. It only computes the signature again, with the same key. For real, you would write `await getSignedUrl(…)` from the kit of the storage, and the signature is longer.',
      ),
      order('Joy uploads a picture directly into the storage. What is the order?', ['The phone tells the server what it wants to upload', 'The server checks who is asking, and the size', 'The server signs an address for one file and five minutes', 'The phone sends the bytes to this address', 'The phone tells the server that the file is there', 'The server writes the name into the database'], 'The server never touches the bytes. So a small one is enough, even if a thousand people upload something at once.'),
      note(
        'Make it small, and forget where',
        'A phone takes a picture with 4000 pixels, and your page shows it with 400. The package **sharp** makes it small:',
        raw('js', "import sharp from 'sharp';\n\nconst small = await sharp(req.file.buffer)\n  .autoOrient()\n  .resize({ width: 1200, withoutEnlargement: true })\n  .webp({ quality: 80 })\n  .toBuffer();"),
        'It has two more advantages. If it is no picture at all, sharp throws an error, and that is the best test of all. And the new picture does not contain what was hidden in the old one. In a photo from a phone, there may be the **place** where it was taken, exact to a few meters. Somebody who sells his bike in a forum does not want to tell everybody where it stands at night.',
      ),
      fillraw('A small picture for the list: square, 200 × 200, without lying on its side.', 'js', "const thumb = await sharp(buffer)\n  .[[autoOrient|flip|negate]]()\n  .[[resize|crop|zoom]]({ width: 200, height: 200, fit: '[[cover|fill|none]]' })\n  .webp({ quality: 70 })\n  .toBuffer();", 'Phones store the picture as it is, and next to it a note “please turn it”. `cover` cuts off what sticks out. `fill` would squeeze the faces.'),
      note(
        'From the page',
        'Now the other side. Choose a picture from your phone. It does **not** leave it: the server runs in this little box.',
        react(PAGE, { server: { code: SAFE } }),
        'A `FormData` is the parcel. Two mistakes that everybody makes once:',
        list('`JSON.stringify(form)` gives `{}`. A form is no object', 'Writing `Content-Type: multipart/form-data` yourself. The browser also puts a dividing line into this header, and without it, nobody can open the parcel. So leave the header out'),
      ),
      fillreact('Complete the page. The title and the file go into one parcel.', `import { useState } from 'react';

export default function App() {
  const [text, setText] = useState('');

  async function send(e) {
    e.preventDefault();
    const form = new [[FormData|Object]](e.target);
    form.append('photo', new File(['JPEG'], 'cat.jpg', { type: 'image/jpeg' }));
    const res = await fetch('/photos', {
      method: 'POST',
      [[body|data]]: form,
    });
    setText(await res.text());
  }

  return (
    <form onSubmit={send}>
      <input [[name|id]]="title" defaultValue="My cat" aria-label="Title" />
      <button>Send the cat</button>
      <p>{text}</p>
    </form>
  );
}`, '`new FormData(form)` collects all fields that have a `name`. And there is no header, on purpose.', { act: ['click Send the cat'], server: { code: `import express from 'express';
import multer from 'multer';

const app = express();
app.post('/photos', multer().single('photo'), (req, res) => {
  res.send(\`\${req.file?.originalname ?? 'No file'}, title: \${req.body?.title ?? '?'}\`);
});
app.use((err, req, res, next) => res.status(500).send(err.message));
app.listen(3000);` } }),
    ],
    [
      'Files come as `multipart/form-data`. **multer** opens the parcel: fields in `req.body`, files in `req.file`.',
      'Always set `limits`. Too big is 413, a wrong kind 415, nothing at all 400.',
      'Name and type come from the sender. Look at the **first bytes**, and only allow what is on your list.',
      'Throw dice for the name, and give files back through a route that asks who is there.',
      'The disk of a server is not made for ever. Files belong into an **object storage**, and the database remembers the name.',
      'A **signed URL** is a ticket for one file and a few minutes. So big files do not pass through your server.',
      'Make pictures small, and by that forget the place where they were taken.',
    ],
    [
      bytes,
      heavy,
      pick('Where do you find the text fields of a form with a file, after multer?', ['`req.body`', '`req.file`', '`req.query`', '`req.params`'], 'Fields are fields. Only the files lie somewhere else.'),
      answers('What does the server answer?', BIG, 'POST /photos form {"photo":"@cat.jpg image/jpeg 5MB JPEG"}', '413 {"error":"At most 2 MB, please"}', ['201 {"bytes":5242880}', '201 {"bytes":2097152}', '500 MulterError: File too large'], 'Multer calls the error handler with the code `LIMIT_FILE_SIZE`, and there it becomes a 413.'),
      pick('After every new version, all uploaded pictures are gone. What is the reason?', ['They lie on the disk of the server, and it is fresh after every start', 'Multer deletes files after a day', 'The browser has cleared its cache', 'The pictures had no ending'], 'The disk belongs to the version, not to you. Pictures belong into an object storage.'),
      pick('What is in a signed URL?', ['The file, the time until which it is valid, and a signature', 'The password of the storage', 'The whole file, as text', 'The session of the user'], 'Whoever has the address may get this one file, until it runs out. That is why the time is short.'),
      sort('Which status?', { '413': ['a video of 2 GB'], '415': ['a PDF instead of a picture'], '400': ['no file at all'], '401': ['nobody is signed in'] }, 'Four different answers. The page can say something useful about every one of them.'),
    ],
  ),
  /* ----------------------------------------------------------- 14 */
  lesson(
    'Are we there yet?',
    'show changes at once: by asking again, by an open line, and by a real conversation',
    [
      note(
        'Are we there yet?',
        'HTTP has one rule: the browser asks, the server answers. The server cannot call. So how does a fan get to know that somebody has scored? The simplest way is the one of children in a car, and it is called **polling**:',
        raw('js', "setInterval(async () => {\n  const res = await fetch('/games/g7');\n  setGame(await res.json());\n}, 5000);"),
        'It is ugly, but not stupid. It works everywhere, it survives every tunnel, and nothing can get stuck. If something changes every few minutes, take it and go home. But with many people it gets expensive:',
      ),
      value('A thousand fans, one question every two seconds, a game of 40 minutes. How many requests are that?', 1200000, '40 minutes are 2,400 seconds, so 1,200 questions per fan. Together 1.2 million, and about 80 times there was something new.'),
      note(
        'He keeps talking',
        'An answer does not have to end. You know `res.write` from class 1. The server sends a line, and then **stays on the phone**. This is called **Server-Sent Events**. Send the request and wait a little:',
        serve(TALKS, { asks: ['GET /games/g7/live', 'wait 6s'] }),
        'Two things make an open answer out of it: the type `text/event-stream`, and that nobody calls `res.end()`. Each message begins with `data:` and ends with an **empty line**. If you forget the second `\\n`, the browser waits for the rest, for ever.',
        careful('Look at `req.on(\'close\', …)`. Without this line, everybody who has ever looked stays in the list. After a week, your server writes to thousands of people who have gone long ago, and one night the memory is full.'),
      ),
      fillserve('Complete the open line.', `import express from 'express';

const app = express();

app.get('/clock', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/[[event-stream|html|plain]]' });
  let n = 0;
  const timer = setInterval(() => {
    n += 1;
    res.[[write|end]]([[\`data: \${n}\\n\\n\`|\`data: \${n}\\n\`|\`text: \${n}\\n\\n\`]]);
  }, 1000);
  req.on('close', () => clearInterval(timer));
});

app.listen(3000);`, '`end` would hang up after the first second. And without the empty line, the message is not finished.', { asks: ['GET /clock', 'wait 3s'] }),
      note(
        'And the page?',
        'In the browser, there is `EventSource` for it. No package, four lines. Here are two phones and one server. Play:',
        react(FAN, { phones: 2, act: ['click +2 Kapre', '2: click +3 Duwende'], server: { code: LIVE } }),
        'The points go the normal way, with a POST. Only the news come over the open line. And the server on the other side:',
        raw('js', "app.post('/points', (req, res) => {\n  game[req.body.team] += req.body.n;\n  for (const f of fans) {\n    f.write(`data: ${JSON.stringify(game)}\\n\\n`);\n  }\n  res.sendStatus(204);\n});"),
      ),
      fillreact('Complete the hook. If somebody leaves the page, the line has to be closed.', `import { useEffect, useState } from 'react';

export default function App() {
  const [n, setN] = useState(0);
  const [on, setOn] = useState(true);
  return (
    <>
      <button onClick={() => setOn(!on)}>{on ? 'Leave' : 'Come back'}</button>
      {on && <Clock tell={setN} />}
      <p>Heard: {n}</p>
    </>
  );
}

function Clock({ tell }) {
  useEffect(() => {
    const line = new [[EventSource|EventTarget|Request]]('/clock');
    line.[[onmessage|onopen]] = (e) => tell(Number(e.[[data|text]]));
    [[return () => line.close()|return line]];
  }, []);
  return <p>I am listening …</p>;
}`, 'An effect that opens something gives back a function that closes it. That was true for timers, for Firestore, and it is true here.', { act: ['wait 2500', 'click Leave', 'wait 3000', 'click Come back'], server: { code: `import express from 'express';

const app = express();
app.get('/clock', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/event-stream' });
  let n = 0;
  const timer = setInterval(() => res.write(\`data: \${++n}\\n\\n\`), 1000);
  req.on('close', () => (clearInterval(timer), console.log('hung up')));
});
app.listen(3000);` } }),
      note(
        'Where were we?',
        'The best thing about `EventSource`: if the line breaks, it calls **again by itself**, after about three seconds. And if your messages have an `id`, it says what it has heard last. Then nobody misses anything:',
        serve(EVENTS, { asks: ['GET /news', 'wait 3s', 'GET /news\nLast-Event-ID: 2', 'wait 3s'] }),
        table(['Line', 'Means'], ['`data:`', 'the message itself'], ['`event:`', 'a name. Then `addEventListener(\'over\', …)` hears it, and not `onmessage`'], ['`id:`', 'comes back as `Last-Event-ID`'], ['`retry:`', 'so many milliseconds until the next try']),
      ),
      note(
        'Both at the same time',
        'If **both** sides have something to say, and often, there is **WebSocket**. It begins as a normal request with the wish `Upgrade: websocket`. The server answers 101, and from then on it is no HTTP any more, but a phone call. The package is called `ws`:',
        serve(BOTH, { asks: ['joy opens /chat', 'ben opens /chat', 'joy says Is it still raining?', 'ben says Cats and dogs', 'ben hangs up', 'joy says Anybody?'] }),
        '`socket` is **one** line, `wss.clients` are all of them. The arrow down is what arrives, the arrow up is what somebody sends. There are no routes, no status codes and no headers any more. Only messages, and you decide what they mean.',
      ),
      pick('In this chat, everybody also gets his own message back. You write `socket.send(…)` instead of the loop. What happens?', ['Only the sender sees his message, and nobody else', 'Everybody sees it, but only once', 'The server ends', 'It goes to the oldest line'], '`socket` is the line of the one who has spoken. That is an echo and no chat. It is the most common mistake with the first chat.'),
      note(
        'With rooms and names',
        'After an hour with `ws`, you begin to build: names for the messages, a new try after a tunnel, groups, answers. All of this is in **Socket.IO**, and that is why so many projects use it. Write something:',
        react(CHAT, { phones: 2, act: ['type Your message=Go Kapre!', 'click Send', '2: type Your message=Defense!', '2: click Send'], server: { code: ROOMS } }),
        'On both sides the same words: `emit` says something, `on` hears it. If the last thing in `emit` is a function, the other side can answer with it. And the server puts people into rooms, one for each game:',
        raw('js', "io.on('connection', (socket) => {\n  socket.on('join', (game) => {\n    socket.join(game);\n  });\n  socket.on('chat', (game, text, done) => {\n    if (!socket.rooms.has(game)) {\n      return done('Join first');\n    }\n    io.to(game).emit('chat', { text });\n    done('ok');\n  });\n});"),
        careful('Socket.IO speaks a language of its own. A normal `new WebSocket(…)` cannot talk to it, and the other way round neither. So take the same thing on both sides.'),
      ),
      match('Who hears it?', { "`socket.emit('x')`": 'Only this one', "`io.emit('x')`": 'Everybody', "`io.to('g7').emit('x')`": 'Everybody in one room', "`socket.broadcast.emit('x')`": 'Everybody except this one' }, 'You will look this up a hundred times. That is normal.'),
      note(
        'Who is talking?',
        'An open line is also an open door. Everything from the classes 5 to 8 is also true here, only that no middleware of Express helps you:',
        raw('js', DOOR.slice(DOOR.indexOf('io.use'), DOOR.indexOf('\n\nhttp.listen'))),
        list('Ask at the door, **once**, with `io.use`. The page sends its token along: `io({ auth: { token } })`', 'Whoever has spoken is in `socket.data.user`, never in the message', 'Check every message like a form: type, length, and how many per second', 'A line can stay open for days. If somebody is thrown out, his lines have to be closed as well'),
      ),
      fillhost('Joy wants to talk, and Ben has no token. And Joy pretends to be somebody else. Complete the server.', `import { createServer } from 'node:http';
import { Server } from 'socket.io';

const http = createServer();
const io = new Server(http);

io.[[use|on]]((socket, next) => {
  const { name, token } = socket.[[handshake.auth|data]];
  if (token !== 'mangga') return next(new Error('Please sign in'));
  socket.data.name = name;
  next();
});

io.on('connection', (socket) => {
  socket.on('chat', (m) => {
    io.emit('chat', { by: [[socket.data.name|m.by]], text: m.text });
  });
});

http.listen(3000);`, 'The page has sent `by: "Liza"`. If the server passed that on, everybody could speak with the voice of somebody else.', `import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

export default function App() {
  const [lines, setLines] = useState([]);
  useEffect(() => {
    const say = (t) => setLines((old) => [...old, t]);
    const joy = io({ auth: { name: 'Joy', token: 'mangga' } });
    const ben = io({ auth: { name: 'Ben' } });
    joy.on('chat', (m) => say(m.by + ': ' + m.text));
    joy.on('connect', () => joy.emit('chat', { by: 'Liza', text: 'Hi!' }));
    ben.on('connect', () => say('Ben is in.'));
    ben.on('connect_error', (e) => say('Ben stays outside: ' + e.message));
    return () => [joy, ben].forEach((s) => s.disconnect());
  }, []);
  if (!lines.length) return <p>Nobody is here.</p>;
  return lines.map((t, i) => <p key={i}>{t}</p>);
}`, { act: ['wait 500'] }),
      note(
        'Which one do I take?',
        table(['Way', 'Good for'], ['Polling', 'rarely something new, few people, no wish for trouble'], ['SSE', 'news from the server: scores, bells, progress, the answer of an AI word by word'], ['WebSocket', 'chat, games, drawing together'], ['Firestore', 'the same, and somebody else is awake at night']),
        'Take the smallest one that is enough. Two things to know before you choose:',
        list('Servers that only live for one request, as on Vercel, cannot hold a line for hours', 'If there is **more than one** server, Joy may be connected to the first, and Ben to the second. Then they do not hear each other'),
        'For the second problem, the servers need a common friend who passes everything on. Mostly that is **Redis**, and for Socket.IO there is a finished adapter:',
        flow(['io', 'Joy tells server 1'], ['do', 'Server 1 tells Redis'], ['do', 'Redis tells all servers'], ['io', 'Server 2 tells Ben']),
      ),
      sort('What is enough?', { Polling: ['has my video been converted?', 'the weather, once per hour'], SSE: ['the score for a thousand fans', 'the answer of an AI, word by word'], WebSocket: ['chess for two', 'a cursor that everybody sees moving'] }, 'Whoever only listens needs no WebSocket. Whoever only looks now and then needs no line at all.'),
    ],
    [
      'With **polling**, the page asks again and again. Simple, and enough for more than people think.',
      '**Server-Sent Events**: the answer stays open. `text/event-stream`, `data: …`, and an empty line.',
      '`EventSource` calls again by itself, and with `id` nobody misses anything.',
      '**WebSocket** goes in both directions. Socket.IO adds names, rooms, answers and new tries.',
      'Whoever goes away has to be taken out of the list, otherwise the memory fills up.',
      'Check the token at the door, and take the name from `socket.data`, never from the message.',
      'With more than one server, they need something like Redis in between.',
    ],
    [
      often,
      which,
      who,
      pick('An `EventSource` gets no message, although the server writes `data: 5\\n`. What is missing?', ['A second `\\n`. Only an empty line ends a message', '`res.end()` after every message', 'JSON around the 5', 'A token'], 'Until then, the browser believes that more lines are coming.'),
      pick('What does the server answer if it agrees to a WebSocket?', ['101 Switching Protocols', '200 OK', '204 No Content', '301 Moved Permanently'], '101 means: from now on we speak something else.'),
      value('Three phones are connected to the chat with `for (const other of wss.clients) other.send(…)`. One of them says something. How many messages does the server send?', 3, 'One to each, also to the one who has spoken.'),
      pick('The memory of a server with open lines grows every day. What was probably forgotten?', ['To take people out of the list when they hang up', 'To send `id` with every message', 'To use JSON', 'To close the browser'], 'A `Set` never forgets anybody by itself.'),
    ],
  ),
];
