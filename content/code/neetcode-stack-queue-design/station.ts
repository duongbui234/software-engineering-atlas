// Ga ARR-10: thiết kế stack và queue. Bốn cấu trúc dựng trên mảng hoặc trên cấu trúc còn lại.
import { strictEqual } from "node:assert";

// 232. Implement Queue using Stacks (bài neo): hai ngăn xếp, dời lười.
// inbox nhận phần tử mới; outbox giữ phần tử theo thứ tự ra. Chỉ dời khi outbox rỗng.
class MyQueue {
  private inbox: number[] = [];
  private outbox: number[] = [];
  moves = 0; // số lần một phần tử bị dời từ inbox sang outbox

  push(x: number): void {
    this.inbox.push(x);
  }

  pop(): number {
    this.refill();
    return this.outbox.pop()!;
  }

  peek(): number {
    this.refill();
    return this.outbox[this.outbox.length - 1];
  }

  empty(): boolean {
    return this.inbox.length === 0 && this.outbox.length === 0;
  }

  // Đổ inbox sang outbox làm đảo ngược thứ tự: phần tử vào sớm nhất lên đỉnh outbox.
  private refill(): void {
    if (this.outbox.length > 0) return; // còn hàng thì chưa dời, nếu không sẽ trộn thứ tự
    while (this.inbox.length > 0) {
      this.outbox.push(this.inbox.pop()!);
      this.moves++;
    }
  }
}

// Bản ngây thơ để so: mỗi lần push đổ hết sang ngăn phụ rồi đổ ngược về, để đỉnh luôn là đầu hàng.
class EagerQueue {
  private main: number[] = [];
  private spare: number[] = [];
  moves = 0;

  push(x: number): void {
    while (this.main.length > 0) { this.spare.push(this.main.pop()!); this.moves++; }
    this.main.push(x);
    while (this.spare.length > 0) { this.main.push(this.spare.pop()!); this.moves++; }
  }

  pop(): number {
    return this.main.pop()!;
  }
}

// Hàng đợi đơn giản cho bài 225: chỉ dùng thao tác của queue (thêm cuối, lấy đầu, xem đầu, đếm).
class SimpleQueue {
  private items: number[] = [];
  private head = 0;
  push(x: number): void { this.items.push(x); }
  pop(): number {
    const x = this.items[this.head++];
    if (this.head * 2 > this.items.length) { this.items = this.items.slice(this.head); this.head = 0; }
    return x;
  }
  peek(): number { return this.items[this.head]; }
  size(): number { return this.items.length - this.head; }
}

// 225. Implement Stack using Queues: một queue, xoay sau mỗi lần push để phần tử mới lên đầu.
class MyStack {
  private q = new SimpleQueue();

  push(x: number): void {
    this.q.push(x);
    for (let i = this.q.size() - 1; i > 0; i--) this.q.push(this.q.pop()); // O(n)
  }
  pop(): number { return this.q.pop(); }
  top(): number { return this.q.peek(); }
  empty(): boolean { return this.q.size() === 0; }
}

// 895. Maximum Frequency Stack: mỗi tần suất một ngăn xếp; bản sao ở tần suất thấp được giữ nguyên.
class FreqStack {
  private freq = new Map<number, number>();
  private groups: number[][] = []; // groups[f - 1]: các phần tử theo thứ tự đạt tần suất f

  push(val: number): void {
    const f = (this.freq.get(val) ?? 0) + 1;
    this.freq.set(val, f);
    if (f > this.groups.length) this.groups.push([]);
    this.groups[f - 1].push(val);
  }

  pop(): number {
    const top = this.groups[this.groups.length - 1]; // ngăn của tần suất lớn nhất
    const val = top.pop()!;
    this.freq.set(val, this.freq.get(val)! - 1);
    if (top.length === 0) this.groups.pop(); // tần suất lớn nhất giảm đúng 1
    return val;
  }
}

// 622. Design Circular Queue: mảng cố định k ô, nhớ đầu hàng và số phần tử.
class MyCircularQueue {
  private a: number[];
  private k: number;
  private head = 0;
  private count = 0;

  constructor(k: number) {
    this.k = k;
    this.a = new Array(k).fill(0);
  }

  enQueue(value: number): boolean {
    if (this.count === this.k) return false;
    this.a[(this.head + this.count) % this.k] = value;
    this.count++;
    return true;
  }

