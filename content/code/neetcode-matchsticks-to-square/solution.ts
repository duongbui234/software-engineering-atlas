// LeetCode 473: Matchsticks to Square. Chạy: node solution.ts
// BEGIN SOLUTION
let nodes = 0; // đếm nút (một lần gọi đệ quy, hay một mặt nạ DP đi tới được), chỉ để so các cách

// Ba phép loại sớm chung: ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh.
function sideLength(sticks: number[]): number {
  if (sticks.length < 4) return -1;
  const perimeter = sticks.reduce((a, b) => a + b, 0);
  if (perimeter % 4 !== 0) return -1;
  const side = perimeter / 4;
  return Math.max(...sticks) > side ? -1 : side;
}

// Cách 1, đổ que vào 4 cạnh, ngây thơ: mỗi que thử cả 4 cạnh còn chỗ. Tệ nhất 4^n nhánh.
function naive(sticks: number[]): boolean {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const len = [0, 0, 0, 0];
  const place = (i: number): boolean => {
    nodes++;
    if (i === sticks.length) return true; // chu vi = 4·side và không cạnh nào vượt: cả 4 cạnh đều đủ
    for (let s = 0; s < 4; s++) {
      if (len[s] + sticks[i] > side) continue;
      len[s] += sticks[i];
      if (place(i + 1)) return true;
      len[s] -= sticks[i]; // gỡ lựa chọn
    }
    return false;
  };
  return place(0);
}

// Cách 2, có cắt nhánh: que dài trước, bỏ cạnh trùng độ dài với cạnh trước, chỉ thử một cạnh rỗng.
function pruned(sticks: number[]): boolean {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const xs = [...sticks].sort((a, b) => b - a); // giảm dần; sort() không đối số so theo chuỗi
  const len = [0, 0, 0, 0];
  const place = (i: number): boolean => {
    nodes++;
    if (i === xs.length) return true;
    for (let s = 0; s < 4; s++) {
      if (len[s] + xs[i] > side) continue;
      if (s > 0 && len[s] === len[s - 1]) continue; // cùng độ dài với cạnh trước: nhánh y hệt
      len[s] += xs[i];
      if (place(i + 1)) return true;
      len[s] -= xs[i];
      if (len[s] === 0) break; // một cạnh rỗng hỏng thì mọi cạnh rỗng khác cũng hỏng
    }
    return false;
  };
  return place(0);
}

// Cách 3, ghép xong từng cạnh một trên mặt nạ "que nào đã dùng", nhớ các mặt nạ bế tắc.
function byMask(sticks: number[]): boolean {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const n = sticks.length;
  const full = (1 << n) - 1;
  const dead = new Uint8Array(1 << n);
  // cur là độ dài cạnh đang ghép, luôn bằng tổng(mask) % side, nên mask đủ làm khóa nhớ.
  const fill = (mask: number, cur: number): boolean => {
    nodes++;
    if (mask === full) return true;
    if (dead[mask]) return false;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i) || cur + sticks[i] > side) continue;
      const next = cur + sticks[i] === side ? 0 : cur + sticks[i]; // đủ cạnh thì sang cạnh mới
      if (fill(mask | (1 << i), next)) return true;
    }
    dead[mask] = 1;
    return false;
  };
  return fill(0, 0);
}

// Cách 4, DP trên tập con: dp[mask] = độ dài cạnh đang ghép dở, -1 nếu không ghép được.
function subsetDp(sticks: number[]): boolean {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const n = sticks.length;
  const dp = new Int32Array(1 << n).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (dp[mask] < 0) continue;
    nodes++; // đếm số mặt nạ đi tới được
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) continue;
      const s = dp[mask] + sticks[i];
      if (s <= side) dp[mask | (1 << i)] = s % side;
    }
  }
  return dp[(1 << n) - 1] === 0;
}
// END SOLUTION

// Đáp án mẫu: thử mọi cách gán mỗi que vào một trong 4 cạnh (4^n cách), chỉ dùng cho n nhỏ.
function reference(sticks: number[]): boolean {
  const perimeter = sticks.reduce((a, b) => a + b, 0);
  if (sticks.length < 4 || perimeter % 4 !== 0) return false;
  for (let code = 0; code < 4 ** sticks.length; code++) {
    const len = [0, 0, 0, 0];
    let c = code;
    for (const x of sticks) { len[c % 4] += x; c = Math.floor(c / 4); }
    if (len.every((l) => l === perimeter / 4)) return true;
  }
  return false;
}

