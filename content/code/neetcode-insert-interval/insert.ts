// Insert Interval (LeetCode 57): thêm rồi sắp lại, quét một lượt ba pha, tìm nhị phân cửa sổ chồng
// Chạy: node insert.ts
// Quy ước: khoảng đóng [start, end]; hai khoảng chồng nhau khi có chung ít nhất một điểm

type Iv = [number, number]
type Counter = { cmp: number; copy: number }

// Cách 1: thêm khoảng mới vào cuối, sắp lại theo đầu trái, rồi gộp như Merge Intervals
function insertResort(intervals: Iv[], nw: Iv, c: Counter = { cmp: 0, copy: 0 }): Iv[] {
    const all: Iv[] = [...intervals, nw]
    all.sort((a, b) => {
        c.cmp++
        return a[0] - b[0]
    })
    const out: Iv[] = []
    for (const [s, e] of all) {
        const last = out[out.length - 1]
        if (last && s <= last[1]) last[1] = Math.max(last[1], e) // chạm một điểm cũng là chồng
        else out.push([s, e])
    }
    return out
}

// Cách chính: một lượt, ba pha (trước, chồng, sau)
function insert(intervals: Iv[], nw: Iv, c: Counter = { cmp: 0, copy: 0 }): Iv[] {
    const out: Iv[] = []
    const n = intervals.length
    let i = 0
    let [s, e] = nw
    // Pha 1: kết thúc trước khi khoảng mới bắt đầu, không chạm: chép nguyên
    while (i < n && intervals[i][1] < s) {
        out.push(intervals[i])
        i++
        c.cmp++
    }
    // Pha 2: bắt đầu không muộn hơn e, tức có chung điểm: nuốt vào bằng min/max
    while (i < n && intervals[i][0] <= e) {
        s = Math.min(s, intervals[i][0])
        e = Math.max(e, intervals[i][1])
        i++
        c.cmp++
    }
    out.push([s, e])
    // Pha 3: bắt đầu sau e, nằm hẳn bên phải: chép nguyên
    while (i < n) {
        out.push(intervals[i])
        i++
        c.cmp++
    }
    return out
}

// Cách 3: tìm nhị phân hai mép cửa sổ chồng; vẫn O(n) vì phải chép phần còn lại ra mảng mới
function insertBinary(intervals: Iv[], nw: Iv, c: Counter = { cmp: 0, copy: 0 }): Iv[] {
    const n = intervals.length
    // left: khoảng đầu tiên có end >= start mới (end tăng dần vì các khoảng rời nhau và đã sắp)
    let lo = 0
    let hi = n
    while (lo < hi) {
        const mid = (lo + hi) >> 1
        c.cmp++
        if (intervals[mid][1] < nw[0]) lo = mid + 1
        else hi = mid
    }
    const left = lo
    // right: khoảng đầu tiên có start > end mới
    hi = n
    while (lo < hi) {
        const mid = (lo + hi) >> 1
        c.cmp++
        if (intervals[mid][0] <= nw[1]) lo = mid + 1
        else hi = mid
    }
    const right = lo
    let [s, e] = nw
    if (left < right) {
        s = Math.min(s, intervals[left][0])
        e = Math.max(e, intervals[right - 1][1])
    }
    const out: Iv[] = intervals.slice(0, left)
    out.push([s, e])
    for (let i = right; i < n; i++) out.push(intervals[i])
    c.copy += n - (right - left)
    return out
}

// Bản sai: so sánh chặt ở cả hai pha, nên hai khoảng chỉ chạm nhau một điểm không được gộp
function insertStrict(intervals: Iv[], nw: Iv): Iv[] {
    const out: Iv[] = []
    const n = intervals.length
    let i = 0
    let [s, e] = nw
    while (i < n && intervals[i][1] <= s) out.push(intervals[i++])
    while (i < n && intervals[i][0] < e) {
        s = Math.min(s, intervals[i][0])
        e = Math.max(e, intervals[i][1])
        i++
    }
    out.push([s, e])
    while (i < n) out.push(intervals[i++])
    return out
}

// Trọng tài: tô từng điểm trên trục số nhân đôi (ô 2x là điểm x, ô 2x+1 là đoạn giữa x và x+1)
function referee(intervals: Iv[], nw: Iv): Iv[] {
    const all: Iv[] = [...intervals, nw]
    let max = 0
    for (const [, e] of all) max = Math.max(max, e)
    const cov = new Array(2 * max + 2).fill(false)
    for (const [s, e] of all) for (let x = 2 * s; x <= 2 * e; x++) cov[x] = true
    const out: Iv[] = []
    for (let x = 0; x < cov.length; x++) {
        if (cov[x] && (x === 0 || !cov[x - 1])) {
            let y = x
            while (cov[y + 1]) y++
            out.push([x / 2, y / 2])
        }
    }
    return out
}

