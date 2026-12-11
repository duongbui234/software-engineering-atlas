// Ga DP-08: DP trò chơi. Hai người chơi tối ưu, mình lưu HIỆU ĐIỂM (người đang đi trừ đối thủ)
// thay vì điểm của từng người, nên mỗi trạng thái chỉ cần một con số.

// 1406. Stone Game III (bài neo): mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy còn lại.
// diff[i] = hiệu điểm tốt nhất mà người đang đi đạt được trên phần dãy từ i tới hết.
function stoneGameIII(values: number[]): string {
  const n = values.length;
  const diff = new Array<number>(n + 1).fill(0); // diff[n] = 0: hết đá, hòa
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 1; k <= 3 && i + k <= n; k++) {
      taken += values[i + k - 1];
      // mình lấy `taken`, rồi đổi vai: đối thủ đạt hiệu diff[i + k] trên phần còn lại
      best = Math.max(best, taken - diff[i + k]);
    }
    diff[i] = best;
  }
  if (diff[0] > 0) return "Alice";
  if (diff[0] < 0) return "Bob";
  return "Tie";
}

// 877. Stone Game: lấy một đống ở đầu hoặc ở cuối. Số đống chẵn, tổng lẻ.
// Bảng khoảng: d[l][r] = hiệu điểm tốt nhất của người đang đi trên đoạn l..r.
function stoneGameDiff(piles: number[]): number {
  const n = piles.length;
  const d: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) d[i][i] = piles[i];
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1;
      d[l][r] = Math.max(piles[l] - d[l + 1][r], piles[r] - d[l][r - 1]);
    }
  }
  return d[0][n - 1];
}

// Chiến lược chẵn lẻ: người đi trước luôn lấy được mọi đống chỉ số chẵn, hoặc mọi đống chỉ số lẻ.
// Tổng lẻ nên hai nhóm không bằng nhau, người đi trước chọn nhóm lớn hơn và luôn thắng.
function stoneGame(_piles: number[]): boolean {
  return true;
}

