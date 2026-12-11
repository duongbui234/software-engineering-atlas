// LeetCode 877. Stone Game: ba cách tính hiệu điểm, cộng lập luận chẵn lẻ.
// Chạy: node solution.ts

// BEGIN SOLUTION
// Cách 1, minimax thuần: thử cả hai đầu ở mọi lượt, không nhớ gì. O(2^n).
// Hàm trả về hiệu điểm của người đang đi trên đoạn piles[l..r].
function diffNaive(piles: number[], l = 0, r = piles.length - 1): number {
  if (l > r) return 0;
  const takeLeft = piles[l] - diffNaive(piles, l + 1, r);
  const takeRight = piles[r] - diffNaive(piles, l, r - 1);
  return Math.max(takeLeft, takeRight);
}

// Cách 2, DP khoảng: dp[l][r] là hiệu điểm của người đi trước trên đoạn [l, r].
// Đoạn ngắn tính trước, đoạn dài dùng lại. O(n²) thời gian, O(n²) bộ nhớ.
function diffTable(piles: number[]): number {
  const n = piles.length;
  const dp: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) dp[i][i] = piles[i];
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1;
      dp[l][r] = Math.max(piles[l] - dp[l + 1][r], piles[r] - dp[l][r - 1]);
    }
  }
  return dp[0][n - 1];
}

// Cách 3, cùng công thức nhưng một hàng: khi xét độ dài len,
// dp[l] đang giữ đáp án cho đoạn [l, l + len - 2] và dp[l + 1] cho [l + 1, l + len - 1].
// O(n²) thời gian, O(n) bộ nhớ.
function diffRow(piles: number[]): number {
  const n = piles.length;
  const dp = piles.slice();
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1;
      dp[l] = Math.max(piles[l] - dp[l + 1], piles[r] - dp[l]);
    }
  }
  return dp[0];
}

// Cách 4, chẵn lẻ: số đống chẵn và tổng lẻ thì người đi trước luôn thắng. O(1).
function stoneGame(piles: number[]): boolean {
  return true;
}
// END SOLUTION

let ok = 0;
let total = 0;
function check(cond: boolean): void {
  total++;
  if (cond) ok++;
}

// Ca viết tay: hiệu điểm mong đợi tính bằng tay.
const hand: [number[], number][] = [
  [[1, 2], 1],
  [[3, 7, 2, 4], 6],
  [[2, 9, 4, 3], 6],
  [[3, 3], 0], // tổng chẵn, ngoài đề: hai bên hòa, nên đề phải ép tổng lẻ
  [[1, 5, 1], -3], // số đống lẻ, ngoài đề: người đi trước thua, lập luận chẵn lẻ không áp dụng
];
for (const [piles, want] of hand) {
  check(diffNaive(piles) === want && diffTable(piles) === want && diffRow(piles) === want);
}

// Ca ngẫu nhiên nhỏ: so ba cách với nhau, và kiểm hiệu điểm > 0 khi đúng điều kiện đề.
let seed = 877;
function rand(k: number): number {
  seed = (seed * 48271) % 2147483647; // Park–Miller: tích < 2^47, không mất độ chính xác
  return seed % k;
}
function randomPiles(n: number, maxV: number): number[] {
  const p = Array.from({ length: n }, () => 1 + rand(maxV));
  if (p.reduce((a, b) => a + b, 0) % 2 === 0) p[rand(n)] += 1; // ép tổng lẻ
  return p;
}
for (let round = 0; round < 10; round++) {
  let good = true;
  for (let t = 0; t < 100; t++) {
    const n = 2 * (1 + rand(7)); // 2..14 đống
    const p = randomPiles(n, 20);
    const d = diffNaive(p);
    if (d !== diffTable(p) || d !== diffRow(p) || (d > 0) !== stoneGame(p)) good = false;
  }
  check(good);
}
// Ca ngẫu nhiên lớn, tới 500 đống: chỉ so hai bản DP.
for (let round = 0; round < 4; round++) {
  let good = true;
  for (let t = 0; t < 20; t++) {
    const n = 2 * (1 + rand(250));
    const p = randomPiles(n, 500);
    const d = diffTable(p);
    if (d !== diffRow(p) || d <= 0) good = false;
  }
  check(good);
}

// Đo: minimax thuần với DP khi số đống tăng.
let calls = 0;
function diffCounted(piles: number[], l: number, r: number): number {
  calls++;
  if (l > r) return 0;
  return Math.max(piles[l] - diffCounted(piles, l + 1, r), piles[r] - diffCounted(piles, l, r - 1));
}
for (const n of [16, 20, 24]) {
  const p = randomPiles(n, 500);
  calls = 0;
  let t0 = performance.now();
  const a = diffCounted(p, 0, n - 1);
  const tNaive = performance.now() - t0;
  t0 = performance.now();
  const b = diffRow(p);
  const tRow = performance.now() - t0;
  check(a === b);
  console.log(`n=${n}: minimax thuần ${calls} lần gọi, ${tNaive.toFixed(1)} ms; DP một hàng ${tRow.toFixed(3)} ms`);
}

console.log(`${ok}/${total} ca đúng`);