const same = (a: Iv[], b: Iv[]) => a.length === b.length && a.every((x, i) => x[0] === b[i][0] && x[1] === b[i][1])

const cases: [Iv[], Iv, Iv[]][] = [
    [[], [4, 7], [[4, 7]]], // danh sách rỗng
    [[[5, 6]], [1, 2], [[1, 2], [5, 6]]], // trước tất cả
    [[[1, 2]], [5, 6], [[1, 2], [5, 6]]], // sau tất cả
    [[[2, 3], [5, 6], [8, 9]], [1, 10], [[1, 10]]], // phủ tất cả
    [[[1, 3], [6, 8]], [3, 6], [[1, 8]]], // chạm đầu mút ở cả hai bên
    [[[1, 2], [7, 9]], [4, 5], [[1, 2], [4, 5], [7, 9]]], // lọt vào khe
    [[[1, 4], [6, 7], [9, 12]], [5, 10], [[1, 4], [5, 12]]], // nuốt hai khoảng
    [[[2, 5]], [3, 4], [[2, 5]]], // nằm gọn bên trong
    [[[1, 1], [3, 3]], [2, 2], [[1, 1], [2, 2], [3, 3]]], // số nguyên kề nhau vẫn không chồng
]
let ok = 0
for (const [ivs, nw, want] of cases) {
    const got = [insertResort(ivs, nw), insert(ivs, nw), insertBinary(ivs, nw), referee(ivs, nw)]
    if (got.every((x) => same(x, want))) ok++
    else console.log('sai ở', JSON.stringify(ivs), JSON.stringify(nw), JSON.stringify(got))
}
console.log(`${ok}/${cases.length} ca đúng`)

// Đối chiếu: 20000 bộ ngẫu nhiên (MINSTD, hạt giống 1, giống hệt ở cả bảy ngôn ngữ)
let seed = 1
const rnd = (m: number) => {
    seed = (seed * 48271) % 2147483647
    return seed % m
}
function gen(): [Iv[], Iv] {
    const k = rnd(6)
    const ivs: Iv[] = []
    let pos = rnd(3)
    for (let j = 0; j < k; j++) {
        const s = pos
        const e = s + rnd(3)
        ivs.push([s, e])
        pos = e + 1 + rnd(3)
    }
    const s = rnd(18)
    return [ivs, [s, s + rnd(6)]]
}
const trials = 20000
let good = 0
let wrong = 0
for (let t = 0; t < trials; t++) {
    const [ivs, nw] = gen()
    const want = referee(ivs, nw)
    if (same(insertResort(ivs, nw), want) && same(insert(ivs, nw), want) && same(insertBinary(ivs, nw), want)) good++
    if (!same(insertStrict(ivs, nw), want)) wrong++
}
console.log(`${good}/${trials} ca đúng (đối chiếu trọng tài)`)
console.log(`So sánh chặt (chạm một điểm không gộp): sai ${wrong}/${trials} ca`)

// Đo: n = 200000 khoảng [3i, 3i+1], khoảng mới phủ 40000 khoảng ở giữa
const n = 200000
const big: Iv[] = []
for (let i = 0; i < n; i++) big.push([3 * i, 3 * i + 1])
const nw: Iv = [3 * 80000 + 2, 3 * 120000]
const c1 = { cmp: 0, copy: 0 }
let t0 = performance.now()
const r1 = insertResort(big, nw, c1)
const ms1 = performance.now() - t0
const c2 = { cmp: 0, copy: 0 }
t0 = performance.now()
const r2 = insert(big, nw, c2)
const ms2 = performance.now() - t0
const c3 = { cmp: 0, copy: 0 }
t0 = performance.now()
const r3 = insertBinary(big, nw, c3)
const ms3 = performance.now() - t0
const match = same(r1, r2) && same(r2, r3) ? 'khớp' : 'lệch'
console.log(`n = ${n}, ${r2.length} khoảng (${match}): sắp lại ${c1.cmp} lần so sánh (${ms1.toFixed(1)} ms), một lượt ${c2.cmp} bước (${ms2.toFixed(1)} ms), nhị phân ${c3.cmp} lần dò + ${c3.copy} lần chép (${ms3.toFixed(1)} ms)`)
