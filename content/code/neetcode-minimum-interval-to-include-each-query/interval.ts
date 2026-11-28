// Minimum Interval to Include Each Query (LeetCode 1851): khoảng [left, right] đóng, trả lời offline theo truy vấn tăng dần
// Với mỗi truy vấn q, trả về kích thước (right - left + 1) của khoảng nhỏ nhất chứa q, hoặc -1 nếu không khoảng nào chứa q
// Chạy: node interval.ts

type Interval = [number, number]

// Vét cạn: với mỗi truy vấn, quét hết khoảng, giữ kích thước nhỏ nhất trong số khoảng chứa truy vấn đó
function bruteMinInterval(intervals: Interval[], queries: number[]): number[] {
    return queries.map((q) => {
        let best = Infinity
        for (const [l, r] of intervals) {
            if (l <= q && q <= r) best = Math.min(best, r - l + 1) // đóng cả hai đầu: chạm biên vẫn tính là chứa
        }
        return best === Infinity ? -1 : best
    })
}

// Min-heap tự viết trên cặp [khóa, giá trị kèm theo]; so theo cả cặp như tuple (khóa trước, hòa thì so giá trị kèm theo)
// — giống cách Python so sánh tuple — để kết quả của biến thể sai không phụ thuộc cách mỗi ngôn ngữ phá hòa
function lt(x: [number, number], y: [number, number]): boolean {
    return x[0] < y[0] || (x[0] === y[0] && x[1] < y[1])
}
class MinHeap {
    a: [number, number][] = []
    get size() { return this.a.length }
    peek() { return this.a[0] }
    push(x: [number, number]) {
        const a = this.a
        a.push(x)
        let i = a.length - 1
        while (i > 0) {
            const p = (i - 1) >> 1
            if (!lt(a[i], a[p])) break
            ;[a[p], a[i]] = [a[i], a[p]]
            i = p
        }
    }
    pop(): [number, number] {
        const a = this.a
        const top = a[0]
        const last = a.pop()!
        if (a.length > 0) {
            a[0] = last
            let i = 0
            for (;;) {
                const l = 2 * i + 1
                const r = l + 1
                let m = i
                if (l < a.length && lt(a[l], a[m])) m = l
                if (r < a.length && lt(a[r], a[m])) m = r
                if (m === i) break
                ;[a[m], a[i]] = [a[i], a[m]]
                i = m
            }
        }
        return top
    }
}

// Cách chính: sắp truy vấn tăng dần (nhớ chỉ số gốc để trả lời đúng thứ tự), sắp khoảng theo điểm trái,
// mở khoảng vào heap theo kích thước khi điểm trái của nó không vượt q, bỏ khoảng đã hết hạn (điểm phải < q)
function minInterval(intervals: Interval[], queries: number[]): number[] {
    const order = queries.map((_, i) => i).sort((a, b) => queries[a] - queries[b])
    const sorted = [...intervals].sort((a, b) => a[0] - b[0])
    const answer = new Array(queries.length).fill(-1)
    const heap = new MinHeap() // mỗi phần tử [kích thước, điểm phải] của một khoảng đang mở
    let i = 0
    for (const idx of order) {
        const q = queries[idx]
        while (i < sorted.length && sorted[i][0] <= q) {
            const [l, r] = sorted[i]
            heap.push([r - l + 1, r]) // mở khoảng này: ghi kích thước (khóa so sánh) và điểm phải
            i++
        }
        while (heap.size > 0 && heap.peek()[1] < q) heap.pop() // hết hạn: điểm phải đã lùi lại sau truy vấn
        if (heap.size > 0) answer[idx] = heap.peek()[0]
    }
    return answer
}

// Biến thể sai: heap theo điểm phải (end) thay vì kích thước — đỉnh là khoảng hết hạn sớm nhất, không phải khoảng nhỏ nhất
function minIntervalWrongKey(intervals: Interval[], queries: number[]): number[] {
    const order = queries.map((_, i) => i).sort((a, b) => queries[a] - queries[b])
    const sorted = [...intervals].sort((a, b) => a[0] - b[0])
    const answer = new Array(queries.length).fill(-1)
    const heap = new MinHeap() // giờ phần tử là [điểm phải, kích thước] -> so sai theo điểm phải
    let i = 0
    for (const idx of order) {
        const q = queries[idx]
        while (i < sorted.length && sorted[i][0] <= q) {
            const [l, r] = sorted[i]
            heap.push([r, r - l + 1]) // sai: khóa so sánh là điểm phải, không phải kích thước
            i++
        }
        while (heap.size > 0 && heap.peek()[0] < q) heap.pop()
        if (heap.size > 0) answer[idx] = heap.peek()[1]
    }
    return answer
}

