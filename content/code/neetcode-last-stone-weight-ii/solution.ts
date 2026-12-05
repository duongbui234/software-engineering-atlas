// BEGIN SOLUTION
// Cách 1: thử mọi dãy dấu. Viên đầu cố định dấu +, vì đảo hết dấu không đổi |tổng|.
function bySigns(stones: number[]): number {
  let best = Infinity
  const go = (i: number, sum: number): void => {
    if (i === stones.length) {
      best = Math.min(best, Math.abs(sum))
      return
    }
    go(i + 1, sum + stones[i])
    go(i + 1, sum - stones[i])
  }
  go(1, stones[0])
  return best
}

// Cách 2: ba lô 0/1. can[s] = có nhóm con nào tổng đúng s, với s ≤ ⌊S/2⌋.
function byKnapsack(stones: number[]): number {
  const total = stones.reduce((a, b) => a + b, 0)
  const half = Math.floor(total / 2)
  const can = new Array<boolean>(half + 1).fill(false)
  can[0] = true
  for (const x of stones) {
    for (let s = half; s >= x; s--) {
      if (can[s - x]) can[s] = true // đi từ lớn xuống: mỗi viên chỉ dùng một lần
    }
  }
  let best = half
  while (!can[best]) best--
  return total - 2 * best
}

// Cách 3: bit s bật khi có tổng s. Dịch trái x rồi OR là thêm viên x vào mọi tổng cũ.
function byBitset(stones: number[]): number {
  const total = stones.reduce((a, b) => a + b, 0)
  const half = Math.floor(total / 2)
  let bits = 1n
  for (const x of stones) bits |= bits << BigInt(x)
  const low = bits & ((1n << BigInt(half + 1)) - 1n) // chỉ giữ các tổng ≤ half
  const best = low.toString(2).length - 1 // vị trí bit cao nhất
  return total - 2 * best
}
// END SOLUTION

// ---- kiểm tra
let seed = 20491
const rnd = (n: number): number => {
  seed = (seed * 48271) % 2147483647
  return seed % n
}
const randomStones = (len: number): number[] => Array.from({ length: len }, () => 1 + rnd(100))

const fixed: [number[], number][] = [
  [[1], 1],
  [[5, 5], 0],
  [[1, 2], 1],
  [[10, 4, 3], 3],
  [[7, 1, 1], 5],
  [[3, 3, 2, 2, 2], 0],
  [[99, 100, 1, 2, 3], 1],
  [Array(30).fill(100), 0],
]
let ok = 0
let n = 0
for (const [stones, want] of fixed) {
  n++
  const got = [byKnapsack(stones), byBitset(stones)]
  if (stones.length <= 20) got.push(bySigns(stones))
  if (got.every((g) => g === want)) ok++
  else console.log("sai", stones, got, "mong", want)
}
// 300 mảng ngẫu nhiên n ≤ 16: cả ba cách phải trùng nhau
n++
let agree = true
for (let t = 0; t < 300; t++) {
  const s = randomStones(1 + rnd(16))
  const a = bySigns(s)
  if (byKnapsack(s) !== a || byBitset(s) !== a) agree = false
}
if (agree) ok++
// 200 mảng ngẫu nhiên đủ 30 viên: ba lô và bit phải trùng nhau
n++
agree = true
for (let t = 0; t < 200; t++) {
  const s = randomStones(30)
  if (byKnapsack(s) !== byBitset(s)) agree = false
}
if (agree) ok++
console.log(`${ok}/${n} ca đúng`)

// đo: node solution.ts --do
if (process.argv.includes("--do")) {
  const time = (f: () => number): [number, number] => {
    const runs: number[] = []
    let r = 0
    for (let k = 0; k < 5; k++) {
      const t0 = performance.now()
      r = f()
      runs.push(performance.now() - t0)
    }
    runs.sort((a, b) => a - b)
    return [runs[2], r]
  }
  for (const len of [16, 20, 24, 30]) {
    const s = randomStones(len)
    const k = time(() => byKnapsack(s))
    const b = time(() => byBitset(s))
    const line = [`n=${len}`, `ba lô ${k[0].toFixed(3)} ms`, `bit ${b[0].toFixed(3)} ms`]
    if (len <= 24) {
      const g = time(() => bySigns(s))
      line.splice(1, 0, `thử dấu ${g[0].toFixed(1)} ms`)
    }
    console.log(line.join(", "), `(đáp án ${k[1]})`)
  }
  // tham lam như bài 1046: luôn đập hai viên nặng nhất
  const greedy = (stones: number[]): number => {
    const a = [...stones]
    while (a.length > 1) {
      a.sort((x, y) => y - x)
      const d = a[0] - a[1]
      a.splice(0, 2)
      if (d > 0) a.push(d)
    }
    return a[0] ?? 0
  }
  console.log(`tham lam [3,3,2,2,2] = ${greedy([3, 3, 2, 2, 2])}, đúng = ${byKnapsack([3, 3, 2, 2, 2])}`)
}
