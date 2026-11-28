# Minimum Interval to Include Each Query (LeetCode 1851): khoảng [left, right] đóng, trả lời offline theo truy vấn tăng dần
# Với mỗi truy vấn q, trả về kích thước (right - left + 1) của khoảng nhỏ nhất chứa q, hoặc -1 nếu không khoảng nào chứa q
# Chạy: python3 -B interval.py
import heapq
import time


# Vét cạn: với mỗi truy vấn, quét hết khoảng, giữ kích thước nhỏ nhất trong số khoảng chứa truy vấn đó
def brute_min_interval(intervals, queries):
    out = []
    for q in queries:
        best = None
        for l, r in intervals:
            if l <= q <= r:  # đóng cả hai đầu: chạm biên vẫn tính là chứa
                size = r - l + 1
                if best is None or size < best:
                    best = size
        out.append(-1 if best is None else best)
    return out


# Cách chính: sắp truy vấn tăng dần (nhớ chỉ số gốc để trả lời đúng thứ tự), sắp khoảng theo điểm trái,
# mở khoảng vào heap theo kích thước khi điểm trái của nó không vượt q, bỏ khoảng đã hết hạn (điểm phải < q)
def min_interval(intervals, queries):
    order = sorted(range(len(queries)), key=lambda i: queries[i])
    sorted_intervals = sorted(intervals, key=lambda iv: iv[0])
    answer = [-1] * len(queries)
    heap = []  # mỗi phần tử (kích thước, điểm phải) của một khoảng đang mở; tuple so theo phần tử đầu trước
    i = 0
    n = len(sorted_intervals)
    for idx in order:
        q = queries[idx]
        while i < n and sorted_intervals[i][0] <= q:
            l, r = sorted_intervals[i]
            heapq.heappush(heap, (r - l + 1, r))  # mở khoảng này: ghi kích thước (khóa so sánh) và điểm phải
            i += 1
        while heap and heap[0][1] < q:  # hết hạn: điểm phải đã lùi lại sau truy vấn
            heapq.heappop(heap)
        if heap:
            answer[idx] = heap[0][0]
    return answer


# Biến thể sai: heap theo điểm phải (end) thay vì kích thước — đỉnh là khoảng hết hạn sớm nhất, không phải khoảng nhỏ nhất
def min_interval_wrong_key(intervals, queries):
    order = sorted(range(len(queries)), key=lambda i: queries[i])
    sorted_intervals = sorted(intervals, key=lambda iv: iv[0])
    answer = [-1] * len(queries)
    heap = []  # giờ phần tử là (điểm phải, kích thước) -> so sai theo điểm phải
    i = 0
    n = len(sorted_intervals)
    for idx in order:
        q = queries[idx]
        while i < n and sorted_intervals[i][0] <= q:
            l, r = sorted_intervals[i]
            heapq.heappush(heap, (r, r - l + 1))  # sai: khóa so sánh là điểm phải, không phải kích thước
            i += 1
        while heap and heap[0][0] < q:
            heapq.heappop(heap)
        if heap:
            answer[idx] = heap[0][1]
    return answer


cases = [
    ([[1, 4], [2, 4], [3, 6], [4, 4]], [2, 3, 4, 5], [3, 3, 1, 4]),
    ([[2, 3], [2, 5], [1, 8], [20, 25]], [2, 19, 5, 22], [2, -1, 4, 6]),
    ([[5, 5]], [5], [1]),
    ([[1, 2], [8, 10]], [5], [-1]),
    ([[1, 10], [1, 10], [1, 5]], [3], [5]),
    ([[1, 10]], [9, 1, 10, 11], [10, 10, 10, -1]),
    ([[1, 4], [4, 8]], [4], [4]),
    ([[1, 5], [2, 3]], [2, 2, 2], [2, 2, 2]),
]
ok = 0
for intervals, queries, want in cases:
    got = min_interval(intervals, queries)
    if got == want:
        ok += 1
    else:
        print("sai ở", intervals, queries, got)
print(f"{ok}/{len(cases)} ca đúng")

# Đối chiếu: nhiều bộ (khoảng, truy vấn) nhỏ sinh ngẫu nhiên bằng một LCG (Park-Miller) để mọi ngôn ngữ ra cùng dữ liệu
seed = 12345


def rnd():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed


def rnd_range(n):
    return rnd() % n


trials = 2000
good = 0
wrong_key_bad = 0
for _ in range(trials):
    num_intervals = 1 + rnd_range(30)
    num_queries = 1 + rnd_range(30)
    intervals = []
    for _ in range(num_intervals):
        l = 1 + rnd_range(50)
        sz = 1 + rnd_range(20)
        intervals.append([l, l + sz - 1])
    queries = [1 + rnd_range(70) for _ in range(num_queries)]
    brute = brute_min_interval(intervals, queries)
    got = min_interval(intervals, queries)
    if got == brute:
        good += 1
    wrong_got = min_interval_wrong_key(intervals, queries)
    if wrong_got != brute:
        wrong_key_bad += 1
print(f"{good}/{trials} ca đúng (đối chiếu vét cạn)")
print(f"Heap theo điểm phải thay vì kích thước: sai {wrong_key_bad}/{trials} ca")

# Đo: n = 100 000 khoảng, q = 100 000 truy vấn (đúng cỡ giới hạn đề), sinh có công thức để các ngôn ngữ ra cùng một ca
n = 100000
qn = 100000
big_intervals = []
for i in range(n):
    l = 1 + (i * 9973) % 9000000
    sz = 1 + (i * 7919) % 1000
    big_intervals.append([l, l + sz - 1])
big_queries = [1 + (j * 15485) % 9500000 for j in range(qn)]
t0 = time.perf_counter()
big_answer = min_interval(big_intervals, big_queries)
ms = (time.perf_counter() - t0) * 1000
unmatched = sum(1 for a in big_answer if a == -1)
sum_valid = sum(a for a in big_answer if a != -1)
print(f"n = {n}, q = {qn}: heap {ms:.2f} ms (trên máy mình), {unmatched} truy vấn không khớp khoảng nào, tổng kích thước hợp lệ {sum_valid}")
