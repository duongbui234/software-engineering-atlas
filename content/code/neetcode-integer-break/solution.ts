// LeetCode 343: Integer Break. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: vét cạn. Chọn mảnh đầu j, phần còn lại n-j giữ nguyên hoặc cắt tiếp.
function bruteForce(n: number): number {
    let best = 0
    for (let j = 1; j < n; j++) {
        best = Math.max(best, j * Math.max(n - j, bruteForce(n - j)))
    }
    return best
}

// Cách 2: DP. dp[i] = tích lớn nhất khi cắt i thành ít nhất hai mảnh.
// Phần còn lại i-j được giữ nguyên (i-j) hoặc cắt tiếp (dp[i-j]).
function integerBreakDp(n: number): number {
    const dp = new Array<number>(n + 1).fill(0)
    for (let i = 2; i <= n; i++) {
        for (let j = 1; j < i; j++) {
            dp[i] = Math.max(dp[i], j * Math.max(i - j, dp[i - j]))
        }
    }
    return dp[n]
}

// Cách 3: toán. Chỉ dùng mảnh 2 và 3, càng nhiều 3 càng tốt, không quá hai mảnh 2.
function integerBreak(n: number): number {
    if (n <= 3) return n - 1 // bắt buộc cắt ít nhất một lần
    const q = Math.floor(n / 3)
    const r = n % 3
    if (r === 0) return 3 ** q
    if (r === 1) return 3 ** (q - 1) * 4 // đổi 3 + 1 thành 2 + 2
    return 3 ** q * 2
}
// END SOLUTION

// ---- kiểm tra
const cases: [number, number][] = [[2, 1], [3, 2], [4, 4], [8, 18], [10, 36], [58, 1549681956]]
let ok = 0
for (const [n, expected] of cases) {
    const got = [integerBreakDp(n), integerBreak(n)]
    if (n <= 20) got.push(bruteForce(n))
    if (got.every(v => v === expected)) ok++
    else console.log(`sai ở n=${n}: ${got}`)
}
// Ca 7: DP và công thức khớp nhau trên cả miền 2..58, vét cạn khớp tới 20.
let agree = true
for (let n = 2; n <= 58; n++) {
    const r = integerBreakDp(n)
    if (integerBreak(n) !== r || (n <= 20 && bruteForce(n) !== r)) agree = false
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)

// Đo: vét cạn gọi 2^(n-1) lần, DP chạy khoảng n²/2 phép so.
let calls = 0
function countedBrute(n: number): number {
    calls++
    let best = 0
    for (let j = 1; j < n; j++) best = Math.max(best, j * Math.max(n - j, countedBrute(n - j)))
    return best
}
for (const n of [20, 25, 30]) {
    calls = 0
    const t0 = performance.now()
    countedBrute(n)
    const ms = performance.now() - t0
    console.log(`n=${n}: vét cạn ${calls} lời gọi, ${ms.toFixed(1)} ms; DP ${(n * (n - 1)) / 2} phép so`)
}
