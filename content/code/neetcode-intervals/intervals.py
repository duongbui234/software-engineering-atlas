# Khoảng (NeetCode MISC-05): chọn khóa sắp, rồi quét một lượt và chỉ so với một giá trị đang nhớ.
import json


def merge(intervals):
    """Sắp theo điểm đầu, giữ khoảng đang gộp, kéo điểm cuối bằng max khi giao."""
    out = []
    for s, e in sorted(intervals, key=lambda iv: iv[0]):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)  # giao (chạm cũng tính): kéo dài, max vì có thể nằm gọn bên trong
        else:
            out.append([s, e])  # chỗ hở: khoảng mới, chép ra để không sửa input
    return out


def insert(intervals, new_interval):
    """Danh sách đã sắp và rời nhau, nên đi ba đoạn: trước, giao, sau."""
    out = []
    s, e = new_interval
    i, n = 0, len(intervals)
    while i < n and intervals[i][1] < s:  # kết thúc trước khi khoảng mới bắt đầu
        out.append(list(intervals[i]))
        i += 1
    while i < n and intervals[i][0] <= e:  # giao với khoảng mới: nuốt vào
        s = min(s, intervals[i][0])
        e = max(e, intervals[i][1])
        i += 1
    out.append([s, e])
    out.extend(list(iv) for iv in intervals[i:])  # phần còn lại nằm hẳn bên phải
    return out


def erase_overlap_intervals(intervals):
    """Sắp theo điểm cuối, giữ khoảng nào bắt đầu từ điểm cuối vừa giữ trở đi."""
    kept = 0
    last_end = float("-inf")  # điểm cuối của khoảng vừa giữ
    for s, e in sorted(intervals, key=lambda iv: iv[1]):
        if s >= last_end:  # chỉ chạm nhau thì không tính là chồng
            kept += 1
            last_end = e
    return len(intervals) - kept


def min_meeting_rooms(intervals):
    """Sự kiện +1 lúc bắt đầu, -1 lúc kết thúc; ở cùng giờ thì trừ trước cộng sau."""
    events = []
    for s, e in intervals:
        events += [(s, 1), (e, -1)]
    events.sort()  # tuple so theo giờ rồi theo dấu: -1 đứng trước +1 (họp nửa mở)
    open_ = best = 0
    for _, d in events:
        open_ += d
        best = max(best, open_)
    return best


# Đáp án mong đợi tính trước bằng vét cạn độc lập (tô lưới điểm, thử mọi tập con, tô màu đồ thị xung đột).
def show(x):
    return json.dumps(x, separators=(",", ":"))


cases = [
    ("merge lồng và chạm", lambda: show(merge([[8, 10], [1, 3], [15, 18], [4, 5], [10, 12], [2, 6]])), "[[1,6],[8,12],[15,18]]"),
    ("merge một khoảng", lambda: show(merge([[5, 7]])), "[[5,7]]"),
    ("merge nằm gọn", lambda: show(merge([[1, 10], [2, 3], [4, 5]])), "[[1,10]]"),
    ("merge rời nhau", lambda: show(merge([[5, 6], [1, 2], [3, 4]])), "[[1,2],[3,4],[5,6]]"),
    ("merge khoảng một điểm", lambda: show(merge([[2, 2], [2, 2], [0, 0]])), "[[0,0],[2,2]]"),
    ("merge chạm nối tiếp", lambda: show(merge([[1, 4], [4, 5], [5, 5]])), "[[1,5]]"),
    ("insert nuốt hai", lambda: show(insert([[1, 2], [5, 7], [9, 12]], [6, 10])), "[[1,2],[5,12]]"),
    ("insert vào rỗng", lambda: show(insert([], [4, 6])), "[[4,6]]"),
    ("insert đứng đầu", lambda: show(insert([[3, 4], [6, 8]], [0, 1])), "[[0,1],[3,4],[6,8]]"),
    ("insert đứng cuối", lambda: show(insert([[1, 2]], [5, 6])), "[[1,2],[5,6]]"),
    ("insert chạm hai bên", lambda: show(insert([[1, 3], [6, 8]], [3, 6])), "[[1,8]]"),
    ("insert bao hết", lambda: show(insert([[2, 3], [4, 5], [6, 7]], [1, 10])), "[[1,10]]"),
    ("insert vào khe", lambda: show(insert([[1, 2], [8, 9]], [4, 5])), "[[1,2],[4,5],[8,9]]"),
    ("erase khoảng dài chặn", lambda: erase_overlap_intervals([[1, 10], [2, 3], [4, 5]]), 1),
    ("erase chỉ chạm", lambda: erase_overlap_intervals([[1, 2], [2, 3], [3, 4]]), 0),
    ("erase trùng hết", lambda: erase_overlap_intervals([[3, 5], [3, 5], [3, 5], [3, 5]]), 3),
    ("erase năm khoảng", lambda: erase_overlap_intervals([[1, 4], [2, 3], [3, 6], [5, 7], [6, 8]]), 2),
    ("erase số âm", lambda: erase_overlap_intervals([[-5, -1], [-3, 2], [0, 4]]), 1),
    ("erase một khoảng", lambda: erase_overlap_intervals([[0, 1]]), 0),
    ("rooms nối đuôi", lambda: min_meeting_rooms([[9, 12], [10, 11], [11, 13], [12, 14]]), 2),
    ("rooms 5 trả phòng cho 5", lambda: min_meeting_rooms([[1, 5], [5, 10]]), 1),
    ("rooms trùng giờ", lambda: min_meeting_rooms([[2, 4], [2, 4], [2, 4]]), 3),
    ("rooms lồng nhau", lambda: min_meeting_rooms([[1, 10], [2, 9], [3, 8], [11, 12]]), 3),
    ("rooms không họp", lambda: min_meeting_rooms([]), 0),
    ("rooms một cuộc", lambda: min_meeting_rooms([[7, 8]]), 1),
]

ok = 0
for name, run, want in cases:
    got = run()
    if got == want:
        ok += 1
    else:
        print(f"SAI {name}: được {got}, cần {want}")
print(f"{ok}/{len(cases)} ca đúng")