const methods: [string, (sticks: number[]) => boolean][] = [
  ["ngây thơ", naive], ["cắt nhánh", pruned], ["mặt nạ + nhớ", byMask], ["DP tập con", subsetDp],
];
const rnd = (n: number): number => Math.floor(Math.random() * n);

let ok = 0;
let total = 0;
const hand: [number[], boolean][] = [
  [[3, 3, 2, 2, 2, 2, 1, 1], true], // cạnh 4: {3,1} {3,1} {2,2} {2,2}
  [[4, 4, 4], false], // ít hơn 4 que
  [[5, 5, 5, 5, 1], false], // chu vi 21 không chia hết cho 4
  [[8, 1, 1, 1, 1, 4, 4], false], // cạnh 5 mà có que dài 8
  [[2, 2, 2, 2, 2, 2], false], // cạnh 3, que 2 không ghép ra 3
  [[100000000, 100000000, 100000000, 100000000], true], // que dài nhất theo đề
];
for (const [sticks, want] of hand) {
  total++;
  const bad = methods.filter(([, f]) => f(sticks) !== want);
  if (bad.length === 0 && reference(sticks) === want) ok++;
  else console.log("sai:", JSON.stringify(sticks), bad.map(([name]) => name).join(", "));
}
// 10 lượt, mỗi lượt 300 bộ nhỏ (n ≤ 8): bốn cách phải khớp đáp án mẫu.
for (let round = 0; round < 10; round++) {
  total++;
  let good = true;
  for (let t = 0; t < 300; t++) {
    const sticks = Array.from({ length: 1 + rnd(8) }, () => 1 + rnd(6));
    const want = reference(sticks);
    if (methods.some(([, f]) => f(sticks) !== want)) { good = false; console.log("sai:", JSON.stringify(sticks)); break; }
  }
  if (good) ok++;
}
// 2 lượt bộ lớn (n = 15): ba cách nhanh phải khớp nhau; bộ cắt từ 4 cạnh bằng nhau phải ra true.
for (let round = 0; round < 2; round++) {
  total++;
  let good = true;
  for (let t = 0; t < 20; t++) {
    let sticks: number[] = [];
    const built = t % 2 === 0;
    if (built) {
      const cuts = [4, 4, 4, 3].map((parts) => { // cạnh 60 cắt thành vài que
        const pieces: number[] = [];
        let left = 60;
        for (let p = 1; p < parts; p++) { const x = 1 + rnd(left - (parts - p)); pieces.push(x); left -= x; }
        pieces.push(left);
        return pieces;
      });
      sticks = cuts.flat().sort(() => Math.random() - 0.5);
    } else {
      sticks = Array.from({ length: 15 }, () => 1 + rnd(100));
    }
    const a = pruned(sticks), b = byMask(sticks), c = subsetDp(sticks);
    if (a !== b || b !== c || (built && !a)) { good = false; console.log("sai:", JSON.stringify(sticks)); break; }
  }
  if (good) ok++;
}

// Đếm nút trên hai bộ "không ghép được" khó: chu vi chia hết cho 4, không que nào dài hơn cạnh.
function count(label: string, sticks: number[], names: string[]): void {
  const parts: string[] = [];
  for (const [name, f] of methods) {
    if (!names.includes(name)) continue;
    nodes = 0;
    const t0 = performance.now();
    const r = f(sticks);
    parts.push(`${name} ${r}, ${nodes} nút, ${(performance.now() - t0).toFixed(1)} ms`);
  }
  console.log(`${label}: ${parts.join("; ")}`);
}
const twelve = [13, 13, 20, 16, 15, 17, 24, 16, 22, 13, 13, 30];
const fifteen = [51, 54, 67, 63, 79, 84, 60, 63, 46, 49, 50, 34, 85, 50, 41];
for (const [, f] of methods) f(twelve); // chạy nháp để JIT biên dịch
count("12 que", twelve, ["ngây thơ", "cắt nhánh", "mặt nạ + nhớ", "DP tập con"]);
count("15 que", fifteen, ["cắt nhánh", "mặt nạ + nhớ", "DP tập con"]);

console.log(`${ok}/${total} ca đúng`);
