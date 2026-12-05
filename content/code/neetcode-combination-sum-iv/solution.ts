import assert from 'node:assert/strict'

const LIMIT = 2_147_483_647

// Cách 1: vét cạn. Thử từng số làm số hạng đầu, rồi đếm phần còn lại.
function countBrute(nums: number[], target: number): number {
  if (target === 0) return 1
  let ways = 0
  for (const x of nums) if (x <= target) ways += countBrute(nums, target - x)
  return ways
}

// Cách 2: đệ quy có nhớ, chỉ đi qua các ô mà đích thật sự cần.
function countMemo(nums: number[], target: number, seen = new Map<number, number>()): number {
  if (target === 0) return 1
  const cached = seen.get(target)
  if (cached !== undefined) return cached
  let ways = 0
  for (const x of nums) if (x <= target) ways += countMemo(nums, target - x, seen)
  seen.set(target, ways)
  return ways
}

// Cách 3: điền bảng từ tổng 0 lên. Vòng tổng ở ngoài, vì số cuối của dãy có thể là bất kỳ số nào.
function combinationSum4(nums: number[], target: number): number {
  const ways = Array<number>(target + 1).fill(0)
  ways[0] = 1
  for (let total = 1; total <= target; total++) {
    for (const x of nums) {
      if (x <= total) ways[total] = Math.min(LIMIT, ways[total] + ways[total - x])
    }
  }
  return ways[target]
}

const tens = Array.from({ length: 99 }, (_, i) => 10 * (i + 1))
const cases: [number[], number, number][] = [
  [[1, 2, 3], 4, 7],
  [[9], 3, 0],
  [[3, 4], 12, 2],
  [[2, 5, 7], 10, 2],
  [[1], 1, 1],
  [[5, 1, 8], 20, 270],
  [[4, 2, 1], 32, 39882198],
  [[...tens, 111], 999, 1],
]
let ok = 0
for (const [nums, target, expected] of cases) {
  assert.equal(combinationSum4(nums, target), expected)
  assert.equal(countMemo(nums, target), expected)
  if (target <= 20) assert.equal(countBrute(nums, target), expected)
  ok++
}
console.log(`${ok}/${cases.length} ca đúng`)

// Ca cuối: bảng đầy đủ có ô lớn hơn 2^31 - 1, còn đệ quy có nhớ không chạm tới ô nào như vậy.
const unclamped = Array<number>(1000).fill(0)
unclamped[0] = 1
for (let total = 1; total <= 999; total++)
  for (const x of [...tens, 111]) if (x <= total) unclamped[total] += unclamped[total - x]
const seen = new Map<number, number>()
countMemo([...tens, 111], 999, seen)
console.log(`Bảng đầy đủ: ${unclamped.filter((v) => v > LIMIT).length} ô vượt 2^31 - 1, ô lớn nhất khoảng 2^${Math.log2(Math.max(...unclamped)).toFixed(0)}`)
console.log(`Đệ quy có nhớ: ${seen.size} ô, giá trị lớn nhất ${Math.max(...seen.values())}`)

function median(f: () => void, runs = 5): number {
  const times: number[] = []
  for (let r = 0; r < runs; r++) {
    const t0 = performance.now()
    f()
    times.push(performance.now() - t0)
  }
  return times.sort((a, b) => a - b)[Math.floor(runs / 2)]
}
const brute = median(() => countBrute([1, 2, 3], 27))
const table = median(() => combinationSum4([1, 2, 3], 27))
console.log(`[1, 2, 3], đích 27 (${countBrute([1, 2, 3], 27)} dãy): vét cạn ${brute.toFixed(1)} ms, bảng ${table.toFixed(3)} ms`)
