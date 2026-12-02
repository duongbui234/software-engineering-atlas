import assert from 'node:assert/strict';

type Entry = [number, number];

class MaxHeap {
  private data: Entry[] = [];

  get size(): number { return this.data.length; }

  push(entry: Entry): void {
    const a = this.data;
    let i = a.length;
    a.push(entry);
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (a[p][0] >= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }

  pop(): Entry {
    const a = this.data;
    const top = a[0];
    const last = a.pop()!;
    if (!a.length) return top;
    a[0] = last;
    let i = 0;
    while (2 * i + 1 < a.length) {
      let child = 2 * i + 1;
      if (child + 1 < a.length && a[child + 1][0] > a[child][0]) child++;
      if (a[i][0] >= a[child][0]) break;
      [a[i], a[child]] = [a[child], a[i]];
      i = child;
    }
    return top;
  }
}

function blocked(out: number[], id: number): boolean {
  return out.at(-1) === id && out.at(-2) === id;
}

function bruteLength(inventory: number[]): number {
  const left = [...inventory];
  const path: number[] = [];
  function visit(): number {
    let best = path.length;
    for (let id = 0; id < 3; id++) {
      if (left[id] === 0 || blocked(path, id)) continue;
      left[id]--;
      path.push(id);
      best = Math.max(best, visit());
      path.pop();
      left[id]++;
    }
    return best;
  }
  return visit();
}

function render(out: number[]): string {
  return String.fromCharCode(...out.map(id => id + 97));
}

function byScan(inventory: number[]): string {
  const left = [...inventory];
  const out: number[] = [];
  while (true) {
    let best = -1;
    for (let id = 0; id < 3; id++) {
      if (left[id] > 0 && !blocked(out, id) && (best < 0 || left[id] > left[best])) best = id;
    }
    if (best < 0) return render(out);
    out.push(best);
    left[best]--;
  }
}

function byHeap(inventory: number[]): string {
  const queue = new MaxHeap();
  inventory.forEach((n, id) => { if (n > 0) queue.push([n, id]); });
  const out: number[] = [];
  while (queue.size) {
    const first = queue.pop();
    let choice = first;
    if (blocked(out, first[1])) {
      if (!queue.size) break;
      choice = queue.pop();
      queue.push(first);
    }
    const [n, id] = choice;
    out.push(id);
    if (n > 1) queue.push([n - 1, id]);
  }
  return render(out);
}

const cases: [number[], number][] = [
  [[0, 0, 4], 2], [[5, 0, 1], 5], [[2, 2, 2], 6], [[8, 1, 2], 11],
  [[12, 2, 1], 11], [[1, 3, 5], 9], [[100, 0, 0], 2], [[100, 100, 100], 300],
];
for (const [inventory, expected] of cases) {
  if (inventory.reduce((a, b) => a + b, 0) <= 15) assert.equal(bruteLength(inventory), expected);
  for (const out of [byScan(inventory), byHeap(inventory)]) {
    assert.equal(out.length, expected);
    assert.ok(!/(.)\1\1/.test(out));
    inventory.forEach((limit, id) => {
      assert.ok([...out].filter(ch => ch.charCodeAt(0) === 97 + id).length <= limit);
    });
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