  deQueue(): boolean {
    if (this.count === 0) return false;
    this.head = (this.head + 1) % this.k;
    this.count--;
    return true;
  }

  Front(): number { return this.count === 0 ? -1 : this.a[this.head]; }
  Rear(): number { return this.count === 0 ? -1 : this.a[(this.head + this.count - 1) % this.k]; }
  isEmpty(): boolean { return this.count === 0; }
  isFull(): boolean { return this.count === this.k; }
}

// ---------- Kiểm tra ----------
function rng(seed: number): () => number {
  let x = seed >>> 0;
  return () => {
    x = (Math.imul(x, 1103515245) + 12345) >>> 0;
    return x >>> 1;
  };
}

function randomQueueRun(seed: number): void {
  const r = rng(seed);
  const mine = new MyQueue();
  const model: number[] = [];
  for (let step = 0; step < 20_000; step++) {
    const op = r() % 4;
    if (op <= 1 || model.length === 0) {
      const x = r() % 1000;
      mine.push(x);
      model.push(x);
    } else if (op === 2) {
      strictEqual(mine.pop(), model.shift());
    } else {
      strictEqual(mine.peek(), model[0]);
    }
    strictEqual(mine.empty(), model.length === 0);
  }
}

function randomStackRun(seed: number): void {
  const r = rng(seed);
  const mine = new MyStack();
  const model: number[] = [];
  for (let step = 0; step < 5_000; step++) {
    const op = r() % 4;
    if (op <= 1 || model.length === 0) {
      const x = r() % 1000;
      mine.push(x);
      model.push(x);
    } else if (op === 2) {
      strictEqual(mine.pop(), model.pop());
    } else {
      strictEqual(mine.top(), model[model.length - 1]);
    }
    strictEqual(mine.empty(), model.length === 0);
  }
}

// Mô hình chậm cho 895: giữ cả dãy đã push, mỗi lần pop đếm lại tần suất.
function slowFreqPop(items: number[]): number {
  const count = new Map<number, number>();
  for (const x of items) count.set(x, (count.get(x) ?? 0) + 1);
  let best = 0;
  for (const c of count.values()) best = Math.max(best, c);
  for (let i = items.length - 1; i >= 0; i--) {
    if (count.get(items[i]) === best) return items.splice(i, 1)[0]; // gần đỉnh nhất trong số hòa
  }
  throw new Error("rỗng");
}

function randomFreqRun(seed: number): void {
  const r = rng(seed);
  const mine = new FreqStack();
  const items: number[] = [];
  for (let step = 0; step < 3_000; step++) {
    if (r() % 3 !== 0 || items.length === 0) {
      const x = r() % 10;
      mine.push(x);
      items.push(x);
    } else {
      strictEqual(mine.pop(), slowFreqPop(items));
    }
  }
}

function randomCircularRun(seed: number): void {
  const r = rng(seed);
  const k = 1 + (r() % 8);
  const mine = new MyCircularQueue(k);
  const model: number[] = [];
  for (let step = 0; step < 20_000; step++) {
    const op = r() % 3;
    if (op === 0) {
      const x = r() % 1001;
      const fits = model.length < k;
      strictEqual(mine.enQueue(x), fits);
      if (fits) model.push(x);
    } else if (op === 1) {
      strictEqual(mine.deQueue(), model.length > 0);
      model.shift();
    }
    strictEqual(mine.Front(), model.length ? model[0] : -1);
    strictEqual(mine.Rear(), model.length ? model[model.length - 1] : -1);
    strictEqual(mine.isEmpty(), model.length === 0);
    strictEqual(mine.isFull(), model.length === k);
  }
}

