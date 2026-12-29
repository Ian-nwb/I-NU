/** Padala, the small delivery service of Advanced Mobile Programming: its server, and phones that talk to it while you read. */
import { app, type App, type Block } from './types.ts';

/** The server of the lessons. It really runs, see src/serve. */
export const API = `import express from 'express';

const app = express();
app.use(express.json());

const parcels = [
  { id: 1, to: 'Mika', address: '12 Sampaguita St.', status: 'waiting', fee: 60 },
  { id: 2, to: 'Kuya Bong', address: '3 Narra St.', status: 'onTheWay', fee: 45 },
  { id: 3, to: 'Lola Remy', address: '88 Mabini St.', status: 'delivered', fee: 45 },
];

app.get('/parcels', (req, res) => res.json(parcels));
app.get('/parcels/:id', (req, res) => {
  const parcel = parcels.find((p) => p.id === Number(req.params.id));
  if (!parcel) return res.status(404).json({ error: 'No such parcel' });
  res.json(parcel);
});
app.post('/parcels', (req, res) => {
  const { to, address } = req.body ?? {};
  if (!to || !address) return res.status(400).json({ error: 'to and address, please' });
  const parcel = { id: parcels.length + 1, to, address, status: 'waiting', fee: 60 };
  parcels.push(parcel);
  res.status(201).json(parcel);
});
app.patch('/parcels/:id', (req, res) => {
  const parcel = parcels.find((p) => p.id === Number(req.params.id));
  if (!parcel) return res.status(404).json({ error: 'No such parcel' });
  parcel.status = req.body.status;
  res.json(parcel);
});

app.listen(3000);`;

/** How the phones look. */
const LOOK = `body{padding:0;background:#eef1f8}#root{max-width:22rem;margin:0 auto}
.top{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;gap:.5rem;min-height:48px;padding:.3rem .9rem;background:#22418f;color:#fff;font-weight:700;font-size:1.08rem}
.top button,.top select{min-height:34px;margin:0;width:auto;font-size:.88rem;background:#ffffff2e;border:0;color:#fff}
.list{list-style:none;margin:0;padding:.6rem}.list li{display:flex;justify-content:space-between;align-items:center;gap:.6rem;margin:0 0 .5rem;padding:.55rem .8rem;border-radius:12px;background:#fff;box-shadow:0 1px 3px #1b2a5533}
.list small{display:block;color:#5c6680}.list li button{flex:none;min-height:36px}
.mid{padding:1.4rem 1rem;text-align:center}.tools{padding:.5rem .7rem;background:#dfe6f7;font-size:.92rem}.tools label{display:flex;align-items:center;min-height:32px}.pad{padding:.3rem .8rem .8rem}
.wait{opacity:.55}.snack{margin:.4rem .6rem .7rem;padding:.6rem .8rem;border-radius:8px;background:#2b3044;color:#fff;font-size:.95rem}
.spin{display:inline-block;width:30px;height:30px;border:4px solid #c9d3ea;border-top-color:#22418f;border-radius:50%;animation:s .9s linear infinite}@keyframes s{to{transform:rotate(1turn)}}
.tag{flex:none;padding:.1rem .5rem;border-radius:1rem;background:#dfe6f7;font-size:.82rem}.tag.ok{background:#cdeedd}.tag.no{background:#fbdde0}`;
/** An app on a phone that one can really use. Its own code is not shown: the lesson shows the Dart that does the same. */
export const handy = (code: string, more: App = {}): Block => app(code, { css: LOOK, handy: true, ...more });
