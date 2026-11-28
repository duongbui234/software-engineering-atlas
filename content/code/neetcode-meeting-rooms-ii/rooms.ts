// Meeting Rooms II (LeetCode 253): vét cạn, min-heap giờ kết thúc, hai mảng đã sắp (quét), danh sách sự kiện +1/−1
// Cuộc họp là khoảng nửa mở [start, end): họp xong lúc 10 thì cuộc bắt đầu lúc 10 dùng lại được phòng đó
// Chạy: node rooms.ts

type Meeting = [number, number]

// Vét cạn: lúc đông nhất luôn rơi vào giờ bắt đầu của một cuộc họp, nên đếm số cuộc đang diễn ra ở từng giờ bắt đầu
function roomsBrute(meetings: Meeting[], counter = { steps: 0 }): number {
    let best = 0
    for (const [t] of meetings) {
        let live = 0
        for (const [s, e] of meetings) {
            if (s <= t && t < e) live++ // nửa mở: cuộc kết thúc đúng lúc t không còn chiếm phòng
            counter.steps++
        }
        best = Math.max(best, live)
    }
    return best
}

// Min-heap số nguyên tự viết (JS không có sẵn)
class MinHeap {
    a: number[] = []
    get size() { return this.a.length }
    peek() { return this.a[0] }
    push(x: number) {
        const a = this.a
        a.push(x)
        let i = a.length - 1
        while (i > 0) {
            const p = (i - 1) >> 1
            if (a[p] <= a[i]) break
            ;[a[p], a[i]] = [a[i], a[p]]
            i = p
        }
    }
    pop(): number {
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
                if (l < a.length && a[l] < a[m]) m = l
                if (r < a.length && a[r] < a[m]) m = r
                if (m === i) break
                ;[a[m], a[i]] = [a[i], a[m]]
                i = m
            }
        }
        return top
    }
}

// Heap: sắp theo giờ bắt đầu, heap giữ giờ kết thúc của các phòng đang dùng; phòng rảnh sớm nhất nằm ở đỉnh
function roomsHeap(meetings: Meeting[]): number {
    const sorted = [...meetings].sort((x, y) => x[0] - y[0])
    const ends = new MinHeap()
    for (const [s, e] of sorted) {
        if (ends.size > 0 && ends.peek() <= s) ends.pop() // phòng đó đã trống: dùng lại
        ends.push(e)
    }
    return ends.size // mỗi cuộc pop tối đa một lần nên heap không bao giờ co lại: cỡ cuối là cỡ lớn nhất
}

// Cách chính: hai mảng giờ bắt đầu và giờ kết thúc đã sắp, quét bằng hai con trỏ
function minMeetingRooms(meetings: Meeting[]): number {
    const starts = meetings.map((m) => m[0]).sort((x, y) => x - y)
    const ends = meetings.map((m) => m[1]).sort((x, y) => x - y)
    let rooms = 0
    let j = 0 // ends[j] là cuộc họp sớm kết thúc nhất chưa trả phòng
    for (const s of starts) {
        if (s >= ends[j]) j++ // có cuộc đã xong trước hoặc đúng lúc s: lấy lại phòng của nó
        else rooms++ // mọi phòng đều bận: mở thêm một phòng
    }
    return rooms
}

// Sự kiện: +1 ở giờ bắt đầu, −1 ở giờ kết thúc; cùng giờ thì kết thúc trước
function roomsEvents(meetings: Meeting[], endFirst = true): number {
    const ev: [number, number][] = []
    for (const [s, e] of meetings) ev.push([s, 1], [e, -1])
    ev.sort((x, y) => x[0] - y[0] || (endFirst ? x[1] - y[1] : y[1] - x[1]))
    let live = 0
    let best = 0
    for (const [, d] of ev) {
        live += d
        best = Math.max(best, live)
    }
    return best
}

const cases: [Meeting[], number][] = [
    [[[3, 8]], 1],
    [[[1, 4], [4, 6]], 1],
    [[[1, 5], [2, 6], [3, 7]], 3],
    [[[1, 3], [5, 8], [10, 12]], 1],
    [[[9, 12], [1, 4], [2, 10], [5, 7]], 2],
    [[[0, 10], [1, 2], [3, 4], [5, 6], [7, 8]], 2],
    [[[2, 5], [2, 5], [2, 5]], 3],
    [[[1, 10], [2, 3], [3, 4], [4, 5], [9, 12], [10, 11]], 2],
]
let ok = 0
for (const [ms, want] of cases) {
    const got = [roomsBrute(ms), roomsHeap(ms), minMeetingRooms(ms), roomsEvents(ms)]
    if (got.every((x) => x === want)) ok++
    else console.log('sai ở', JSON.stringify(ms), got)
}
console.log(`${ok}/${cases.length} ca đúng`)

// Đối chiếu: mọi danh sách 1–4 cuộc họp lấy từ 10 khoảng [s, e) với 0 ≤ s < e ≤ 4
const spans: Meeting[] = []
for (let s = 0; s <= 4; s++) for (let e = s + 1; e <= 4; e++) spans.push([s, e])
let total = 0
let good = 0
let wrong = 0
const walk = (ms: Meeting[]) => {
    if (ms.length > 0) {
        total++
        const b = roomsBrute(ms)
        if (b === roomsHeap(ms) && b === minMeetingRooms(ms) && b === roomsEvents(ms)) good++
        if (b !== roomsEvents(ms, false)) wrong++
    }
    if (ms.length === 4) return
    for (const sp of spans) walk([...ms, sp])
}
walk([])
console.log(`${good}/${total} ca đúng (đối chiếu vét cạn)`)
console.log(`Cùng giờ mà xếp bắt đầu trước kết thúc: sai ${wrong}/${total} ca`)

// Đo: n = 5000 cuộc họp, start = (i·7919) mod 100000, dài 1 + (i·104729) mod 2000
const n = 5000
const big: Meeting[] = []
for (let i = 0; i < n; i++) {
    const s = (i * 7919) % 100000
    big.push([s, s + 1 + ((i * 104729) % 2000)])
}
const bc = { steps: 0 }
let t0 = performance.now()
const rb = roomsBrute(big, bc)
const bruteMs = performance.now() - t0
t0 = performance.now()
const rh = roomsHeap(big)
const heapMs = performance.now() - t0
t0 = performance.now()
const rs = minMeetingRooms(big)
const sweepMs = performance.now() - t0
console.log(`n = ${n}, ${rs} phòng (${rb === rh && rh === rs ? 'khớp' : 'lệch'}): vét cạn ${bc.steps} phép so (${bruteMs.toFixed(1)} ms), heap ${heapMs.toFixed(2)} ms, quét ${sweepMs.toFixed(2)} ms`)
