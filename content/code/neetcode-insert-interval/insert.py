# Insert Interval (LeetCode 57): thêm rồi sắp lại, quét một lượt ba pha, tìm nhị phân cửa sổ chồng
# Chạy: python3 insert.py
# Quy ước: khoảng đóng [start, end]; hai khoảng chồng nhau khi có chung ít nhất một điểm
import time
from functools import cmp_to_key


# Cách 1: thêm khoảng mới vào cuối, sắp lại theo đầu trái, rồi gộp như Merge Intervals
def insert_resort(intervals, nw, c=None):
    c = c if c is not None else {"cmp": 0, "copy": 0}

    def by_start(a, b):
        c["cmp"] += 1
        return a[0] - b[0]

    all_ivs = sorted(intervals + [nw], key=cmp_to_key(by_start))
    out = []
    for s, e in all_ivs:
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)  # chạm một điểm cũng là chồng
        else:
            out.append([s, e])
    return out


# Cách chính: một lượt, ba pha (trước, chồng, sau)
def insert(intervals, nw, c=None):
    c = c if c is not None else {"cmp": 0, "copy": 0}
    out = []
    n = len(intervals)
    i = 0
    s, e = nw
    # Pha 1: kết thúc trước khi khoảng mới bắt đầu, không chạm: chép nguyên
    while i < n and intervals[i][1] < s:
        out.append(intervals[i])
        i += 1
        c["cmp"] += 1
    # Pha 2: bắt đầu không muộn hơn e, tức có chung điểm: nuốt vào bằng min/max
    while i < n and intervals[i][0] <= e:
        s = min(s, intervals[i][0])
        e = max(e, intervals[i][1])
        i += 1
        c["cmp"] += 1
    out.append([s, e])
    # Pha 3: bắt đầu sau e, nằm hẳn bên phải: chép nguyên
    while i < n:
        out.append(intervals[i])
        i += 1
        c["cmp"] += 1
    return out


# Cách 3: tìm nhị phân hai mép cửa sổ chồng; vẫn O(n) vì phải chép phần còn lại ra mảng mới
def insert_binary(intervals, nw, c=None):
    c = c if c is not None else {"cmp": 0, "copy": 0}
    n = len(intervals)
    # left: khoảng đầu tiên có end >= start mới (end tăng dần vì các khoảng rời nhau và đã sắp)
    lo, hi = 0, n
    while lo < hi:
        mid = (lo + hi) // 2
        c["cmp"] += 1
        if intervals[mid][1] < nw[0]:
            lo = mid + 1
        else:
            hi = mid
    left = lo
    # right: khoảng đầu tiên có start > end mới
    hi = n
    while lo < hi:
        mid = (lo + hi) // 2
        c["cmp"] += 1
        if intervals[mid][0] <= nw[1]:
            lo = mid + 1
        else:
            hi = mid
    right = lo
    s, e = nw
    if left < right:
        s = min(s, intervals[left][0])
        e = max(e, intervals[right - 1][1])
    out = intervals[:left] + [[s, e]] + intervals[right:]
    c["copy"] += n - (right - left)
    return out


# Bản sai: so sánh chặt ở cả hai pha, nên hai khoảng chỉ chạm nhau một điểm không được gộp
def insert_strict(intervals, nw):
    out = []
    n = len(intervals)
    i = 0
    s, e = nw
    while i < n and intervals[i][1] <= s:
        out.append(intervals[i])
        i += 1
    while i < n and intervals[i][0] < e:
        s = min(s, intervals[i][0])
        e = max(e, intervals[i][1])
        i += 1
    out.append([s, e])
    out.extend(intervals[i:])
    return out


