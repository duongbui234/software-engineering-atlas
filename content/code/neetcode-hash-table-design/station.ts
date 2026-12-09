// Ga ARR-09: thiết kế bảng băm. Bảng tự dựng trên mảng, không dùng Map hay Set có sẵn cho chính bảng.
import { strictEqual } from "node:assert";

// Băm Fibonacci: nhân với 0x9E3779B1 ≈ 2^32 / φ rồi lấy `bits` bit CAO của tích 32 bit.
// Lấy bit cao để mọi bit của khóa đều góp vào chỉ số ô, kể cả khi các khóa cách nhau 1024.
function fibSlot(key: number, bits: number): number {
  return Math.imul(key, 0x9e3779b1) >>> (32 - bits);
}

type ChainNode = { key: number; value: number; next: ChainNode | null };

// 706. Design HashMap (bài neo): mỗi ô giữ một chuỗi nút (separate chaining).
class MyHashMap {
  protected bits = 3; // 2^3 = 8 ô lúc đầu
  protected heads: (ChainNode | null)[] = new Array(8).fill(null);
  size = 0;

  protected slot(key: number): number {
    return fibSlot(key, this.bits);
  }

  put(key: number, value: number): void {
    const i = this.slot(key);
    for (let n = this.heads[i]; n !== null; n = n.next) {
      if (n.key === key) { n.value = value; return; } // khóa đã có: ghi đè
    }
    this.heads[i] = { key, value, next: this.heads[i] }; // thêm vào đầu chuỗi
    this.size++;
    if (this.size * 4 > this.heads.length * 3) this.grow(); // load factor > 0,75
  }

  get(key: number): number {
    for (let n = this.heads[this.slot(key)]; n !== null; n = n.next) {
      if (n.key === key) return n.value;
    }
    return -1;
  }

  remove(key: number): void {
    const i = this.slot(key);
    let prev: ChainNode | null = null;
    for (let n = this.heads[i]; n !== null; prev = n, n = n.next) {
      if (n.key !== key) continue;
      if (prev === null) this.heads[i] = n.next;
      else prev.next = n.next;
      this.size--;
      return;
    }
  }

  // Gấp đôi số ô rồi băm lại mọi nút: chỉ số ô phụ thuộc vào bits nên không giữ nguyên chỗ cũ được.
  protected grow(): void {
    const old = this.heads;
    this.bits++;
    this.heads = new Array(1 << this.bits).fill(null);
    for (let n of old) {
      while (n !== null) {
        const next = n.next;
        const j = this.slot(n.key);
        n.next = this.heads[j];
        this.heads[j] = n;
        n = next;
      }
    }
  }

  longestChain(): number {
    let best = 0;
    for (let n of this.heads) {
      let len = 0;
      for (; n !== null; n = n.next) len++;
      best = Math.max(best, len);
    }
    return best;
  }
}

// 705. Design HashSet: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ.
const EMPTY = -1; // ô chưa từng dùng: dừng dò
const TOMB = -2; // ô từng có khóa đã xóa: dò tiếp, nhưng được phép ghi đè

class MyHashSet {
  private bits = 3;
  private keys: number[] = new Array(8).fill(EMPTY);
  private used = 0; // khóa sống + bia mộ: số ô không còn EMPTY
  size = 0; // chỉ khóa sống

  add(key: number): void {
    const mask = this.keys.length - 1;
    let i = fibSlot(key, this.bits);
    let tomb = -1;
    while (this.keys[i] !== EMPTY) {
      if (this.keys[i] === key) return;
      if (this.keys[i] === TOMB && tomb < 0) tomb = i;
      i = (i + 1) & mask;
    }
    if (tomb >= 0) i = tomb; // dùng lại bia mộ đầu tiên, used không đổi
    else this.used++;
    this.keys[i] = key;
    this.size++;
    if (this.used * 2 > this.keys.length) this.rebuild(); // giữ ít nhất một nửa số ô EMPTY
  }

  contains(key: number): boolean {
    return this.find(key) >= 0;
  }

  remove(key: number): void {
    const i = this.find(key);
    if (i < 0) return;
    this.keys[i] = TOMB; // không ghi EMPTY: sẽ cắt đứt đường dò của các khóa phía sau
    this.size--;
  }

  private find(key: number): number {
    const mask = this.keys.length - 1;
    let i = fibSlot(key, this.bits);
    while (this.keys[i] !== EMPTY) {
      if (this.keys[i] === key) return i;
      i = (i + 1) & mask;
    }
    return -1;
  }

  // Dựng lại bảng với số ô ít nhất gấp 4 lần số khóa sống; bia mộ biến mất.
  private rebuild(): void {
    const old = this.keys;
    this.bits = 3;
    while ((1 << this.bits) < 4 * this.size) this.bits++;
    this.keys = new Array(1 << this.bits).fill(EMPTY);
    this.used = this.size;
    const mask = this.keys.length - 1;
    for (const k of old) {
      if (k < 0) continue;
      let i = fibSlot(k, this.bits);
      while (this.keys[i] !== EMPTY) i = (i + 1) & mask;
      this.keys[i] = k;
    }
  }
}

// Bản sai để đo: lấy bit THẤP của khóa làm chỉ số ô.
class MaskHashMap extends MyHashMap {
  protected slot(key: number): number {
    return key & ((1 << this.bits) - 1);
  }
}

