/** The lines and stars of `git log --graph`, drawn the way Git does it (after its graph.c). */

type State = 'padding' | 'commit' | 'merge' | 'collapsing' | 'pre';
export class GitGraph {
  private commit = '';
  private parents: string[] = [];
  private columns: string[] = [];
  private fresh: string[] = [];
  private mapping: number[] = [];
  private old: number[] = [];
  private size = 0;
  private width = 0;
  private at = 0;
  private atBefore = 0;
  private layout = 0;
  private added = 0;
  private addedBefore = 0;
  private state: State = 'padding';
  private before: State = 'padding';
  private expand = 0;

  /** The next commit. Only parents that will be shown, too. */
  next(commit: string, parents: string[]): void {
    this.commit = commit;
    this.parents = parents;
    this.atBefore = this.at;
    [this.columns, this.fresh] = [this.fresh, []];
    const most = this.columns.length + parents.length;
    this.size = 2 * most;
    for (let i = 0; i < this.size; i++) this.mapping[i] = -1;
    this.width = 0;
    this.addedBefore = this.added;
    this.added = 0;
    let seen = false;
    for (let i = 0; i <= this.columns.length; i++) {
      if (i === this.columns.length && seen) break;
      const c = i === this.columns.length ? commit : this.columns[i]!;
      if (c === commit) {
        seen = true;
        this.at = i;
        this.layout = -1;
        for (const p of parents) this.insert(p, i);
        if (!parents.length) this.width += 2;
      } else this.insert(c, -1);
    }
    while (this.size > 1 && this.mapping[this.size - 1]! < 0) this.size--;
    this.expand = 0;
    this.state = this.needsRoom() ? 'pre' : 'commit';
  }
  private needsRoom = (): boolean => this.parents.length >= 3 && this.at < this.columns.length - 1 && this.expand < (this.parents.length + this.layout - 3) * 2;
  private insert(c: string, idx: number): void {
    let i = this.fresh.indexOf(c);
    if (i < 0) i = this.fresh.push(c) - 1;
    let to: number;
    if (this.parents.length > 1 && idx > -1 && this.layout === -1) {
      const dist = idx - i;
      const shift = dist > 1 ? 2 * dist - 3 : 1;
      this.layout = dist > 0 ? 0 : 1;
      this.added = this.parents.length + this.layout - 2;
      to = this.width + (this.layout - 1) * shift;
      this.width += 2 * this.layout;
    } else if (this.added > 0 && i === this.mapping[this.width - 2]) {
      to = this.width - 2;
      this.added = -1;
    } else {
      to = this.width;
      this.width += 2;
    }
    this.mapping[to] = i;
  }
  private go(s: State): void {
    this.before = this.state;
    this.state = s;
  }
  private right(): boolean {
    for (let i = 0; i < this.size; i++) if (this.mapping[i]! >= 0 && this.mapping[i] !== i >> 1) return false;
    return true;
  }
  get finished(): boolean {
    return this.state === 'padding';
  }
  /** One line. `true` if it is the one with the star, and the message belongs behind it. */
  line(): [string, boolean] {
    let l = '';
    let star = false;
    const all = (f: (c: string, i: number, seen: boolean) => void) => {
      let seen = false;
      for (let i = 0; i <= this.columns.length; i++) {
        if (i === this.columns.length && seen) break;
        const c = i === this.columns.length ? this.commit : this.columns[i]!;
        f(c, i, seen);
        if (c === this.commit) seen = true;
      }
    };
    if (this.state === 'padding') l = this.fresh.map(() => '| ').join('');
    else if (this.state === 'pre') {
      all((c, _, seen) => {
        l += c === this.commit ? `|${' '.repeat(this.expand)}` : seen && this.expand === 0 ? (this.before === 'merge' && this.atBefore < _ ? '\\' : '|') : seen ? '\\' : '|';
        l += ' ';
      });
      this.expand++;
      if (!this.needsRoom()) this.go('commit');
    } else if (this.state === 'commit') {
      star = true;
      all((c, i, seen) => {
        if (c === this.commit) {
          l += '*';
          const dashes = this.parents.length + this.layout - 3;
          for (let k = 0; k < dashes; k++) l += k === dashes - 1 ? '-.' : '--';
        } else if (seen && this.added > 1) l += '\\';
        else if (seen && this.added === 1) l += this.before === 'merge' && this.addedBefore > 0 && this.atBefore < i ? '\\' : '|';
        else if (this.before === 'collapsing' && this.old[2 * i + 1] === i && this.mapping[2 * i]! < i) l += '/';
        else l += '|';
        l += ' ';
      });
      this.go(this.parents.length > 1 ? 'merge' : this.right() ? 'padding' : 'collapsing');
    } else if (this.state === 'merge') {
      const first = this.parents[0];
      let parent = false;
      all((c, i, seen) => {
        if (c === this.commit) {
          let k = this.layout;
          this.parents.forEach((_, j) => {
            l += '/|\\'[k];
            if (k === 2) {
              if (this.added > 0 || j < this.parents.length - 1) l += ' ';
            } else k++;
          });
          if (this.added === 0) l += ' ';
        } else if (seen) l += `${this.added > 0 ? '\\' : '|'} `;
        else {
          l += '|';
          if (this.layout !== 0 || i !== this.at - 1) l += parent ? '_' : ' ';
        }
        if (c === first) parent = true;
      });
      this.go(this.right() ? 'padding' : 'collapsing');
    } else {
      let used = false;
      let edge = -1;
      let target = -1;
      [this.mapping, this.old] = [this.old, this.mapping];
      for (let i = 0; i < this.size; i++) this.mapping[i] = -1;
      const flat = (i: number, t: number, e: number) => {
        if (edge !== -1) return;
        edge = e;
        target = t;
        for (let j = t * 2 + 3; j < i - 2; j += 2) this.mapping[j] = t;
      };
      for (let i = 0; i < this.size; i++) {
        const t = this.old[i]!;
        if (t < 0) continue;
        if (t * 2 === i) this.mapping[i] = t;
        else if ((this.mapping[i - 1] ?? -1) < 0) {
          this.mapping[i - 1] = t;
          flat(i, t, i);
        } else if (this.mapping[i - 1] !== t) {
          this.mapping[i - 2] = t;
          flat(i, t, i - 1);
        }
      }
      for (let i = 0; i < this.size; i++) this.old[i] = this.mapping[i]!;
      if (this.mapping[this.size - 1]! < 0) this.size--;
      for (let i = 0; i < this.size; i++) {
        const t = this.mapping[i]!;
        if (t < 0) l += ' ';
        else if (t * 2 === i) l += '|';
        else if (t === target && i !== edge - 1) {
          if (i !== t * 2 + 3) this.mapping[i] = -1;
          used = true;
          l += '_';
        } else {
          if (used && i < edge) this.mapping[i] = -1;
          l += '/';
        }
      }
      if (this.right()) this.go('padding');
    }
    return [l.padEnd(this.width), star];
  }
}
