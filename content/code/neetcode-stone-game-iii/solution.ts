// LeetCode 1406: Stone Game III. Chạy: node solution.ts
// BEGIN SOLUTION
// Hiệu điểm khi còn các viên từ i trở đi: điểm người sắp đi trừ điểm đối thủ, cả hai chơi tối ưu.

// Cách 1, minimax đầy đủ, không nhớ gì: thử lấy 1, 2 hoặc 3 viên rồi đổi vai. O(3^n).
function diffBrute(v: number[], i = 0): number {
  if (i >= v.length) return 0;
  let best = -Infinity; // phải là âm vô cùng: có thể mọi lựa chọn đều âm
  let taken = 0;
  for (let k = 0; k < 3 && i + k < v.length; k++) {
    taken += v[i + k];
    best = Math.max(best, taken - diffBrute(v, i + k + 1));
  }
  return best;
}

// Cách 2, đệ quy có nhớ: mỗi i chỉ tính một lần. O(n) thời gian, O(n) bộ nhớ và độ sâu đệ quy n.
function diffMemo(v: number[]): number {
  const memo: (number | undefined)[] = new Array(v.length);
  const go = (i: number): number => {
    if (i >= v.length) return 0;
    const cached = memo[i];
    if (cached !== undefined) return cached;
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < v.length; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - go(i + k + 1));
    }
    memo[i] = best;
    return best;
  };
  return go(0);
}

// Cách 3, lập bảng từ cuối lên: dp[i] chỉ cần dp[i + 1..i + 3]. O(n) thời gian, O(n) bộ nhớ.
function diffTable(v: number[]): number {
  const n = v.length;
  const dp = new Array<number>(n + 1).fill(0); // dp[n] = 0: hết đá, hiệu điểm 0
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < n; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - dp[i + k + 1]);
    }
    dp[i] = best;
  }
  return dp[0];
}

// Cách 4, chỉ giữ 4 ô: dp[i] nằm ở ô i % 4. O(n) thời gian, O(1) bộ nhớ.
function diffRolling(v: number[]): number {
  const n = v.length;
  const dp = [0, 0, 0, 0];
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < n; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - dp[(i + k + 1) % 4]);
    }
    dp[i % 4] = best;
  }
  return dp[0];
}

function stoneGameIII(stoneValue: number[]): string {
  const d = diffRolling(stoneValue);
  return d > 0 ? "Alice" : d < 0 ? "Bob" : "Tie";
}
// END SOLUTION

// Đáp án mẫu viết theo kiểu khác hẳn: theo dõi điểm thật của Alice.
// Alice chọn để điểm mình lớn nhất, Bob chọn để điểm Alice nhỏ nhất (tổng điểm cố định).
function aliceScore(v: number[], i: number, aliceTurn: boolean): number {
  if (i >= v.length) return 0;
  let best = aliceTurn ? -Infinity : Infinity;
  let taken = 0;
  for (let k = 0; k < 3 && i + k < v.length; k++) {
    taken += v[i + k];
    const rest = aliceScore(v, i + k + 1, !aliceTurn);
    best = aliceTurn ? Math.max(best, taken + rest) : Math.min(best, rest);
  }
  return best;
}
function referenceDiff(v: number[]): number {
  const total = v.reduce((a, b) => a + b, 0);
  const a = aliceScore(v, 0, true);
  return a - (total - a);
}

