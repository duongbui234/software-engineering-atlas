// LeetCode 698: Partition to K Equal Sum Subsets. Chạy: node solution.ts
// BEGIN SOLUTION
let nodes = 0; // đếm nút (một lần gọi đệ quy, hay một mặt nạ DP đi tới được), chỉ để so các cách

// Cách 1, đổ vào giỏ ngây thơ: lần lượt từng số, thử bỏ vào mọi giỏ còn chỗ. Tệ nhất k^n nhánh.
function naive(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const load: number[] = new Array(k).fill(0);
  const place = (i: number): boolean => {
    nodes++;
    // Hết số mà không giỏ nào vượt target: tổng là k·target nên mọi giỏ đều đúng bằng target.
    if (i === nums.length) return true;
    for (let b = 0; b < k; b++) {
      if (load[b] + nums[i] > target) continue;
      load[b] += nums[i];
      if (place(i + 1)) return true;
      load[b] -= nums[i]; // gỡ lựa chọn
    }
    return false;
  };
  return place(0);
}

// Cách 2, đổ vào giỏ có cắt nhánh: số lớn trước, bỏ giỏ trùng tải, chỉ thử một giỏ rỗng.
function pruned(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const sorted = [...nums].sort((a, b) => b - a); // giảm dần; sort() không đối số so theo chuỗi
  if (sorted[0] > target) return false;
  const load: number[] = new Array(k).fill(0);
  const place = (i: number): boolean => {
    nodes++;
    if (i === sorted.length) return true;
    const x = sorted[i];
    for (let b = 0; b < k; b++) {
      if (load[b] + x > target) continue;
      if (b > 0 && load[b] === load[b - 1]) continue; // cùng tải với giỏ trước: nhánh y hệt đã thử
      load[b] += x;
      if (place(i + 1)) return true;
      load[b] -= x;
      if (load[b] === 0) break; // vừa thử một giỏ rỗng mà hỏng: mọi giỏ rỗng khác cũng hỏng
    }
    return false;
  };
  return place(0);
}

// Cách 3, lấp từng giỏ một trên mặt nạ "số nào đã dùng", nhớ các mặt nạ đã biết là bế tắc.
function byMask(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  if (Math.max(...nums) > target) return false;
  const n = nums.length;
  const full = (1 << n) - 1;
  const dead = new Uint8Array(1 << n); // dead[mask] = 1: từ mask này không chia tiếp được
  // cur là tải của giỏ đang lấp; nó luôn bằng tổng(mask) % target nên mask đủ làm khóa nhớ.
  const fill = (mask: number, cur: number): boolean => {
    nodes++;
    if (mask === full) return true;
    if (dead[mask]) return false;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i) || cur + nums[i] > target) continue;
      const next = cur + nums[i] === target ? 0 : cur + nums[i]; // giỏ đầy thì mở giỏ mới
      if (fill(mask | (1 << i), next)) return true;
    }
    dead[mask] = 1;
    return false;
  };
  return fill(0, 0);
}

// Cách 4, DP trên tập con: dp[mask] = tải giỏ đang mở sau khi xếp đúng các số trong mask, -1 nếu không xếp được.
function subsetDp(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const n = nums.length;
  const dp = new Int32Array(1 << n).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (dp[mask] < 0) continue;
    nodes++; // đếm số mặt nạ đi tới được
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) continue;
      const s = dp[mask] + nums[i];
      if (s > target) continue;
      dp[mask | (1 << i)] = s % target; // đúng target thì giỏ đóng lại, tải mở mới là 0
    }
  }
  return dp[(1 << n) - 1] === 0;
}
// END SOLUTION

// Đáp án mẫu: thử mọi cách gán mỗi số vào một trong k giỏ (k^n cách), chỉ dùng cho n nhỏ.
function reference(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const n = nums.length;
  let ways = 1;
  for (let i = 0; i < n; i++) ways *= k;
  for (let code = 0; code < ways; code++) {
    const load = new Array(k).fill(0);
    let c = code;
    for (let i = 0; i < n; i++) { load[c % k] += nums[i]; c = Math.floor(c / k); }
    if (load.every((x) => x === total / k)) return true;
  }
  return false;
}

const methods: [string, (nums: number[], k: number) => boolean][] = [
  ["ngây thơ", naive], ["cắt nhánh", pruned], ["mặt nạ + nhớ", byMask], ["DP tập con", subsetDp],
];
const rnd = (n: number): number => Math.floor(Math.random() * n);

