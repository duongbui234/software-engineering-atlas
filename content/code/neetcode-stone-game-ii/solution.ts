// LeetCode 1140. Stone Game II: đệ quy trên trạng thái (i, M), nhớ kết quả, và bảng tính từ cuối.
// Chạy: node solution.ts

// BEGIN SOLUTION
// suffix[i] = tổng số đá từ đống i tới hết. Người đang đi ở vị trí i, khi đối thủ
// chơi tối ưu, lấy được suffix[i] trừ đi phần tốt nhất mà đối thủ lấy từ chỗ còn lại.
function suffixSums(piles: number[]): number[] {
  const suffix = new Array(piles.length + 1).fill(0);
  for (let i = piles.length - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + piles[i];
  return suffix;
}

// Cách 1, đệ quy thuần: thử mọi X từ 1 tới 2M, không nhớ gì. Số lần gọi tăng theo hàm mũ.
function stonesNaive(piles: number[]): number {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const best = (i: number, m: number): number => {
    if (i + 2 * m >= n) return suffix[i]; // lấy hết phần còn lại được thì lấy hết
    let res = 0;
    for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - best(i + x, Math.max(m, x)));
    return res;
  };
  return best(0, 1);
}

// Cách 2, đệ quy có nhớ: trạng thái (i, M) chỉ có n · n giá trị vì i + 2M ≥ n thì lấy hết được.
// Mảng phẳng memo[i * (n + 1) + m], -1 nghĩa là chưa tính (đáp án ở đây luôn ≥ 1).
// O(n²) trạng thái, mỗi trạng thái thử tới 2M lựa chọn: O(n³) thời gian, O(n²) bộ nhớ.
function stonesMemo(piles: number[]): number {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const memo = new Array(n * (n + 1)).fill(-1);
  const best = (i: number, m: number): number => {
    if (i + 2 * m >= n) return suffix[i];
    const key = i * (n + 1) + m;
    if (memo[key] !== -1) return memo[key];
    let res = 0;
    for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - best(i + x, Math.max(m, x)));
    memo[key] = res;
    return res;
  };
  return best(0, 1);
}

// Cách 3, bảng tính từ cuối: dp[i][m] chỉ cần các dp[j][·] với j > i, nên đi i từ n - 1 về 0.
// Không đệ quy. O(n³) thời gian, O(n²) bộ nhớ.
function stonesTable(piles: number[]): number {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let m = 1; m <= n; m++) {
      if (i + 2 * m >= n) {
        dp[i][m] = suffix[i];
        continue;
      }
      let res = 0;
      for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - dp[i + x][Math.max(m, x)]);
      dp[i][m] = res;
    }
  }
  return dp[0][1];
}

// Cách 4, viết theo hiệu điểm: diff(i, M) = lợi thế của người đang đi so với đối thủ.
// Alice lấy (tổng + hiệu) / 2. Cùng độ phức tạp, chỉ khác cách đặt câu hỏi.
function stonesByDiff(piles: number[]): number {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const memo = new Map<number, number>(); // hiệu có thể âm hoặc 0, nên không dùng -1 làm "chưa tính"
  const diff = (i: number, m: number): number => {
    if (i >= n) return 0;
    const key = i * (n + 1) + m; // x ≤ n - i nên m không vượt n
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    let res = -Infinity;
    for (let x = 1; x <= 2 * m && i + x <= n; x++) {
      const taken = suffix[i] - suffix[i + x];
      res = Math.max(res, taken - diff(i + x, Math.max(m, x)));
    }
    memo.set(key, res);
    return res;
  };
  return (suffix[0] + diff(0, 1)) / 2;
}
// END SOLUTION

let ok = 0;
let total = 0;
function check(cond: boolean): void {
  total++;
  if (cond) ok++;
}
const all = (p: number[]): number[] => [stonesNaive(p), stonesMemo(p), stonesTable(p), stonesByDiff(p)];

// Ca viết tay: số đá Alice lấy được, tính bằng tay.
const hand: [number[], number][] = [
  [[1], 1],
  [[3, 1], 4], // M = 1 cho phép lấy tới 2 đống: lấy hết
  [[1, 2, 3], 3],
  [[10, 1, 1, 10], 20],
  [[4, 6, 2, 8, 5], 14],
];
for (const [p, want] of hand) check(all(p).every((v) => v === want));

let seed = 1140;
function rand(k: number): number {
  seed = (seed * 48271) % 2147483647; // Park–Miller
  return seed % k;
}
// Ca ngẫu nhiên nhỏ: bốn cách phải cùng kết quả.
for (let round = 0; round < 10; round++) {
  let good = true;
  for (let t = 0; t < 100; t++) {
    const n = 1 + rand(12);
    const p = Array.from({ length: n }, () => 1 + rand(50));
    const v = all(p);
    if (!v.every((x) => x === v[0])) good = false;
  }
  check(good);
}
// Ca ngẫu nhiên lớn, tới 100 đống và 10^4 đá mỗi đống: ba cách có nhớ.
for (let round = 0; round < 4; round++) {
  let good = true;
  for (let t = 0; t < 10; t++) {
    const n = 1 + rand(100);
    const p = Array.from({ length: n }, () => 1 + rand(10000));
    const a = stonesMemo(p);
    if (a !== stonesTable(p) || a !== stonesByDiff(p)) good = false;
  }
  check(good);
}

// Đo: đệ quy thuần với đệ quy có nhớ khi số đống tăng.
let calls = 0;
function countNaive(p: number[]): number {
  const n = p.length;
  const suffix = suffixSums(p);
  const best = (i: number, m: number): number => {
    calls++;
    if (i + 2 * m >= n) return suffix[i];
    let res = 0;
    for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - best(i + x, Math.max(m, x)));
    return res;
  };
  return best(0, 1);
}
for (const n of [20, 26, 32]) {
  const p = Array.from({ length: n }, () => 1 + rand(10000));
  calls = 0;
  let t0 = performance.now();
  const a = countNaive(p);
  const tNaive = performance.now() - t0;
  t0 = performance.now();
  const b = stonesMemo(p);
  const tMemo = performance.now() - t0;
  check(a === b);
  console.log(`n=${n}: đệ quy thuần ${calls} lần gọi, ${tNaive.toFixed(1)} ms; có nhớ ${tMemo.toFixed(2)} ms`);
}

console.log(`${ok}/${total} ca đúng`);