let ok = 0;
const cases: [string, () => void][] = [
  ["232 push, peek, pop", () => {
    const q = new MyQueue();
    q.push(1);
    q.push(2);
    strictEqual(q.peek(), 1);
    strictEqual(q.pop(), 1);
    strictEqual(q.empty(), false);
  }],
  ["232 push xen giữa các lần pop", () => {
    const q = new MyQueue();
    q.push(1); q.push(2); q.push(3);
    strictEqual(q.pop(), 1); // dời 3 phần tử sang outbox
    q.push(4); // nằm ở inbox, sau 2 và 3
    strictEqual(q.pop(), 2);
    strictEqual(q.pop(), 3);
    strictEqual(q.pop(), 4);
    strictEqual(q.empty(), true);
  }],
  ["232 mỗi phần tử bị dời đúng một lần", () => {
    const q = new MyQueue();
    for (let i = 0; i < 1000; i++) { q.push(i); if (i % 3 === 0) q.pop(); }
    while (!q.empty()) q.pop();
    strictEqual(q.moves, 1000);
  }],
  ["225 push, top, pop", () => {
    const s = new MyStack();
    s.push(1);
    s.push(2);
    strictEqual(s.top(), 2);
    strictEqual(s.pop(), 2);
    strictEqual(s.empty(), false);
  }],
  ["225 rỗng rồi dùng lại", () => {
    const s = new MyStack();
    s.push(1);
    strictEqual(s.pop(), 1);
    strictEqual(s.empty(), true);
    s.push(3); s.push(4); s.push(5);
    strictEqual(s.pop(), 5);
    strictEqual(s.top(), 4);
  }],
  ["895 tần suất rồi tới gần đỉnh", () => {
    const f = new FreqStack();
    for (const x of [2, 9, 2, 9, 3, 2]) f.push(x);
    strictEqual(f.pop(), 2); // 2 xuất hiện 3 lần
    strictEqual(f.pop(), 9); // 2 và 9 cùng 2 lần, 9 gần đỉnh hơn
    strictEqual(f.pop(), 2);
    strictEqual(f.pop(), 3); // mọi số còn 1 lần, 3 vào sau cùng
  }],
  ["895 toàn số khác nhau thì như stack thường", () => {
    const f = new FreqStack();
    for (const x of [1, 2, 3]) f.push(x);
    strictEqual(f.pop(), 3);
    strictEqual(f.pop(), 2);
    strictEqual(f.pop(), 1);
  }],
  ["622 đầy, từ chối, xoay vòng", () => {
    const q = new MyCircularQueue(3);
    strictEqual(q.enQueue(1), true);
    strictEqual(q.enQueue(2), true);
    strictEqual(q.enQueue(3), true);
    strictEqual(q.enQueue(4), false);
    strictEqual(q.Rear(), 3);
    strictEqual(q.isFull(), true);
    strictEqual(q.deQueue(), true);
    strictEqual(q.enQueue(4), true); // ghi vào ô 0, quay vòng
    strictEqual(q.Rear(), 4);
    strictEqual(q.Front(), 2);
  }],
  ["622 hàng rỗng", () => {
    const q = new MyCircularQueue(2);
    strictEqual(q.Front(), -1);
    strictEqual(q.Rear(), -1);
    strictEqual(q.deQueue(), false);
    strictEqual(q.isEmpty(), true);
  }],
  ["622 k = 1", () => {
    const q = new MyCircularQueue(1);
    strictEqual(q.enQueue(7), true);
    strictEqual(q.isFull(), true);
    strictEqual(q.enQueue(8), false);
    strictEqual(q.deQueue(), true);
    strictEqual(q.isEmpty(), true);
    strictEqual(q.enQueue(8), true);
    strictEqual(q.Front(), 8);
    strictEqual(q.Rear(), 8);
  }],
];
for (let seed = 1; seed <= 3; seed++) cases.push([`232 ngẫu nhiên, hạt ${seed}`, () => randomQueueRun(seed)]);
for (let seed = 1; seed <= 3; seed++) cases.push([`225 ngẫu nhiên, hạt ${seed}`, () => randomStackRun(seed)]);
for (let seed = 1; seed <= 3; seed++) cases.push([`895 ngẫu nhiên, hạt ${seed}`, () => randomFreqRun(seed)]);
for (let seed = 1; seed <= 3; seed++) cases.push([`622 ngẫu nhiên, hạt ${seed}`, () => randomCircularRun(seed)]);

for (const [name, run] of cases) {
  try { run(); ok++; } catch { console.log(`sai: ${name}`); }
}

// Đo: 2000 lần push rồi 2000 lần pop. Đếm số lần dời phần tử giữa hai ngăn xếp.
const n = 2000;
const eager = new EagerQueue();
const lazy = new MyQueue();
for (let i = 0; i < n; i++) { eager.push(i); lazy.push(i); }
for (let i = 0; i < n; i++) { strictEqual(eager.pop(), i); strictEqual(lazy.pop(), i); }
console.log(`${n} push rồi ${n} pop, dời ngay mỗi lần push: ${eager.moves} lần dời`);
console.log(`${n} push rồi ${n} pop, dời lười khi outbox rỗng: ${lazy.moves} lần dời`);
console.log(`${ok}/${cases.length} ca đúng`);