let ok = 0;
let total = 0;
const hand: [number[], number, boolean][] = [
  [[5, 3, 2, 4, 1, 5], 4, true], // {5} {5} {3,2} {4,1}
  [[6, 6, 6, 2], 2, false], // không tập con nào có tổng 10
  [[2, 2, 3], 2, false], // tổng 7 không chia hết cho 2
  [[10, 1, 1], 2, false], // 10 lớn hơn target 6
  [[9], 1, true],
  [[1, 1, 1, 1], 4, true],
];
for (const [nums, k, want] of hand) {
  total++;
  const bad = methods.filter(([, f]) => f(nums, k) !== want);
  if (bad.length === 0 && reference(nums, k) === want) ok++;
  else console.log("sai:", JSON.stringify(nums), k, bad.map(([name]) => name).join(", "));
}
// 10 lượt, mỗi lượt 300 bộ nhỏ (n ≤ 8, k ≤ 4): bốn cách phải khớp đáp án mẫu.
for (let round = 0; round < 10; round++) {
  total++;
  let good = true;
  for (let t = 0; t < 300; t++) {
    const n = 1 + rnd(8);
    const k = 1 + rnd(Math.min(n, 4));
    const nums = Array.from({ length: n }, () => 1 + rnd(6));
    const want = reference(nums, k);
    if (methods.some(([, f]) => f(nums, k) !== want)) { good = false; console.log("sai:", JSON.stringify(nums), k); break; }
  }
  if (good) ok++;
}
// 2 lượt bộ lớn (n = 16): ba cách nhanh phải khớp nhau, và bộ dựng sẵn từ k giỏ bằng nhau phải ra true.
for (let round = 0; round < 2; round++) {
  total++;
  let good = true;
  for (let t = 0; t < 20; t++) {
    const k = 2 + rnd(4);
    const nums: number[] = [];
    const yes = t % 2 === 0;
    if (yes) { // chia mỗi giỏ (tổng 40) thành vài số
      for (let b = 0; b < k && nums.length < 16; b++) {
        let left = 40;
        while (left > 0 && nums.length < 16) { const x = Math.min(left, 1 + rnd(15)); nums.push(x); left -= x; }
        if (left > 0) { nums.length = 0; break; }
      }
    }
    if (!yes || nums.length === 0) while (nums.length < 16) nums.push(1 + rnd(30));
    const a = pruned(nums, k), b = byMask(nums, k), c = subsetDp(nums, k);
    const sum = nums.reduce((x, y) => x + y, 0);
    const builtYes = yes && sum === 40 * k;
    if (a !== b || b !== c || (builtYes && !a)) { good = false; console.log("sai:", JSON.stringify(nums), k); break; }
  }
  if (good) ok++;
}

// Đếm nhánh trên hai bộ "không chia được" khó: tổng chia hết cho 4, không số nào lớn hơn target.
function count(label: string, nums: number[], k: number, names: string[]): void {
  const parts: string[] = [];
  for (const [name, f] of methods) {
    if (!names.includes(name)) continue;
    nodes = 0;
    const t0 = performance.now();
    const r = f(nums, k);
    const ms = performance.now() - t0;
    parts.push(`${name} ${r ? "true" : "false"}, ${nodes} nút, ${ms.toFixed(1)} ms`);
  }
  console.log(`${label}: ${parts.join("; ")}`);
}
console.log(`[10, 9, 2].sort() cho ${JSON.stringify([10, 9, 2].sort())}; sort((a, b) => b - a) cho ${JSON.stringify([10, 9, 2].sort((a, b) => b - a))}`);
const twelve = [13, 13, 20, 16, 15, 17, 24, 16, 22, 13, 13, 30];
const sixteen = [4486, 4287, 4518, 9094, 5521, 8589, 6625, 9434, 7118, 7926, 4459, 5549, 5808, 4599, 8214, 6125];
for (const f of [naive, pruned, byMask, subsetDp]) f(twelve, 4); // chạy nháp để JIT biên dịch
count("n = 12, k = 4", twelve, 4, ["ngây thơ", "cắt nhánh", "mặt nạ + nhớ", "DP tập con"]);
count("n = 16, k = 4", sixteen, 4, ["cắt nhánh", "mặt nạ + nhớ", "DP tập con"]);

console.log(`${ok}/${total} ca đúng`);
