// Merge Intervals (LeetCode 56): vét cạn gộp từng cặp, sắp theo đầu trái rồi quét, đếm theo đầu trái
// Chạy: node merge.ts
type Interval = [number, number]

// Khoảng đóng [a, b] và [c, d] chồng nhau khi a <= d và c <= b (chạm nhau ở một đầu cũng tính)
const overlap = (x: Interval, y: Interval) => x[0] <= y[1] && y[0] <= x[1]
const byStart = (a: Interval, b: Interval) => a[0] - b[0] || a[1] - b[1]

// Vét cạn: còn cặp nào chồng nhau thì gộp cặp đó rồi quét lại từ đầu, O(n³) trường hợp xấu
function mergeBrute(intervals: Interval[], counter = { steps: 0 }): Interval[] {
    const list: Interval[] = intervals.map(([a, b]) => [a, b])
    let changed = true
    while (changed) {
        changed = false
        outer: for (let i = 0; i < list.length; i++) {
            for (let j = i + 1; j < list.length; j++) {
                counter.steps++
                if (overlap(list[i], list[j])) {
                    list[i] = [Math.min(list[i][0], list[j][0]), Math.max(list[i][1], list[j][1])]
                    list.splice(j, 1)
                    changed = true
                    break outer
                }
            }
        }
    }
    return list.sort(byStart)
}

// Cách chính: sắp theo đầu trái, mỗi khoảng chỉ cần so với khoảng vừa gộp cuối cùng
function merge(intervals: Interval[]): Interval[] {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]) // so số, không so chuỗi
    const out: Interval[] = [[sorted[0][0], sorted[0][1]]]
    for (const [start, end] of sorted.slice(1)) {
        const last = out[out.length - 1]
        if (start <= last[1]) {
            last[1] = Math.max(last[1], end) // khoảng sau có thể nằm gọn trong khoảng trước
        } else {
            out.push([start, end]) // có khe hở: khoảng đang gộp đã xong
        }
    }
    return out
}

// Đếm theo đầu trái: far[v] = đầu phải xa nhất của các khoảng bắt đầu ở v, O(n + V)
function mergeBucket(intervals: Interval[]): Interval[] {
    let maxV = 0
    for (const [, e] of intervals) maxV = Math.max(maxV, e)
    const far = new Int32Array(maxV + 1).fill(-1)
    for (const [s, e] of intervals) far[s] = Math.max(far[s], e)
    const out: Interval[] = []
    for (let v = 0; v <= maxV; v++) {
        if (far[v] < 0) continue
        const last = out[out.length - 1]
        if (last && v <= last[1]) last[1] = Math.max(last[1], far[v])
        else out.push([v, far[v]])
    }
    return out
}

// Bản sai 1: không sắp xếp, vẫn chỉ so với khoảng cuối
function mergeNoSort(intervals: Interval[]): Interval[] {
    const out: Interval[] = [[intervals[0][0], intervals[0][1]]]
    for (const [start, end] of intervals.slice(1)) {
        const last = out[out.length - 1]
        if (start <= last[1] && last[0] <= end) {
            last[0] = Math.min(last[0], start)
            last[1] = Math.max(last[1], end)
        } else out.push([start, end])
    }
    return out.sort(byStart)
}

// Bản sai 2: bỏ max, gán thẳng end của khoảng sau
function mergeNoMax(intervals: Interval[]): Interval[] {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0])
    const out: Interval[] = [[sorted[0][0], sorted[0][1]]]
    for (const [start, end] of sorted.slice(1)) {
        const last = out[out.length - 1]
        if (start <= last[1]) last[1] = end
        else out.push([start, end])
    }
    return out
}

// Bản sai 3: so bằng <, hai khoảng chỉ chạm nhau ở một đầu không được gộp
function mergeStrict(intervals: Interval[]): Interval[] {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0])
    const out: Interval[] = [[sorted[0][0], sorted[0][1]]]
    for (const [start, end] of sorted.slice(1)) {
        const last = out[out.length - 1]
        if (start < last[1]) last[1] = Math.max(last[1], end)
        else out.push([start, end])
    }
    return out
}

const same = (a: Interval[], b: Interval[]) =>
    a.length === b.length && a.every((x, i) => x[0] === b[i][0] && x[1] === b[i][1])

const cases: [Interval[], Interval[]][] = [
    [[[5, 5]], [[5, 5]]],
    [[[1, 2], [3, 4]], [[1, 2], [3, 4]]],
    [[[2, 5], [5, 9]], [[2, 9]]],
    [[[1, 10], [2, 3], [4, 5]], [[1, 10]]],
    [[[6, 8], [1, 3], [2, 4]], [[1, 4], [6, 8]]],
    [[[3, 3], [3, 3]], [[3, 3]]],
    [[[0, 0], [1, 1]], [[0, 0], [1, 1]]],
    [[[1, 3], [7, 9], [2, 8]], [[1, 9]]],
    [[[0, 10000], [5000, 5000]], [[0, 10000]]],
    [[[4, 6], [1, 2], [9, 12], [5, 7], [11, 11]], [[1, 2], [4, 7], [9, 12]]],
]
let ok = 0
for (const [input, want] of cases) {
    const got = [mergeBrute(input), merge(input), mergeBucket(input)]
    if (got.every((x) => same(x, want))) ok++
    else console.log('sai ở', JSON.stringify(input), JSON.stringify(got))
}
console.log(`${ok}/${cases.length} ca đúng`)

// Đối chiếu: mọi danh sách 1–4 khoảng [s, e] với 0 <= s <= e <= 3
const pool: Interval[] = []
for (let s = 0; s <= 3; s++) for (let e = s; e <= 3; e++) pool.push([s, e])
let total = 0
let good = 0
const wrong = [0, 0, 0]
const walk = (list: Interval[]) => {
    if (list.length > 0) {
        total++
        const b = mergeBrute(list)
        if (same(b, merge(list)) && same(b, mergeBucket(list))) good++
        ;[mergeNoSort, mergeNoMax, mergeStrict].forEach((f, k) => {
            if (!same(b, f(list))) wrong[k]++
        })
    }
    if (list.length === 4) return
    for (const iv of pool) walk([...list, iv])
}
walk([])
console.log(`${good}/${total} ca đúng (đối chiếu vét cạn)`)
console.log(`Không sắp xếp: sai ${wrong[0]}/${total} ca`)
console.log(`Bỏ max (gán end của khoảng sau): sai ${wrong[1]}/${total} ca`)
console.log(`So bằng < (khoảng chạm nhau không gộp): sai ${wrong[2]}/${total} ca`)

// Đo: n = 5000 khoảng rời [2k, 2k + 1], xáo theo k = i * 2003 mod 5000
const n = 5000
const big: Interval[] = []
for (let i = 0; i < n; i++) {
    const k = (i * 2003) % n
    big.push([2 * k, 2 * k + 1])
}
const bc = { steps: 0 }
let t0 = performance.now()
const b = mergeBrute(big, bc)
const bruteMs = performance.now() - t0
t0 = performance.now()
const m = merge(big)
const sortMs = performance.now() - t0
t0 = performance.now()
const k = mergeBucket(big)
const bucketMs = performance.now() - t0
const match = same(b, m) && same(b, k) ? 'khớp' : 'lệch'
console.log(`n = ${n}, ${m.length} khoảng (${match}): vét cạn ${bc.steps} lần so cặp (${bruteMs.toFixed(1)} ms), sắp + quét ${sortMs.toFixed(2)} ms, đếm theo đầu trái ${bucketMs.toFixed(2)} ms`)
