# Non-overlapping Intervals (LeetCode 435): vét cạn mọi tập con, DP chuỗi dài nhất, tham lam theo đầu phải
# Quy ước: khoảng đóng [đầu, cuối], hai khoảng chỉ chạm nhau ([1,2] và [2,3]) KHÔNG tính là chồng
# Chạy: python3 erase.py
import math
import time


# Chồng nhau khi mỗi khoảng bắt đầu trước khi khoảng kia kết thúc (dấu <, nên chạm nhau không tính)
def overlap(a, b):
    return a[0] < b[1] and b[0] < a[1]


# Vét cạn: thử mọi tập con, giữ tập lớn nhất không có cặp nào chồng nhau
def erase_brute(iv):
    n = len(iv)
    best = 0
    for mask in range(1 << n):
        pick = [iv[i] for i in range(n) if mask >> i & 1]
        fine = all(not overlap(pick[i], pick[j]) for i in range(len(pick)) for j in range(i + 1, len(pick)))
        if fine:
            best = max(best, len(pick))
    return n - best


# DP: sắp theo đầu trái, keep[i] = chuỗi dài nhất kết thúc ở khoảng i (giống LIS), O(n²)
def erase_dp(iv, counter=None):
    a = sorted(iv)
    n = len(a)
    keep = [1] * n
    best = 0
    for i in range(n):
        for j in range(i):
            if a[j][1] <= a[i][0]:  # j xong trước khi i bắt đầu
                keep[i] = max(keep[i], keep[j] + 1)
        if counter is not None:
            counter["steps"] += i
        best = max(best, keep[i])
    return n - best


# Cách chính: sắp theo đầu phải, giữ khoảng nào bắt đầu không sớm hơn đầu phải của khoảng vừa giữ
def erase_overlap_intervals(iv, counter=None):
    a = sorted(iv, key=lambda x: (x[1], x[0]))
    kept = 0
    last_end = -math.inf  # đầu phải của khoảng giữ gần nhất
    for s, e in a:
        if counter is not None:
            counter["steps"] += 1
        if s >= last_end:
            kept += 1  # kết thúc sớm nhất trong số còn chọn được: giữ
            last_end = e
    return len(a) - kept


# Biến thể tương đương: sắp theo đầu trái, gặp chồng thì bỏ khoảng có đầu phải lớn hơn
def erase_by_start(iv):
    a = sorted(iv)
    removed = 0
    prev_end = a[0][1]
    for s, e in a[1:]:
        if s < prev_end:
            removed += 1
            prev_end = min(prev_end, e)  # giữ khoảng kết thúc sớm hơn
        else:
            prev_end = e
    return removed


# Bản sai 1: sắp theo đầu trái, gặp chồng thì luôn giữ khoảng đến trước
def erase_keep_first(iv):
    a = sorted(iv)
    removed = 0
    prev_end = a[0][1]
    for s, e in a[1:]:
        if s < prev_end:
            removed += 1
        else:
            prev_end = e
    return removed


# Bản sai 2: giữ khoảng ngắn nhất trước, miễn không chồng khoảng nào đã giữ
def erase_shortest(iv):
    a = sorted(iv, key=lambda x: (x[1] - x[0], x[0]))
    kept = []
    for x in a:
        if all(not overlap(k, x) for k in kept):
            kept.append(x)
    return len(a) - len(kept)


cases = [
    ([[1, 2]], 0),
    ([[1, 3], [3, 5]], 0),
    ([[5, 8], [5, 8], [5, 8], [5, 8]], 3),
    ([[1, 10], [2, 3], [4, 5]], 1),
    ([[1, 5], [4, 7], [6, 10]], 1),
    ([[0, 2], [1, 3], [2, 4], [3, 5]], 2),
    ([[-5, -1], [-3, 2], [0, 4]], 1),
    ([[1, 100], [10, 20], [30, 40], [50, 60]], 1),
    ([[7, 9], [1, 3], [2, 8], [3, 6]], 1),
]
ok = 0
for iv, want in cases:
    got = [erase_brute(iv), erase_dp(iv), erase_overlap_intervals(iv), erase_by_start(iv)]
    if all(x == want for x in got):
        ok += 1
    else:
        print("sai ở", iv, got)
print(f"{ok}/{len(cases)} ca đúng")

# Đối chiếu: mọi dãy 1–4 khoảng có hai đầu trong 0..5 (15 khoảng khác nhau)
pool = [[s, e] for s in range(6) for e in range(s + 1, 6)]
total = good = wrong_first = wrong_short = 0


def walk(cur):
    global total, good, wrong_first, wrong_short
    if cur:
        total += 1
        b = erase_brute(cur)
        if b == erase_dp(cur) == erase_overlap_intervals(cur) == erase_by_start(cur):
            good += 1
        if b != erase_keep_first(cur):
            wrong_first += 1
        if b != erase_shortest(cur):
            wrong_short += 1
    if len(cur) == 4:
        return
    for p in pool:
        walk(cur + [p])


walk([])
print(f"{good}/{total} ca đúng (đối chiếu vét cạn)")
print(f"Sắp theo đầu trái, giữ khoảng đến trước: sai {wrong_first}/{total} ca")
print(f"Giữ khoảng ngắn nhất trước: sai {wrong_short}/{total} ca")

# Đo: n = 10000 khoảng dựng theo công thức cố định
n = 10000
big = []
for i in range(n):
    s = (i * 37) % 10007
    big.append([s, s + 1 + (i * 13) % 50])
dc = {"steps": 0}
t0 = time.perf_counter()
d = erase_dp(big, dc)
dp_ms = (time.perf_counter() - t0) * 1000
gc = {"steps": 0}
t0 = time.perf_counter()
g = erase_overlap_intervals(big, gc)
greedy_ms = (time.perf_counter() - t0) * 1000
print(
    f"n = {n}, bỏ {g} khoảng ({'khớp' if d == g else 'lệch'}): "
    f"DP {dc['steps']} bước ({dp_ms:.1f} ms), tham lam {gc['steps']} bước ({greedy_ms:.2f} ms)"
)
