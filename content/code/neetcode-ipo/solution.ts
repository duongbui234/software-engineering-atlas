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

function brute(k: number, w: number, profits: number[], capital: number[]): number {
  const used = profits.map(() => false);
  function visit(remaining: number, funds: number): number {
    let best = funds;
    if (remaining === 0) return best;
    for (let i = 0; i < profits.length; i++) {
      if (used[i] || capital[i] > funds) continue;
      used[i] = true;
      best = Math.max(best, visit(remaining - 1, funds + profits[i]));
      used[i] = false;
    }
    return best;
  }
  return visit(Math.min(k, profits.length), w);
}

function byScan(k: number, w: number, profits: number[], capital: number[]): number {
  const used = profits.map(() => false);
  for (let round = 0; round < k; round++) {
    let best = -1;
    for (let i = 0; i < profits.length; i++) {
      if (!used[i] && capital[i] <= w && (best < 0 || profits[i] > profits[best])) best = i;
    }
    if (best < 0 || profits[best] === 0) break;
    used[best] = true;
    w += profits[best];
  }
  return w;
}

function byHeap(k: number, w: number, profits: number[], capital: number[]): number {
  const projects = capital.map((required, i) => ({required, profit: profits[i]}));
  projects.sort((a, b) => a.required - b.required);
  const ready = new MaxHeap();
  let next = 0;
  for (let round = 0; round < k; round++) {
    while (next < projects.length && projects[next].required <= w) {
      ready.push([projects[next].profit, next]);
      next++;
    }
    if (!ready.size) break;
    const [profit] = ready.pop();
    if (profit === 0) break;
    w += profit;
  }
  return w;
}

const cases: [number, number, number[], number[], number][] = [
  [2, 1, [2, 8, 4], [1, 3, 2], 11], [1, 3, [7, 4], [3, 0], 10],
  [4, 0, [2, 8], [1, 2], 0], [5, 0, [0, 8], [0, 1], 0],
  [5, 4, [1, 2], [4, 4], 7], [2, 0, [2, 2, 9], [0, 0, 2], 11],
  [1, 1000000000, [10000], [1000000000], 1000010000],
  [3, 2, [1, 1, 6, 10], [2, 3, 4, 9], 10],
];
for (const [k, w, profits, capital, expected] of cases) {
  assert.equal(brute(k, w, profits, capital), expected);
  assert.equal(byScan(k, w, profits, capital), expected);
  assert.equal(byHeap(k, w, profits, capital), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
