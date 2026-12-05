// LeetCode 1137: N-th Tribonacci Number. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: vét cạn, gọi thẳng theo công thức. Số lời gọi tăng theo cấp số mũ.
function bruteForce(n: number): number {
    if (n === 0) return 0
    if (n <= 2) return 1
    return bruteForce(n - 1) + bruteForce(n - 2) + bruteForce(n - 3)
}

// Cách 2: memoization, mỗi n chỉ tính một lần.
function memoized(n: number, memo: Map<number, number> = new Map()): number {
    if (n === 0) return 0
    if (n <= 2) return 1
    const saved = memo.get(n)
    if (saved !== undefined) return saved
    const answer = memoized(n - 1, memo) + memoized(n - 2, memo) + memoized(n - 3, memo)
    memo.set(n, answer)
    return answer
}

// Cách 3: điền bảng từ dưới lên.
function tabulated(n: number): number {
    const t = [0, 1, 1]
    for (let i = 3; i <= n; i++) t[i] = t[i - 1] + t[i - 2] + t[i - 3]
    return t[n]
}

// Cách 4: giữ ba số gần nhất. O(n) thời gian, O(1) bộ nhớ.
function tribonacci(n: number): number {
    if (n === 0) return 0
    let a = 0, b = 1, c = 1 // T(i-3), T(i-2), T(i-1) trước lượt i
    for (let i = 3; i <= n; i++) {
        const next = a + b + c // tính trước, rồi mới dịch cửa sổ
        a = b
        b = c
        c = next
    }
    return c
}
// END SOLUTION

// ---- kiểm tra
const cases: [number, number][] = [[0, 0], [1, 1], [2, 1], [4, 4], [25, 1389537], [37, 2082876103]]
let ok = 0
for (const [n, expected] of cases) {
    const got = [memoized(n), tabulated(n), tribonacci(n)]
    if (n <= 25) got.push(bruteForce(n))
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở n=${n}: ${got}`)
}
// Ca 7: mọi cách khớp nhau trên toàn bộ miền 0..37 (vét cạn tới 25).
let agree = true
for (let n = 0; n <= 37; n++) {
    const r = tribonacci(n)
    if (memoized(n) !== r || tabulated(n) !== r || (n <= 25 && bruteForce(n) !== r)) agree = false
}
if (agree) ok++
const total = cases.length + 1
console.log(`${ok}/${total} ca đúng`)

// Đo: số lời gọi của vét cạn so với memo.
let calls = 0
function countedBrute(n: number): number {
    calls++
    if (n === 0) return 0
    if (n <= 2) return 1
    return countedBrute(n - 1) + countedBrute(n - 2) + countedBrute(n - 3)
}
for (const n of [20, 25, 30]) {
    calls = 0
    const t0 = performance.now()
    countedBrute(n)
    const ms = performance.now() - t0
    console.log(`n=${n}: vét cạn ${calls} lời gọi, ${ms.toFixed(1)} ms; vòng lặp ${Math.max(0, n - 2)} lượt`)
}
