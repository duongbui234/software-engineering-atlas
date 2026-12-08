// LeetCode 77: Combinations. Chạy: node solution.ts
// BEGIN SOLUTION
// Cách 1: mặt nạ bit. Duyệt mọi tập con của 1..n, giữ tập có đúng k phần tử.
function combineBitmask(n: number, k: number): number[][] {
    const result: number[][] = []
    for (let mask = 0; mask < 1 << n; mask++) {
        const pick: number[] = []
        for (let j = 0; j < n; j++) {
            if (mask & (1 << j)) pick.push(j + 1)
        }
        if (pick.length === k) result.push(pick)
    }
    return result
}

// Cách 2: quay lui. Ghi khi path đủ k số; nhánh con bắt đầu từ i + 1.
function combineBasic(n: number, k: number): number[][] {
    const result: number[][] = []
    const path: number[] = []
    function walk(start: number): void {
        if (path.length === k) {
            result.push([...path]) // chép, vì path còn bị sửa tiếp
            return
        }
        for (let i = start; i <= n; i++) {
            path.push(i)     // chọn
            walk(i + 1)      // đi sâu
            path.pop()       // gỡ lựa chọn
        }
    }
    walk(1)
    return result
}

// Cách 3: quay lui có cắt nhánh. Còn thiếu need = k - path.length số,
// nên số đầu tiên chọn ở tầng này không được lớn hơn n - need + 1.
function combine(n: number, k: number): number[][] {
    const result: number[][] = []
    const path: number[] = []
    function walk(start: number): void {
        const need = k - path.length
        if (need === 0) {
            result.push([...path])
            return
        }
        for (let i = start; i <= n - need + 1; i++) {
            path.push(i)
            walk(i + 1)
            path.pop()
        }
    }
    walk(1)
    return result
}
// END SOLUTION

// ---- kiểm tra
const key = (combos: number[][]): string =>
    combos.map(c => c.join(',')).sort().join(' | ')

function binom(n: number, k: number): number {
    let r = 1
    for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
    return r
}

const cases: [number, number, number[][]][] = [
    [4, 2, [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]],
    [1, 1, [[1]]],
    [5, 5, [[1, 2, 3, 4, 5]]],
    [4, 1, [[1], [2], [3], [4]]],
    [5, 3, [[1, 2, 3], [1, 2, 4], [1, 2, 5], [1, 3, 4], [1, 3, 5], [1, 4, 5], [2, 3, 4], [2, 3, 5], [2, 4, 5], [3, 4, 5]]],
]
let ok = 0
for (const [n, k, expected] of cases) {
    const want = key(expected)
    const got = [combineBitmask(n, k), combineBasic(n, k), combine(n, k)]
    if (got.every(g => key(g) === want)) ok++
    else console.log(`sai ở n=${n}, k=${k}`)
}
// Ca 6: n = 20, k = 10. Đúng C(20, 10) = 184756 tổ hợp, mỗi tổ hợp tăng dần, không trùng.
{
    const all = combine(20, 10)
    const increasing = all.every(c => c.length === 10 && c.every((v, i) => i === 0 || c[i - 1] < v))
    const distinct = new Set(all.map(c => c.join(','))).size
    if (all.length === 184756 && distinct === 184756 && increasing && combineBasic(20, 10).length === 184756) ok++
    else console.log('sai ở n=20, k=10')
}
// Ca 7: ba cách khớp nhau với mọi 1 ≤ k ≤ n ≤ 10, và số tổ hợp bằng C(n, k).
let agree = true
for (let n = 1; n <= 10; n++) {
    for (let k = 1; k <= n; k++) {
        const a = combine(n, k)
        if (a.length !== binom(n, k) || key(combineBasic(n, k)) !== key(a) || key(combineBitmask(n, k)) !== key(a)) agree = false
    }
}
if (agree) ok++
console.log(`${ok}/${cases.length + 2} ca đúng`)

// Đo: số lần gọi walk của quay lui thường và quay lui có cắt nhánh.
function countCalls(n: number, k: number, prune: boolean): number {
    let calls = 0
    let len = 0
    function walk(start: number): void {
        calls++
        if (len === k) return
        const last = prune ? n - (k - len) + 1 : n
        for (let i = start; i <= last; i++) {
            len++
            walk(i + 1)
            len--
        }
    }
    walk(1)
    return calls
}
for (let w = 0; w < 3; w++) { combineBasic(20, 10); combine(20, 10) } // làm nóng JIT trước khi đo
for (const [n, k] of [[20, 10], [20, 16], [20, 19]]) {
    let t0 = performance.now()
    const basic = combineBasic(n, k).length
    const tBasic = performance.now() - t0
    t0 = performance.now()
    combine(n, k)
    const tPruned = performance.now() - t0
    console.log(`n=${n}, k=${k}: ${basic} tổ hợp; không cắt ${countCalls(n, k, false)} lời gọi, ${tBasic.toFixed(1)} ms; có cắt ${countCalls(n, k, true)} lời gọi, ${tPruned.toFixed(1)} ms`)
}
