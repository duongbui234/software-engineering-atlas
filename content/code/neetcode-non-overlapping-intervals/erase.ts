// Non-overlapping Intervals (LeetCode 435): vét cạn mọi tập con, DP chuỗi dài nhất, tham lam theo đầu phải
// Quy ước: khoảng đóng [đầu, cuối], hai khoảng chỉ chạm nhau ([1,2] và [2,3]) KHÔNG tính là chồng
// Chạy: node erase.ts

type Iv = [number, number]

// Chồng nhau khi mỗi khoảng bắt đầu trước khi khoảng kia kết thúc (dấu <, nên chạm nhau không tính)
const overlap = (a: Iv, b: Iv) => a[0] < b[1] && b[0] < a[1]

// Vét cạn: thử mọi tập con, giữ tập lớn nhất không có cặp nào chồng nhau
function eraseBrute(iv: Iv[]): number {
    const n = iv.length
    let best = 0
    for (let mask = 0; mask < 1 << n; mask++) {
        const pick = iv.filter((_, i) => (mask >> i) & 1)
        let fine = true
        for (let i = 0; i < pick.length && fine; i++)
            for (let j = i + 1; j < pick.length; j++) if (overlap(pick[i], pick[j])) fine = false
        if (fine) best = Math.max(best, pick.length)
    }
    return n - best
}

// DP: sắp theo đầu trái, keep[i] = chuỗi dài nhất kết thúc ở khoảng i (giống LIS), O(n²)
function eraseDP(iv: Iv[], counter = { steps: 0 }): number {
    const a = [...iv].sort((x, y) => x[0] - y[0] || x[1] - y[1])
    const n = a.length
    const keep = new Array(n).fill(1)
    let best = 0
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < i; j++) {
            counter.steps++
            if (a[j][1] <= a[i][0]) keep[i] = Math.max(keep[i], keep[j] + 1) // j xong trước khi i bắt đầu
        }
        best = Math.max(best, keep[i])
    }
    return n - best
}

// Cách chính: sắp theo đầu phải, giữ khoảng nào bắt đầu không sớm hơn đầu phải của khoảng vừa giữ
function eraseOverlapIntervals(iv: Iv[], counter = { steps: 0 }): number {
    const a = [...iv].sort((x, y) => x[1] - y[1] || x[0] - y[0])
    let kept = 0
    let lastEnd = -Infinity // đầu phải của khoảng giữ gần nhất
    for (const [s, e] of a) {
        counter.steps++
        if (s >= lastEnd) {
            kept++ // kết thúc sớm nhất trong số còn chọn được: giữ
            lastEnd = e
        }
    }
    return a.length - kept
}

// Biến thể tương đương: sắp theo đầu trái, gặp chồng thì bỏ khoảng có đầu phải lớn hơn
function eraseByStart(iv: Iv[]): number {
    const a = [...iv].sort((x, y) => x[0] - y[0] || x[1] - y[1])
    let removed = 0
    let prevEnd = a[0][1]
    for (let i = 1; i < a.length; i++) {
        const [s, e] = a[i]
        if (s < prevEnd) {
            removed++
            prevEnd = Math.min(prevEnd, e) // giữ khoảng kết thúc sớm hơn
        } else prevEnd = e
    }
    return removed
}

// Bản sai 1: sắp theo đầu trái, gặp chồng thì luôn giữ khoảng đến trước
function eraseKeepFirst(iv: Iv[]): number {
    const a = [...iv].sort((x, y) => x[0] - y[0] || x[1] - y[1])
    let removed = 0
    let prevEnd = a[0][1]
    for (let i = 1; i < a.length; i++) {
        if (a[i][0] < prevEnd) removed++
        else prevEnd = a[i][1]
    }
    return removed
}

// Bản sai 2: giữ khoảng ngắn nhất trước, miễn không chồng khoảng nào đã giữ
function eraseShortest(iv: Iv[]): number {
    const a = [...iv].sort((x, y) => x[1] - x[0] - (y[1] - y[0]) || x[0] - y[0])
    const kept: Iv[] = []
    for (const x of a) if (kept.every((k) => !overlap(k, x))) kept.push(x)
    return a.length - kept.length
}

const cases: [Iv[], number][] = [
    [[[1, 2]], 0],
    [[[1, 3], [3, 5]], 0],
    [[[5, 8], [5, 8], [5, 8], [5, 8]], 3],
    [[[1, 10], [2, 3], [4, 5]], 1],
    [[[1, 5], [4, 7], [6, 10]], 1],
    [[[0, 2], [1, 3], [2, 4], [3, 5]], 2],
    [[[-5, -1], [-3, 2], [0, 4]], 1],
    [[[1, 100], [10, 20], [30, 40], [50, 60]], 1],
    [[[7, 9], [1, 3], [2, 8], [3, 6]], 1],
]
let ok = 0
for (const [iv, want] of cases) {
    const got = [eraseBrute(iv), eraseDP(iv), eraseOverlapIntervals(iv), eraseByStart(iv)]
    if (got.every((x) => x === want)) ok++
    else console.log('sai ở', JSON.stringify(iv), JSON.stringify(got))
}
console.log(`${ok}/${cases.length} ca đúng`)

// Đối chiếu: mọi dãy 1–4 khoảng có hai đầu trong 0..5 (15 khoảng khác nhau)
const pool: Iv[] = []
for (let s = 0; s <= 5; s++) for (let e = s + 1; e <= 5; e++) pool.push([s, e])
let total = 0
let good = 0
let wrongFirst = 0
let wrongShort = 0
const walk = (cur: Iv[]) => {
    if (cur.length > 0) {
        total++
        const b = eraseBrute(cur)
        if (b === eraseDP(cur) && b === eraseOverlapIntervals(cur) && b === eraseByStart(cur)) good++
        if (b !== eraseKeepFirst(cur)) wrongFirst++
        if (b !== eraseShortest(cur)) wrongShort++
    }
    if (cur.length === 4) return
    for (const p of pool) walk([...cur, p])
}
walk([])
console.log(`${good}/${total} ca đúng (đối chiếu vét cạn)`)
console.log(`Sắp theo đầu trái, giữ khoảng đến trước: sai ${wrongFirst}/${total} ca`)
console.log(`Giữ khoảng ngắn nhất trước: sai ${wrongShort}/${total} ca`)

// Đo: n = 10000 khoảng dựng theo công thức cố định
const n = 10000
const big: Iv[] = []
for (let i = 0; i < n; i++) {
    const s = (i * 37) % 10007
    big.push([s, s + 1 + ((i * 13) % 50)])
}
const dc = { steps: 0 }
let t0 = performance.now()
const d = eraseDP(big, dc)
const dpMs = performance.now() - t0
const gc = { steps: 0 }
t0 = performance.now()
const g = eraseOverlapIntervals(big, gc)
const greedyMs = performance.now() - t0
console.log(`n = ${n}, bỏ ${g} khoảng (${d === g ? 'khớp' : 'lệch'}): DP ${dc.steps} bước (${dpMs.toFixed(1)} ms), tham lam ${gc.steps} bước (${greedyMs.toFixed(2)} ms)`)
