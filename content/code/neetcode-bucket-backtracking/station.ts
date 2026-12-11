// Ga MISC-09: Quay lui chia nhóm.
// 698. Partition to K Equal Sum Subsets (bài neo) và 473. Matchsticks to Square (k = 4).
// Chạy: node station.ts

// BEGIN SOLUTION
// 698. Partition to K Equal Sum Subsets: đổ từng vật vào một trong k giỏ.
function canPartitionKSubsets(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false; // tổng không chia hết cho k: loại ngay
  const target = total / k;
  const items = [...nums].sort((a, b) => b - a); // xếp vật lớn trước
  if (items[0] > target) return false; // một vật đã lớn hơn mục tiêu mỗi giỏ

  const loads = new Array<number>(k).fill(0);
  const place = (i: number): boolean => {
    // Đặt hết vật mà không giỏ nào vượt target, tổng lại bằng k * target: mọi giỏ đều đầy.
    if (i === items.length) return true;
    const x = items[i];
    for (let b = 0; b < k; b++) {
      if (loads[b] + x > target) continue; // giỏ này sẽ tràn
      if (loads.indexOf(loads[b]) < b) continue; // một giỏ trước có cùng tải: nhánh này đã thử rồi
      loads[b] += x;
      if (place(i + 1)) return true;
      loads[b] -= x;
      if (loads[b] === 0) break; // giỏ rỗng đầu tiên thất bại thì mọi giỏ rỗng khác cũng vậy
    }
    return false;
  };
  return place(0);
}

// 473. Matchsticks to Square: bốn cạnh bằng nhau là bốn giỏ, mục tiêu = chu vi / 4.
function makesquare(matchsticks: number[]): boolean {
  return canPartitionKSubsets(matchsticks, 4);
}
// END SOLUTION

// Cùng phép tìm, bật tắt từng cách cắt nhánh để đếm số nút (số lần gọi place).
type Opts = { sort: boolean; empty: boolean; same: boolean };
function countNodes(nums: number[], k: number, o: Opts): [boolean, number] {
  const total = nums.reduce((a, b) => a + b, 0);
  const target = total / k;
  const items = o.sort ? [...nums].sort((a, b) => b - a) : [...nums];
  const loads = new Array<number>(k).fill(0);
  let nodes = 0;
  const place = (i: number): boolean => {
    nodes++;
    if (i === items.length) return true;
    for (let b = 0; b < k; b++) {
      if (loads[b] + items[i] > target) continue;
      if (o.same && loads.indexOf(loads[b]) < b) continue;
      loads[b] += items[i];
      if (place(i + 1)) return true;
      loads[b] -= items[i];
      if (o.empty && loads[b] === 0) break;
    }
    return false;
  };
  return [place(0), nodes];
}

function withRejects(nums: number[], k: number, o: Opts): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0 || Math.max(...nums) > total / k) return false;
  return countNodes(nums, k, o)[0];
}

// DP trên tập con: dp[mask] = tải của giỏ đang đổ dở sau khi đã dùng các vật trong mask, -1 nếu không tới được.
function bitmaskDP(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const n = nums.length;
  const dp = new Array<number>(1 << n).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (dp[mask] < 0) continue;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) continue;
      if (dp[mask] + nums[i] > target) continue;
      dp[mask | (1 << i)] = (dp[mask] + nums[i]) % target;
    }
  }
  return dp[(1 << n) - 1] === 0;
}

// Đáp án mẫu: thử mọi cách gán mỗi vật vào một trong k giỏ (k^n cách), chỉ dùng cho n nhỏ.
function brute(nums: number[], k: number): boolean {
  const n = nums.length;
  const loads = new Array<number>(k).fill(0);
  const go = (i: number): boolean => {
    if (i === n) return loads.every((x) => x === loads[0]);
    for (let b = 0; b < k; b++) {
      loads[b] += nums[i];
      if (go(i + 1)) return true;
      loads[b] -= nums[i];
    }
    return false;
  };
  return go(0);
}

const VARIANTS: Opts[] = [
  { sort: false, empty: false, same: false },
  { sort: true, empty: false, same: false },
  { sort: true, empty: true, same: false },
  { sort: true, empty: true, same: true },
];

function allAgree(nums: number[], k: number, want: boolean): boolean {
  if (canPartitionKSubsets(nums, k) !== want) return false;
  if (bitmaskDP(nums, k) !== want) return false;
  return VARIANTS.every((o) => withRejects(nums, k, o) === want);
}

let ok = 0;
let total = 0;
const check = (cond: boolean) => {
  total++;
  if (cond) ok++;
};

const ones = (n: number) => new Array<number>(n).fill(1);
const hand698: [number[], number, boolean][] = [
  [[6, 1, 5, 2, 4, 3], 3, true],
  [[5, 2, 5, 2, 5, 2, 5, 2], 4, true],
  [[8, 1, 1, 1, 1], 2, false], // 8 lớn hơn mục tiêu 6
  [[3, 3, 3, 4], 2, false], // tổng 13 lẻ
  [[3, 3, 3, 3, 4, 4], 4, false], // mục tiêu 5, không vật nào ghép được với 3
  [[7, 2, 9], 1, true],
  [ones(16), 16, true],
  [[9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9], 4, false],
];
for (const [nums, k, want] of hand698) check(allAgree(nums, k, want));

const hand473: [number[], boolean][] = [
  [[1, 1, 2, 2, 2], true],
  [[3, 3, 3, 3, 4], false],
  [[100000000, 100000000, 100000000, 100000000], true],
  [[5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3], true],
  [ones(15), false], // chu vi 15 không chia hết cho 4
];
for (const [sticks, want] of hand473) check(makesquare(sticks) === want && allAgree(sticks, 4, want));

// Ngẫu nhiên: minstd (seed * 48271 mod 2^31 - 1), giống nhau ở cả bảy ngôn ngữ.
let seed = 2026;
const rnd = (m: number) => {
  seed = (seed * 48271) % 2147483647;
  return seed % m;
};
for (let round = 0; round < 12; round++) {
  let good = true;
  for (let t = 0; t < 200; t++) {
    const n = 1 + rnd(7);
    const k = 1 + rnd(Math.min(4, n));
    const nums = Array.from({ length: n }, () => 1 + rnd(6));
    if (!allAgree(nums, k, brute(nums, k))) good = false;
  }
  check(good);
}

const fixed = [9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9];
const counts = VARIANTS.map((o) => countNodes(fixed, 4, o)[1]);
console.log("nums cố định 12 số, k = 4, mục tiêu 13, không chia được:");
console.log(`không sắp xếp, không cắt nhánh: ${counts[0]} nút`);
console.log(`xếp vật lớn trước: ${counts[1]} nút`);
console.log(`+ cắt nhánh giỏ rỗng: ${counts[2]} nút`);
console.log(`+ bỏ giỏ cùng tải: ${counts[3]} nút`);
check(counts.join(",") === "447777,18713,782,295");

console.log(`${ok}/${total} ca đúng`);
