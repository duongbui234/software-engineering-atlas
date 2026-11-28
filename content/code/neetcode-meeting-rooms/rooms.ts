// Meeting Rooms (LeetCode 252): vét cạn so mọi cặp, và cách chính sắp theo điểm đầu rồi so mỗi khoảng với khoảng liền trước
// Cuộc họp là khoảng nửa mở [start, end): chạm nhau ở một điểm không tính là chồng
// Chạy: node rooms.ts

type Meeting = [number, number]

// Vét cạn: so mọi cặp khoảng, chồng khi a.start < b.end và b.start < a.end (nửa mở)
function canAttendBrute(meetings: Meeting[], counter = { steps: 0 }): boolean {
    for (let i = 0; i < meetings.length; i++) {
        for (let j = i + 1; j < meetings.length; j++) {
            counter.steps++
            const [as, ae] = meetings[i]
            const [bs, be] = meetings[j]
            if (as < be && bs < ae) return false // hai cuộc chồng nhau: một người không dự hết được
        }
    }
    return true
}

// Cách chính: sắp theo điểm đầu, mỗi cuộc chỉ cần so với cuộc liền trước trong thứ tự đã sắp
function canAttendMeetings(meetings: Meeting[]): boolean {
    const sorted = [...meetings].sort((a, b) => a[0] - b[0])
    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i][0] < sorted[i - 1][1]) return false // bắt đầu trước khi cuộc liền trước kết thúc: chồng
    }
    return true
}

// Bản sai: dùng <= thay vì < nên chạm nhau cũng bị tính là chồng
function canAttendTouchIsOverlap(meetings: Meeting[]): boolean {
    const sorted = [...meetings].sort((a, b) => a[0] - b[0])
    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i][0] <= sorted[i - 1][1]) return false // sai: chạm đúng lúc cuộc trước kết thúc vẫn coi là chồng
    }
    return true
}

const cases: [Meeting[], boolean][] = [
    [[[3, 8]], true],
    [[[1, 4], [4, 6]], true],
    [[[1, 5], [2, 6], [3, 7]], false],
    [[[1, 3], [5, 8], [10, 12]], true],
    [[[9, 12], [1, 4], [2, 10], [5, 7]], false],
    [[[0, 10], [1, 2], [3, 4]], false],
    [[[2, 5], [2, 5], [2, 5]], false],
    [[[1, 2], [2, 3], [3, 4], [4, 5]], true],
]
let ok = 0
for (const [ms, want] of cases) {
    const got = [canAttendBrute(ms), canAttendMeetings(ms)]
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
        const b = canAttendBrute(ms)
        if (b === canAttendMeetings(ms)) good++
        if (b !== canAttendTouchIsOverlap(ms)) wrong++
    }
    if (ms.length === 4) return
    for (const sp of spans) walk([...ms, sp])
}
walk([])
console.log(`${good}/${total} ca đúng (đối chiếu vét cạn)`)
console.log(`Chạm nhau mà tính là chồng (dùng <= thay vì <): sai ${wrong}/${total} ca`)