// Sinh số giả ngẫu nhiên có hạt giống để mỗi lần chạy giống nhau.
function rng(seed: number): () => number {
  let x = seed >>> 0;
  return () => {
    x = (Math.imul(x, 1103515245) + 12345) >>> 0;
    return x >>> 1;
  };
}

// Khóa trong [0, 10^6]: nửa nhỏ để đụng nhau nhiều, nửa là bội của 1024.
function randomKey(r: () => number): number {
  return r() % 2 === 0 ? r() % 3000 : (r() % 977) * 1024;
}

function randomMapRun(seed: number): void {
  const r = rng(seed);
  const mine = new MyHashMap();
  const oracle = new Map<number, number>();
  for (let step = 0; step < 20_000; step++) {
    const key = randomKey(r);
    const op = r() % 3;
    if (op === 0) {
      const v = r() % 1_000_001;
      mine.put(key, v);
      oracle.set(key, v);
    } else if (op === 1) {
      mine.remove(key);
      oracle.delete(key);
    } else {
      strictEqual(mine.get(key), oracle.get(key) ?? -1);
    }
  }
  strictEqual(mine.size, oracle.size);
}

function randomSetRun(seed: number): void {
  const r = rng(seed);
  const mine = new MyHashSet();
  const oracle = new Set<number>();
  for (let step = 0; step < 20_000; step++) {
    const key = randomKey(r);
    const op = r() % 3;
    if (op === 0) {
      mine.add(key);
      oracle.add(key);
    } else if (op === 1) {
      mine.remove(key);
      oracle.delete(key);
    } else {
      strictEqual(mine.contains(key), oracle.has(key));
    }
  }
  strictEqual(mine.size, oracle.size);
}

let ok = 0;
const cases: [string, () => void][] = [
  ["706 ghi, đọc, ghi đè, xóa", () => {
    const m = new MyHashMap();
    m.put(5, 50);
    m.put(13, 130);
    strictEqual(m.get(5), 50);
    strictEqual(m.get(7), -1);
    m.put(13, 7);
    strictEqual(m.get(13), 7);
    m.remove(13);
    strictEqual(m.get(13), -1);
  }],
  ["706 khóa 0, khóa 10^6, giá trị 0", () => {
    const m = new MyHashMap();
    m.put(0, 0);
    m.put(1_000_000, 1_000_000);
    strictEqual(m.get(0), 0);
    strictEqual(m.get(1_000_000), 1_000_000);
  }],
  ["706 xóa khóa không có", () => {
    const m = new MyHashMap();
    m.put(1, 1);
    m.remove(2);
    strictEqual(m.get(1), 1);
    strictEqual(m.size, 1);
  }],
  ["706 nới bảng 1000 khóa", () => {
    const m = new MyHashMap();
    for (let k = 0; k < 1000; k++) m.put(k * 7, k);
    for (let k = 0; k < 1000; k++) strictEqual(m.get(k * 7), k);
    strictEqual(m.size, 1000);
  }],
  ["705 thêm, hỏi, xóa", () => {
    const s = new MyHashSet();
    s.add(4);
    s.add(9);
    strictEqual(s.contains(4), true);
    strictEqual(s.contains(3), false);
    s.add(9);
    s.remove(9);
    strictEqual(s.contains(9), false);
    strictEqual(s.size, 1);
  }],
  ["705 xóa giữa một cụm rồi thêm lại", () => {
    // Sáu khóa này cùng rơi vào ô 0 khi bảng có 32 ô, nên nằm liền nhau thành một cụm.
    const cluster = [0, 34, 68, 89, 123, 178];
    const s = new MyHashSet();
    for (const k of cluster) s.add(k);
    s.remove(68);
    for (const k of cluster) strictEqual(s.contains(k), k !== 68); // dò phải vượt qua bia mộ
    s.add(68);
    strictEqual(s.contains(68), true);
    strictEqual(s.size, 6);
  }],
  ["705 nhiều bia mộ", () => {
    const s = new MyHashSet();
    for (let round = 0; round < 50; round++) {
      for (let k = 0; k < 100; k++) s.add(round * 100 + k);
      for (let k = 0; k < 100; k++) s.remove(round * 100 + k);
    }
    strictEqual(s.contains(123), false);
    strictEqual(s.size, 0);
  }],
];
for (let seed = 1; seed <= 5; seed++) cases.push([`706 ngẫu nhiên, hạt ${seed}`, () => randomMapRun(seed)]);
for (let seed = 1; seed <= 5; seed++) cases.push([`705 ngẫu nhiên, hạt ${seed}`, () => randomSetRun(seed)]);

for (const [name, run] of cases) {
  try { run(); ok++; } catch { console.log(`sai: ${name}`); }
}

// Đo: 20 000 khóa đều là bội của 1024. Bit thấp của chúng toàn 0.
function measure(name: string, m: MyHashMap): void {
  const n = 20_000;
  const t = performance.now();
  for (let k = 0; k < n; k++) m.put(k * 1024, k);
  for (let k = 0; k < n; k++) m.get(k * 1024);
  const ms = performance.now() - t;
  console.log(`${name}: ${ms.toFixed(1)} ms, chuỗi dài nhất ${m.longestChain()}`);
}
measure("20000 khóa bội 1024, lấy bit thấp", new MaskHashMap());
measure("20000 khóa bội 1024, băm Fibonacci", new MyHashMap());
console.log(`${ok}/${cases.length} ca đúng`);
