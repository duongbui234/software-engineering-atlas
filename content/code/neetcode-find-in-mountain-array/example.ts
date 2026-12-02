import assert from "node:assert/strict";

class MountainArray {
  #values: number[];
  calls = 0;

  constructor(values: number[]) {
    this.#values = values;
  }

  length(): number {
    return this.#values.length;
  }

  get(i: number): number {
    assert(i >= 0 && i < this.length());
    this.calls++;
    return this.#values[i];
  }
}

function scan(a: MountainArray, x: number): number {
  for (let i = 0; i < a.length(); i++) if (a.get(i) === x) return i;
  return -1;
}

function searchSide(a: MountainArray, x: number, lo: number, hi: number, ascending: boolean): number {
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const value = a.get(mid);
    if (value === x) return mid;
    if (ascending ? value < x : value > x) lo = mid + 1;
    else hi = mid;
  }
  return -1;
}

function find(a: MountainArray, x: number): number {
  let lo = 0;
  let hi = a.length() - 1;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (a.get(mid) < a.get(mid + 1)) lo = mid + 1;
    else hi = mid;
  }
  const left = searchSide(a, x, 0, lo + 1, true);
  return left === -1 ? searchSide(a, x, lo + 1, a.length(), false) : left;
}

const cases: [number[], number, number][] = [
  [[1, 4, 1], 1, 0],
  [[1, 4, 1], 4, 1],
  [[1, 4, 1], 0, -1],
  [[2, 6, 9, 7, 3], 7, 3],
  [[1, 5, 8, 12, 10, 8, 3], 8, 2],
  [[3, 11, 6, 4], 3, 0],
  [[5, 12, 9, 2], 2, 3],
  [Array.from({ length: 10000 }, (_, i) => 2 * Math.min(i, 10000 - i)), 9999, -1],
];

for (const [values, x, expected] of cases) {
  const baseline = new MountainArray(values);
  const candidate = new MountainArray(values);
  assert.equal(scan(baseline, x), expected);
  assert.equal(find(candidate, x), expected);
  assert(candidate.calls <= 100);
  if (values.length === 10000) {
    console.log(`get(10000): scan=${baseline.calls}, binary=${candidate.calls}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
