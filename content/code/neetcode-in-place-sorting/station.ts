// Ga ARR-08: sắp xếp và đổi chỗ tại chỗ. Bốn bài, mỗi bài chỉ dùng O(1) bộ nhớ phụ ngoài mảng đầu vào.
import { deepStrictEqual, strictEqual } from "node:assert";

function swap(a: number[], i: number, j: number): void {
  const t = a[i];
  a[i] = a[j];
  a[j] = t;
}

// 75. Sort Colors (bài neo): [0, lo) là 0, [lo, mid) là 1, [mid, hi] chưa xét, (hi, n) là 2.
function sortColors(a: number[]): void {
  let lo = 0, mid = 0, hi = a.length - 1;
  while (mid <= hi) {
    if (a[mid] === 0) swap(a, lo++, mid++);
    else if (a[mid] === 1) mid++;
    else swap(a, mid, hi--); // không tăng mid: số vừa đổi về chưa được xét
  }
}

// 912. Sort an Array: heap sort, O(n log n) ở mọi đầu vào, O(1) bộ nhớ phụ.
function siftDown(a: number[], i: number, size: number): void {
  while (true) {
    let big = i;
    const l = 2 * i + 1, r = l + 1;
    if (l < size && a[l] > a[big]) big = l;
    if (r < size && a[r] > a[big]) big = r;
    if (big === i) return;
    swap(a, i, big);
    i = big;
  }
}

function sortArray(a: number[]): number[] {
  for (let i = (a.length >> 1) - 1; i >= 0; i--) siftDown(a, i, a.length);
  for (let end = a.length - 1; end > 0; end--) {
    swap(a, 0, end); // phần tử lớn nhất về cuối vùng chưa xếp
    siftDown(a, 0, end);
  }
  return a;
}

// 41. First Missing Positive: giá trị v trong [1, n] thuộc về ô v − 1.
function firstMissingPositive(a: number[]): number {
  const n = a.length;
  for (let i = 0; i < n; i++) {
    while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] !== a[i]) swap(a, i, a[i] - 1);
  }
  for (let i = 0; i < n; i++) if (a[i] !== i + 1) return i + 1;
  return n + 1;
}

// 189. Rotate Array: đảo cả mảng, rồi đảo k phần tử đầu và n − k phần tử sau.
function reverse(a: number[], i: number, j: number): void {
  while (i < j) swap(a, i++, j--);
}

function rotate(a: number[], k: number): void {
  const n = a.length;
  k %= n;
  reverse(a, 0, n - 1);
  reverse(a, 0, k - 1);
  reverse(a, k, n - 1);
}

// Đo: quicksort chốt ngẫu nhiên, chia hai phần (Lomuto), so với heap sort trên mảng toàn số bằng nhau.
function lomutoQuicksort(a: number[]): void {
  let lo = 0, hi = a.length - 1;
  const stack: [number, number][] = [];
  while (true) {
    if (lo < hi) {
      swap(a, lo + Math.floor(Math.random() * (hi - lo + 1)), hi);
      let p = lo;
      for (let i = lo; i < hi; i++) if (a[i] < a[hi]) swap(a, i, p++);
      swap(a, p, hi);
      stack.push([p + 1, hi]);
      hi = p - 1;
    } else if (stack.length > 0) [lo, hi] = stack.pop()!;
    else return;
  }
}

function measure(name: string, f: (a: number[]) => void, a: number[]): void {
  const t = performance.now();
  f(a);
  console.log(`${name}: ${(performance.now() - t).toFixed(1)} ms`);
}

let ok = 0;
const cases: [string, () => void][] = [
  ["75 cơ bản", () => { const a = [2, 0, 2, 1, 1, 0]; sortColors(a); deepStrictEqual(a, [0, 0, 1, 1, 2, 2]); }],
  ["75 ba màu", () => { const a = [2, 0, 1]; sortColors(a); deepStrictEqual(a, [0, 1, 2]); }],
  ["75 một phần tử", () => { const a = [0]; sortColors(a); deepStrictEqual(a, [0]); }],
  ["75 một màu", () => { const a = [1, 1, 1]; sortColors(a); deepStrictEqual(a, [1, 1, 1]); }],
  ["75 thiếu màu 1", () => { const a = [2, 2, 0, 0]; sortColors(a); deepStrictEqual(a, [0, 0, 2, 2]); }],
  ["912 cơ bản", () => deepStrictEqual(sortArray([5, 2, 3, 1]), [1, 2, 3, 5])],
  ["912 trùng", () => deepStrictEqual(sortArray([5, 1, 1, 2, 0, 0]), [0, 0, 1, 1, 2, 5])],
  ["912 số âm", () => deepStrictEqual(sortArray([-3, 7, -3, 0]), [-3, -3, 0, 7])],
  ["912 một phần tử", () => deepStrictEqual(sortArray([1]), [1])],
  ["41 thiếu 3", () => strictEqual(firstMissingPositive([1, 2, 0]), 3)],
  ["41 thiếu 2", () => strictEqual(firstMissingPositive([3, 4, -1, 1]), 2)],
  ["41 thiếu 1", () => strictEqual(firstMissingPositive([7, 8, 9, 11, 12]), 1)],
  ["41 số trùng", () => strictEqual(firstMissingPositive([1, 1]), 2)],
  ["41 đủ cả", () => strictEqual(firstMissingPositive([2, 1]), 3)],
  ["189 k = 3", () => { const a = [1, 2, 3, 4, 5, 6, 7]; rotate(a, 3); deepStrictEqual(a, [5, 6, 7, 1, 2, 3, 4]); }],
  ["189 số âm", () => { const a = [-1, -100, 3, 99]; rotate(a, 2); deepStrictEqual(a, [3, 99, -1, -100]); }],
  ["189 k > n", () => { const a = [1, 2]; rotate(a, 5); deepStrictEqual(a, [2, 1]); }],
  ["189 k = 0", () => { const a = [1]; rotate(a, 0); deepStrictEqual(a, [1]); }],
];
for (const [name, run] of cases) {
  try { run(); ok++; } catch { console.log(`sai: ${name}`); }
}

const n = 50_000;
measure(`n=${n} toàn số 7, quicksort chốt ngẫu nhiên chia hai phần`, lomutoQuicksort, new Array(n).fill(7));
measure(`n=${n} toàn số 7, heap sort`, sortArray, new Array(n).fill(7));
console.log(`${ok}/${cases.length} ca đúng`);