// 1140. Stone Game II: trạng thái (i, M), được lấy X đống đầu với 1 ≤ X ≤ 2M, rồi M = max(M, X).
// best(i, M) = số đá nhiều nhất người đang đi lấy được từ phần còn lại = suffix[i] − phần đối thủ lấy.
function stoneGameII(piles: number[]): number {
  const n = piles.length;
  const suffix = new Array<number>(n + 1).fill(0);
  for (let i = n - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + piles[i];
  const memo = new Map<number, number>();
  const best = (i: number, m: number): number => {
    if (i + 2 * m >= n) return suffix[i]; // lấy được hết phần còn lại
    const key = i * (n + 1) + m;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    let res = 0;
    for (let x = 1; x <= 2 * m; x++) {
      res = Math.max(res, suffix[i] - best(i + x, Math.max(m, x)));
    }
    memo.set(key, res);
    return res;
  };
  return best(0, 1);
}

// ---------- Đáp án mẫu: minimax đầy đủ, không nhớ gì, tính điểm của từng người ----------

// Trả [điểm người đang đi, điểm đối thủ] khi cả hai chơi để tối đa điểm của chính mình.
function bruteIII(values: number[], i: number): [number, number] {
  if (i === values.length) return [0, 0];
  let bestMe = -Infinity;
  let bestOther = 0;
  let taken = 0;
  for (let k = 1; k <= 3 && i + k <= values.length; k++) {
    taken += values[i + k - 1];
    const [oppMe, oppOther] = bruteIII(values, i + k);
    const me = taken + oppOther;
    const total = taken + oppMe + oppOther;
    // tổng điểm cố định, nên tối đa điểm mình cũng là tối đa hiệu điểm
    if (me - (total - me) > bestMe - bestOther || bestMe === -Infinity) {
      bestMe = me;
      bestOther = total - me;
    }
  }
  return [bestMe, bestOther];
}

function bruteI(piles: number[], l: number, r: number): number {
  if (l > r) return 0;
  return Math.max(piles[l] - bruteI(piles, l + 1, r), piles[r] - bruteI(piles, l, r - 1));
}

function bruteII(piles: number[], i: number, m: number): [number, number] {
  if (i === piles.length) return [0, 0];
  let bestMe = -1;
  let bestOther = 0;
  let taken = 0;
  for (let x = 1; x <= 2 * m && i + x <= piles.length; x++) {
    taken += piles[i + x - 1];
    const [oppMe, oppOther] = bruteII(piles, i + x, Math.max(m, x));
    if (taken + oppOther > bestMe) {
      bestMe = taken + oppOther;
      bestOther = oppMe;
    }
  }
  return [bestMe, bestOther];
}

// ---------- Đếm số lời gọi: đệ quy trơn so với có nhớ ----------

let calls = 0;
function plainIII(values: number[], i: number): number {
  calls++;
  if (i === values.length) return 0;
  let best = -Infinity;
  let taken = 0;
  for (let k = 1; k <= 3 && i + k <= values.length; k++) {
    taken += values[i + k - 1];
    best = Math.max(best, taken - plainIII(values, i + k));
  }
  return best;
}
function memoIII(values: number[], i: number, memo: Map<number, number>): number {
  calls++;
  if (i === values.length) return 0;
  const hit = memo.get(i);
  if (hit !== undefined) return hit;
  let best = -Infinity;
  let taken = 0;
  for (let k = 1; k <= 3 && i + k <= values.length; k++) {
    taken += values[i + k - 1];
    best = Math.max(best, taken - memoIII(values, i + k, memo));
  }
  memo.set(i, best);
  return best;
}

// ---------- Bộ sinh số giả ngẫu nhiên cố định (giống nhau ở mọi ngôn ngữ) ----------

let seed = 12345;
function rnd(mod: number): number {
  seed = (seed * 48271) % 2147483647; // Park–Miller: tích luôn dưới 2^53
  return seed % mod;
}

let ok = 0;
let total = 0;
function check(cond: boolean, label: string): void {
  total++;
  if (cond) ok++;
  else console.log("SAI:", label);
}

// Ca viết tay
check(stoneGameIII([4, -2, 7, 1]) === "Alice", "III [4,-2,7,1]");
check(stoneGameIII([1, 2, 3, 7]) === "Bob", "III [1,2,3,7]");
check(stoneGameIII([-1, -2, -3]) === "Tie", "III [-1,-2,-3]");
check(stoneGameIII([-3]) === "Bob", "III [-3]");
check(stoneGameIII([6, 1, 1, 1, -9, 8]) === "Alice", "III [6,1,1,1,-9,8]");
check(stoneGame([3, 9, 1, 2]) && stoneGameDiff([3, 9, 1, 2]) > 0, "I [3,9,1,2]");
check(stoneGameDiff([8, 1, 1, 7]) === 1, "I diff [8,1,1,7]");
check(stoneGameII([5, 3, 4, 8, 2]) === 15, "II [5,3,4,8,2]");
check(stoneGameII([7]) === 7, "II [7]");
check(stoneGameII([1, 1, 100]) === 2, "II [1,1,100]");

// Ca ngẫu nhiên: so với minimax đầy đủ
for (let round = 0; round < 4; round++) {
  let good = true;
  for (let t = 0; t < 200; t++) {
    const n = 1 + rnd(12);
    const v: number[] = [];
    for (let i = 0; i < n; i++) v.push(rnd(21) - 10);
    const [a, b] = bruteIII(v, 0);
    const want = a > b ? "Alice" : a < b ? "Bob" : "Tie";
    if (stoneGameIII(v) !== want) good = false;
  }
  check(good, "III ngẫu nhiên lượt " + round);
}
for (let round = 0; round < 4; round++) {
  let good = true;
  for (let t = 0; t < 200; t++) {
    const n = 2 * (1 + rnd(6));
    const p: number[] = [];
    for (let i = 0; i < n; i++) p.push(1 + rnd(20));
    if (stoneGameDiff(p) !== bruteI(p, 0, n - 1)) good = false;
    const sum = p.reduce((s, x) => s + x, 0);
    if (sum % 2 === 1 && stoneGameDiff(p) <= 0) good = false; // tổng lẻ thì người đi trước thắng
  }
  check(good, "I ngẫu nhiên lượt " + round);
}
for (let round = 0; round < 4; round++) {
  let good = true;
  for (let t = 0; t < 200; t++) {
    const n = 1 + rnd(12);
    const p: number[] = [];
    for (let i = 0; i < n; i++) p.push(1 + rnd(30));
    if (stoneGameII(p) !== bruteII(p, 0, 1)[0]) good = false;
  }
  check(good, "II ngẫu nhiên lượt " + round);
}

// Đếm lời gọi trên 24 đống
const big: number[] = [];
for (let i = 0; i < 24; i++) big.push((i * 7) % 11 - 5);
calls = 0;
const plainAns = plainIII(big, 0);
const plainCalls = calls;
calls = 0;
const memoAns = memoIII(big, 0, new Map());
const memoCalls = calls;
check(plainAns === memoAns, "đệ quy trơn và có nhớ cùng kết quả");
console.log(`24 đống, Stone Game III: đệ quy trơn ${plainCalls} lời gọi, có nhớ ${memoCalls} lời gọi`);

console.log(`${ok}/${total} ca đúng`);
