// Khoảng (NeetCode MISC-05): chọn khóa sắp, rồi quét một lượt và chỉ so với một giá trị đang nhớ.

// Merge Intervals: sắp theo điểm đầu, giữ khoảng đang gộp, kéo điểm cuối bằng max khi giao.
function merge(intervals: number[][]): number[][] {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]) // so sánh số, không phải chuỗi
    const out: number[][] = []
    for (const [s, e] of sorted) {
        const cur = out[out.length - 1]
        if (cur && s <= cur[1]) cur[1] = Math.max(cur[1], e) // giao (chạm cũng tính): kéo dài, max vì có thể nằm gọn bên trong
        else out.push([s, e]) // chỗ hở: khoảng mới, chép ra để không sửa input
    }
    return out
}

// Insert Interval: danh sách đã sắp và rời nhau, nên đi ba đoạn: trước, giao, sau.
function insert(intervals: number[][], newInterval: number[]): number[][] {
    const out: number[][] = []
    let [s, e] = newInterval
    let i = 0
    while (i < intervals.length && intervals[i][1] < s) out.push([...intervals[i++]]) // kết thúc trước khi khoảng mới bắt đầu
    while (i < intervals.length && intervals[i][0] <= e) { // giao với khoảng mới: nuốt vào
        s = Math.min(s, intervals[i][0])
        e = Math.max(e, intervals[i][1])
        i++
    }
    out.push([s, e])
    while (i < intervals.length) out.push([...intervals[i++]]) // phần còn lại nằm hẳn bên phải
    return out
}

// Non-overlapping Intervals: sắp theo điểm cuối, giữ khoảng nào bắt đầu từ điểm cuối vừa giữ trở đi.
function eraseOverlapIntervals(intervals: number[][]): number {
    const sorted = [...intervals].sort((a, b) => a[1] - b[1])
    let kept = 0
    let lastEnd = -Infinity // điểm cuối của khoảng vừa giữ
    for (const [s, e] of sorted) {
        if (s >= lastEnd) { // chỉ chạm nhau thì không tính là chồng
            kept++
            lastEnd = e
        }
    }
    return intervals.length - kept
}

// Meeting Rooms II: sự kiện +1 lúc bắt đầu, −1 lúc kết thúc; ở cùng giờ thì trừ trước cộng sau.
function minMeetingRooms(intervals: number[][]): number {
    const events: [number, number][] = []
    for (const [s, e] of intervals) events.push([s, 1], [e, -1])
    events.sort((a, b) => a[0] - b[0] || a[1] - b[1]) // cùng giờ: −1 đứng trước +1 (họp nửa mở)
    let open = 0
    let best = 0
    for (const [, d] of events) {
        open += d
        best = Math.max(best, open)
    }
    return best
}

// Đáp án mong đợi tính trước bằng vét cạn độc lập (tô lưới điểm, thử mọi tập con, tô màu đồ thị xung đột).
const show = (x: unknown) => JSON.stringify(x)
const cases: [string, () => unknown, unknown][] = [
    ["merge lồng và chạm", () => show(merge([[8, 10], [1, 3], [15, 18], [4, 5], [10, 12], [2, 6]])), "[[1,6],[8,12],[15,18]]"],
    ["merge một khoảng", () => show(merge([[5, 7]])), "[[5,7]]"],
    ["merge nằm gọn", () => show(merge([[1, 10], [2, 3], [4, 5]])), "[[1,10]]"],
    ["merge rời nhau", () => show(merge([[5, 6], [1, 2], [3, 4]])), "[[1,2],[3,4],[5,6]]"],
    ["merge khoảng một điểm", () => show(merge([[2, 2], [2, 2], [0, 0]])), "[[0,0],[2,2]]"],
    ["merge chạm nối tiếp", () => show(merge([[1, 4], [4, 5], [5, 5]])), "[[1,5]]"],
    ["insert nuốt hai", () => show(insert([[1, 2], [5, 7], [9, 12]], [6, 10])), "[[1,2],[5,12]]"],
    ["insert vào rỗng", () => show(insert([], [4, 6])), "[[4,6]]"],
    ["insert đứng đầu", () => show(insert([[3, 4], [6, 8]], [0, 1])), "[[0,1],[3,4],[6,8]]"],
    ["insert đứng cuối", () => show(insert([[1, 2]], [5, 6])), "[[1,2],[5,6]]"],
    ["insert chạm hai bên", () => show(insert([[1, 3], [6, 8]], [3, 6])), "[[1,8]]"],
    ["insert bao hết", () => show(insert([[2, 3], [4, 5], [6, 7]], [1, 10])), "[[1,10]]"],
    ["insert vào khe", () => show(insert([[1, 2], [8, 9]], [4, 5])), "[[1,2],[4,5],[8,9]]"],
    ["erase khoảng dài chặn", () => eraseOverlapIntervals([[1, 10], [2, 3], [4, 5]]), 1],
    ["erase chỉ chạm", () => eraseOverlapIntervals([[1, 2], [2, 3], [3, 4]]), 0],
    ["erase trùng hết", () => eraseOverlapIntervals([[3, 5], [3, 5], [3, 5], [3, 5]]), 3],
    ["erase năm khoảng", () => eraseOverlapIntervals([[1, 4], [2, 3], [3, 6], [5, 7], [6, 8]]), 2],
    ["erase số âm", () => eraseOverlapIntervals([[-5, -1], [-3, 2], [0, 4]]), 1],
    ["erase một khoảng", () => eraseOverlapIntervals([[0, 1]]), 0],
    ["rooms nối đuôi", () => minMeetingRooms([[9, 12], [10, 11], [11, 13], [12, 14]]), 2],
    ["rooms 5 trả phòng cho 5", () => minMeetingRooms([[1, 5], [5, 10]]), 1],
    ["rooms trùng giờ", () => minMeetingRooms([[2, 4], [2, 4], [2, 4]]), 3],
    ["rooms lồng nhau", () => minMeetingRooms([[1, 10], [2, 9], [3, 8], [11, 12]]), 3],
    ["rooms không họp", () => minMeetingRooms([]), 0],
    ["rooms một cuộc", () => minMeetingRooms([[7, 8]]), 1],
]

let ok = 0
for (const [name, run, want] of cases) {
    const got = run()
    if (got === want) ok++
    else console.log(`SAI ${name}: được ${got}, cần ${want}`)
}
console.log(`${ok}/${cases.length} ca đúng`)