// Hai bản sai để thấy bẫy.
function diffZeroInit(v: number[]): number {
  const n = v.length;
  const dp = new Array<number>(n + 1).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let best = 0; // SAI: bỏ qua trường hợp mọi lựa chọn đều âm
    let taken = 0;
    for (let k = 0; k < 3 && i + k < n; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - dp[i + k + 1]);
    }
    dp[i] = best;
  }
  return dp[0];
}
function diffGreedy(v: number[]): number {
  // SAI: mỗi lượt lấy phần đầu (1 tới 3 viên) có tổng lớn nhất, không nhìn trước.
  let i = 0, turn = 1, diff = 0;
  while (i < v.length) {
    let bestK = 0, bestSum = -Infinity, s = 0;
    for (let k = 0; k < 3 && i + k < v.length; k++) {
      s += v[i + k];
      if (s > bestSum) { bestSum = s; bestK = k + 1; }
    }
    diff += turn * bestSum;
    turn = -turn;
    i += bestK;
  }
  return diff;
}
const label = (d: number) => (d > 0 ? "Alice" : d < 0 ? "Bob" : "Tie");

let seed = 1406;
function rand(): number {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
function randomStones(n: number, lo: number, hi: number): number[] {
  return Array.from({ length: n }, () => lo + Math.floor(rand() * (hi - lo + 1)));
}

type Case = { name: string; run: () => boolean };
const cases: Case[] = [];
const hand: [number[], string][] = [
  [[5], "Alice"],
  [[-2], "Bob"],
  [[0], "Tie"],
  [[1, 1, 1, 9], "Bob"],
  [[2, -10, 5], "Alice"],
  [[-1, -2, -3], "Tie"],
];
for (const [v, want] of hand) {
  cases.push({
    name: JSON.stringify(v),
    run: () => {
      const ds = [diffBrute(v), diffMemo(v), diffTable(v), diffRolling(v), referenceDiff(v)];
      return ds.every((d) => d === ds[0]) && stoneGameIII(v) === want;
    },
  });
}
for (let r = 0; r < 12; r++) {
  cases.push({
    name: `ngẫu nhiên ${r}`,
    run: () => {
      for (let t = 0; t < 300; t++) {
        const v = randomStones(1 + Math.floor(rand() * 12), -5, 5);
        const want = referenceDiff(v);
        if (diffBrute(v) !== want || diffMemo(v) !== want || diffTable(v) !== want || diffRolling(v) !== want) return false;
        if (stoneGameIII(v) !== label(want)) return false;
      }
      return true;
    },
  });
}
cases.push({
  name: "n = 50000",
  run: () => {
    const v = randomStones(50000, -1000, 1000);
    return diffTable(v) === diffRolling(v);
  },
});

// Hai bẫy, in ra để thấy.
console.log(`khởi tạo best = 0 với [-2]: ${label(diffZeroInit([-2]))} (đúng là ${label(diffTable([-2]))})`);
const greedyCase = [-3, 4, -2, -3];
console.log(`tham lam với [${greedyCase.join(", ")}]: ${label(diffGreedy(greedyCase))} (đúng là ${label(diffTable(greedyCase))})`);

// Phép đo: số lời gọi của minimax không nhớ tăng khoảng 1,84 lần mỗi viên thêm vào (như dãy tribonacci).
function time(f: () => unknown): number {
  const t0 = performance.now();
  f();
  return performance.now() - t0;
}
for (const n of [20, 24, 28]) {
  const v = randomStones(n, -1000, 1000);
  console.log(`n=${n}: không nhớ ${time(() => diffBrute(v)).toFixed(1)} ms; lập bảng ${time(() => diffTable(v)).toFixed(3)} ms`);
}
const big = randomStones(50000, -1000, 1000);
diffTable(big); diffRolling(big); // chạy nháp
console.log(`n=50000: lập bảng ${time(() => diffTable(big)).toFixed(2)} ms; 4 ô ${time(() => diffRolling(big)).toFixed(2)} ms`);
try {
  diffMemo(big);
  console.log("n=50000: đệ quy có nhớ chạy xong");
} catch (e) {
  console.log(`n=50000: đệ quy có nhớ lỗi ${(e as Error).name}`);
}

let ok = 0;
for (const c of cases) {
  if (c.run()) ok++;
  else console.log(`SAI: ${c.name}`);
}
console.log(`${ok}/${cases.length} ca đúng`);
