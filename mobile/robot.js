/**
 * Plays the class that is open, from the first page to the bell. It runs inside of the app.
 * It knows no answers. It guesses until the dog shows it how it goes, like somebody in a hurry.
 */
async (seconds = 90) => {
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const page = () => [...document.querySelectorAll('.over')].filter((e) => !e.hidden).at(-1);
  const all = (s) => [...page().querySelectorAll(s)].filter((e) => !e.disabled);
  const button = (text) => all('.foot .btn').find((b) => text.test(b.textContent.trim()));
  const type = (input, text) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, text);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const start = performance.now();
  const time = () => Math.round((performance.now() - start) / 100) / 10;
  let moves = 0;
  let pages = 0;
  /** What to touch next. */
  const next = () => {
    const free = (list) => list[moves % list.length];
    if (all('.pool .chip').length) return all('.pool .chip')[0];
    if (all('.choices .chip').length) return page().querySelector('.hole.empty') ? all('.choices .chip')[0] : free(all('.choices .chip:not(.on)'));
    const row = all('.sort > div').find((d) => !d.querySelector('.on')) ?? free(all('.sort > div'));
    if (row) return free([...row.querySelectorAll('button:not(.on)')]);
    const right = all('.match > div:last-child button');
    if (right.length) return right.find((b) => !b.classList.contains('taken')) ?? free(right);
    if (all('.ln.tap').length) return all('.ln.tap:not(.fine)')[0];
    return all('.opt:not(.bad)')[0] ?? all('.chosen button')[0];
  };
  while (time() < seconds) {
    if (page()?.querySelector('.finish')) return { done: true, pages, moves, seconds: time() };
    const on = button(/^(Next|Finish|Sit down|Start)$/);
    const go = on ?? button(/^Show me$/) ?? button(/^(Check|Run it)$/);
    if (on) pages++;
    const field = all('.field input:not([readonly])')[0];
    if (go) go.click();
    else if (field) type(field, String(moves));
    else next()?.click();
    moves++;
    await wait(40);
  }
  return { done: false, pages, moves, seconds, text: page()?.textContent.slice(0, 300) };
};
