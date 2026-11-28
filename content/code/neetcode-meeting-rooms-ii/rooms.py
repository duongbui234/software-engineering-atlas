# Meeting Rooms II (LeetCode 253): vét cạn, min-heap giờ kết thúc, hai mảng đã sắp (quét), danh sách sự kiện +1/−1
# Cuộc họp là khoảng nửa mở [start, end): họp xong lúc 10 thì cuộc bắt đầu lúc 10 dùng lại được phòng đó
# Chạy: python3 rooms.py
import heapq
import time


# Vét cạn: lúc đông nhất luôn rơi vào giờ bắt đầu của một cuộc họp, nên đếm số cuộc đang diễn ra ở từng giờ bắt đầu
def rooms_brute(meetings, counter=None):
    best = 0
    for t, _ in meetings:
        live = 0
        for s, e in meetings:
            if s <= t < e:  # nửa mở: cuộc kết thúc đúng lúc t không còn chiếm phòng
                live += 1
        if counter is not None:
            counter["steps"] += len(meetings)
        best = max(best, live)
    return best


# Heap: sắp theo giờ bắt đầu, heap giữ giờ kết thúc của các phòng đang dùng; phòng rảnh sớm nhất nằm ở đỉnh
def rooms_heap(meetings):
    ends = []
    for s, e in sorted(meetings):
        if ends and ends[0] <= s:
            heapq.heapreplace(ends, e)  # phòng đó đã trống: dùng lại (pop rồi push trong một lần)
        else:
            heapq.heappush(ends, e)
    return len(ends)  # mỗi cuộc pop tối đa một lần nên heap không bao giờ co lại: cỡ cuối là cỡ lớn nhất


# Cách chính: hai mảng giờ bắt đầu và giờ kết thúc đã sắp, quét bằng hai con trỏ
def min_meeting_rooms(meetings):
    starts = sorted(s for s, _ in meetings)
    ends = sorted(e for _, e in meetings)
    rooms = 0
    j = 0  # ends[j] là cuộc họp sớm kết thúc nhất chưa trả phòng
    for s in starts:
        if s >= ends[j]:
            j += 1  # có cuộc đã xong trước hoặc đúng lúc s: lấy lại phòng của nó
        else:
            rooms += 1  # mọi phòng đều bận: mở thêm một phòng
    return rooms


# Sự kiện: +1 ở giờ bắt đầu, −1 ở giờ kết thúc; cùng giờ thì kết thúc trước
def rooms_events(meetings, end_first=True):
    ev = []
    for s, e in meetings:
        ev.append((s, 1))
        ev.append((e, -1))
    # tuple so từng phần tử: (t, -1) đứng trước (t, 1), nên sắp mặc định đã cho kết thúc trước
    ev.sort(key=None if end_first else (lambda x: (x[0], -x[1])))
    live = best = 0
    for _, d in ev:
        live += d
        best = max(best, live)
    return best


cases = [
    ([[3, 8]], 1),
    ([[1, 4], [4, 6]], 1),
    ([[1, 5], [2, 6], [3, 7]], 3),
    ([[1, 3], [5, 8], [10, 12]], 1),
    ([[9, 12], [1, 4], [2, 10], [5, 7]], 2),
    ([[0, 10], [1, 2], [3, 4], [5, 6], [7, 8]], 2),
    ([[2, 5], [2, 5], [2, 5]], 3),
    ([[1, 10], [2, 3], [3, 4], [4, 5], [9, 12], [10, 11]], 2),
]
ok = 0
for ms, want in cases:
    got = [rooms_brute(ms), rooms_heap(ms), min_meeting_rooms(ms), rooms_events(ms)]
    if all(x == want for x in got):
        ok += 1
    else:
        print("sai ở", ms, got)
print(f"{ok}/{len(cases)} ca đúng")

# Đối chiếu: mọi danh sách 1–4 cuộc họp lấy từ 10 khoảng [s, e) với 0 ≤ s < e ≤ 4
spans = [[s, e] for s in range(5) for e in range(s + 1, 5)]
total = good = wrong = 0


def walk(ms):
    global total, good, wrong
    if ms:
        total += 1
        b = rooms_brute(ms)
        if b == rooms_heap(ms) == min_meeting_rooms(ms) == rooms_events(ms):
            good += 1
        if b != rooms_events(ms, False):
            wrong += 1
    if len(ms) == 4:
        return
    for sp in spans:
        walk(ms + [sp])


walk([])
print(f"{good}/{total} ca đúng (đối chiếu vét cạn)")
print(f"Cùng giờ mà xếp bắt đầu trước kết thúc: sai {wrong}/{total} ca")

# Đo: n = 5000 cuộc họp, start = (i·7919) mod 100000, dài 1 + (i·104729) mod 2000
n = 5000
big = []
for i in range(n):
    s = (i * 7919) % 100000
    big.append([s, s + 1 + (i * 104729) % 2000])
bc = {"steps": 0}
t0 = time.perf_counter()
rb = rooms_brute(big, bc)
brute_ms = (time.perf_counter() - t0) * 1000
t0 = time.perf_counter()
rh = rooms_heap(big)
heap_ms = (time.perf_counter() - t0) * 1000
t0 = time.perf_counter()
rs = min_meeting_rooms(big)
sweep_ms = (time.perf_counter() - t0) * 1000
match = "khớp" if rb == rh == rs else "lệch"
print(f"n = {n}, {rs} phòng ({match}): vét cạn {bc['steps']} phép so ({brute_ms:.1f} ms), heap {heap_ms:.2f} ms, quét {sweep_ms:.2f} ms")
