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

function counts(s: string): number[] {
  const result = Array(26).fill(0);
  for (const ch of s) result[ch.charCodeAt(0) - 97]++;
  return result;
}

function brute(s: string): string {
  const left = counts(s);
  const path: number[] = [];
  function visit(): boolean {
    if (path.length === s.length) return true;
    for (let id = 0; id < left.length; id++) {
      if (left[id] === 0 || path.at(-1) === id) continue;
      left[id]--;
      path.push(id);
      if (visit()) return true;
      path.pop();
      left[id]++;
    }
    return false;
  }
  return visit() ? String.fromCharCode(...path.map(id => id + 97)) : "";
}

function byHeap(s: string): string {
  const queue = new MaxHeap();
  counts(s).forEach((n, id) => { if (n > 0) queue.push([n, id]); });
  const out: string[] = [];
  let held: Entry = [0, -1];
  while (queue.size) {
    const [n, id] = queue.pop();
    out.push(String.fromCharCode(97 + id));
    if (held[0] > 0) queue.push(held);
    held = [n - 1, id];
  }
  return held[0] === 0 ? out.join("") : "";
}

function bySlots(s: string): string {
  const left = counts(s);
  const maxId = left.indexOf(Math.max(...left));
  if (left[maxId] > Math.ceil(s.length / 2)) return "";
  const out: string[] = Array(s.length);
  let slot = 0;
  function place(id: number): void {
    for (let copies = 0; copies < left[id]; copies++) {
      if (slot >= s.length) slot = 1;
      out[slot] = String.fromCharCode(97 + id);
      slot += 2;
    }
  }
  place(maxId);
  left.forEach((_, id) => { if (id !== maxId) place(id); });
  return out.join("");
}

const cases: [string, boolean][] = [
  ["g", true], ["kkjkj", true], ["vvvvx", false], ["aabbcc", true],
  ["bbbddd", true], ["xxxxxyyyyyz", true], ["z".repeat(251) + "a".repeat(249), false],
  ["m".repeat(250) + "n".repeat(250), true],
];
for (const [input, possible] of cases) {
  const results = [byHeap(input), bySlots(input)];
  if (input.length <= 12) results.push(brute(input));
  for (const out of results) {
    assert.equal(Boolean(out), possible);
    if (possible) {
      assert.deepEqual(counts(out), counts(input));
      assert.ok(!/(.)\1/.test(out));
    }
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