# Trọng tài: tô từng điểm trên trục số nhân đôi (ô 2x là điểm x, ô 2x+1 là đoạn giữa x và x+1)
def referee(intervals, nw):
    all_ivs = intervals + [nw]
    mx = max(e for _, e in all_ivs)
    cov = [False] * (2 * mx + 2)
    for s, e in all_ivs:
        for x in range(2 * s, 2 * e + 1):
            cov[x] = True
    out = []
    for x in range(len(cov)):
        if cov[x] and (x == 0 or not cov[x - 1]):
            y = x
            while cov[y + 1]:
                y += 1
            out.append([x // 2, y // 2])
    return out


def same(a, b):
    return [list(x) for x in a] == [list(x) for x in b]


cases = [
    ([], [4, 7], [[4, 7]]),  # danh sách rỗng
    ([[5, 6]], [1, 2], [[1, 2], [5, 6]]),  # trước tất cả
    ([[1, 2]], [5, 6], [[1, 2], [5, 6]]),  # sau tất cả
    ([[2, 3], [5, 6], [8, 9]], [1, 10], [[1, 10]]),  # phủ tất cả
    ([[1, 3], [6, 8]], [3, 6], [[1, 8]]),  # chạm đầu mút ở cả hai bên
    ([[1, 2], [7, 9]], [4, 5], [[1, 2], [4, 5], [7, 9]]),  # lọt vào khe
    ([[1, 4], [6, 7], [9, 12]], [5, 10], [[1, 4], [5, 12]]),  # nuốt hai khoảng
    ([[2, 5]], [3, 4], [[2, 5]]),  # nằm gọn bên trong
    ([[1, 1], [3, 3]], [2, 2], [[1, 1], [2, 2], [3, 3]]),  # số nguyên kề nhau vẫn không chồng
]
ok = 0
for ivs, nw, want in cases:
    got = [insert_resort(ivs, nw), insert(ivs, nw), insert_binary(ivs, nw), referee(ivs, nw)]
    if all(same(x, want) for x in got):
        ok += 1
    else:
        print("sai ở", ivs, nw, got)
print(f"{ok}/{len(cases)} ca đúng")

# Đối chiếu: 20000 bộ ngẫu nhiên (MINSTD, hạt giống 1, giống hệt ở cả bảy ngôn ngữ)
seed = 1


def rnd(m):
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


def gen():
    k = rnd(6)
    ivs = []
    pos = rnd(3)
    for _ in range(k):
        s = pos
        e = s + rnd(3)
        ivs.append([s, e])
        pos = e + 1 + rnd(3)
    s = rnd(18)
    return ivs, [s, s + rnd(6)]


trials = 20000
good = 0
wrong = 0
for _ in range(trials):
    ivs, nw = gen()
    want = referee(ivs, nw)
    if same(insert_resort(ivs, nw), want) and same(insert(ivs, nw), want) and same(insert_binary(ivs, nw), want):
        good += 1
    if not same(insert_strict(ivs, nw), want):
        wrong += 1
print(f"{good}/{trials} ca đúng (đối chiếu trọng tài)")
print(f"So sánh chặt (chạm một điểm không gộp): sai {wrong}/{trials} ca")

# Đo: n = 200000 khoảng [3i, 3i+1], khoảng mới phủ 40000 khoảng ở giữa
n = 200000
big = [[3 * i, 3 * i + 1] for i in range(n)]
nw = [3 * 80000 + 2, 3 * 120000]
c1 = {"cmp": 0, "copy": 0}
t0 = time.perf_counter()
r1 = insert_resort(big, nw, c1)
ms1 = (time.perf_counter() - t0) * 1000
c2 = {"cmp": 0, "copy": 0}
t0 = time.perf_counter()
r2 = insert(big, nw, c2)
ms2 = (time.perf_counter() - t0) * 1000
c3 = {"cmp": 0, "copy": 0}
t0 = time.perf_counter()
r3 = insert_binary(big, nw, c3)
ms3 = (time.perf_counter() - t0) * 1000
match = "khớp" if same(r1, r2) and same(r2, r3) else "lệch"
print(f"n = {n}, {len(r2)} khoảng ({match}): sắp lại {c1['cmp']} lần so sánh ({ms1:.1f} ms), một lượt {c2['cmp']} bước ({ms2:.1f} ms), nhị phân {c3['cmp']} lần dò + {c3['copy']} lần chép ({ms3:.1f} ms)")