const cases: [Interval[], number[], number[]][] = [
    [[[1, 4], [2, 4], [3, 6], [4, 4]], [2, 3, 4, 5], [3, 3, 1, 4]],
    [[[2, 3], [2, 5], [1, 8], [20, 25]], [2, 19, 5, 22], [2, -1, 4, 6]],
    [[[5, 5]], [5], [1]],
    [[[1, 2], [8, 10]], [5], [-1]],
    [[[1, 10], [1, 10], [1, 5]], [3], [5]],
    [[[1, 10]], [9, 1, 10, 11], [10, 10, 10, -1]],
    [[[1, 4], [4, 8]], [4], [4]],
    [[[1, 5], [2, 3]], [2, 2, 2], [2, 2, 2]],
]
let ok = 0
for (const [intervals, queries, want] of cases) {
    const got = minInterval(intervals, queries)
    if (JSON.stringify(got) === JSON.stringify(want)) ok++
    else console.log('sai ở', JSON.stringify(intervals), JSON.stringify(queries), got)
}
console.log(`${ok}/${cases.length} ca đúng`)

// Đối chiếu: nhiều bộ (khoảng, truy vấn) nhỏ sinh ngẫu nhiên bằng một LCG (Park–Miller) để mọi ngôn ngữ ra cùng dữ liệu
let seed = 12345
function rnd(): number {
    seed = (seed * 48271) % 2147483647
    return seed
}
function rndRange(n: number): number {
    return rnd() % n
}
const trials = 2000
let good = 0
let wrongKeyBad = 0
for (let t = 0; t < trials; t++) {
    const numIntervals = 1 + rndRange(30)
    const numQueries = 1 + rndRange(30)
    const intervals: Interval[] = []
    for (let k = 0; k < numIntervals; k++) {
        const l = 1 + rndRange(50)
        const sz = 1 + rndRange(20)
        intervals.push([l, l + sz - 1])
    }
    const queries: number[] = []
    for (let k = 0; k < numQueries; k++) queries.push(1 + rndRange(70))
    const brute = bruteMinInterval(intervals, queries)
    const got = minInterval(intervals, queries)
    if (JSON.stringify(got) === JSON.stringify(brute)) good++
    const wrongGot = minIntervalWrongKey(intervals, queries)
    if (JSON.stringify(wrongGot) !== JSON.stringify(brute)) wrongKeyBad++
}
console.log(`${good}/${trials} ca đúng (đối chiếu vét cạn)`)
console.log(`Heap theo điểm phải thay vì kích thước: sai ${wrongKeyBad}/${trials} ca`)

// Đo: n = 100 000 khoảng, q = 100 000 truy vấn (đúng cỡ giới hạn đề), sinh có công thức để các ngôn ngữ ra cùng một ca
const n = 100000
const qn = 100000
const bigIntervals: Interval[] = []
for (let i = 0; i < n; i++) {
    const l = 1 + (i * 9973) % 9000000
    const sz = 1 + (i * 7919) % 1000
    bigIntervals.push([l, l + sz - 1])
}
const bigQueries: number[] = []
for (let j = 0; j < qn; j++) bigQueries.push(1 + (j * 15485) % 9500000)
const t0 = performance.now()
const bigAnswer = minInterval(bigIntervals, bigQueries)
const ms = performance.now() - t0
let unmatched = 0
let sumValid = 0
for (const a of bigAnswer) {
    if (a === -1) unmatched++
    else sumValid += a
}
console.log(`n = ${n}, q = ${qn}: heap ${ms.toFixed(2)} ms (trên máy mình), ${unmatched} truy vấn không khớp khoảng nào, tổng kích thước hợp lệ ${sumValid}`)
