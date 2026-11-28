# Merge Intervals (LeetCode 56): vét cạn gộp từng cặp, sắp theo đầu trái rồi quét, đếm theo đầu trái
# Chạy: python3 merge.py
import time


def overlap(x, y):
    # Khoảng đóng [a, b] và [c, d] chồng nhau khi a <= d và c <= b (chạm nhau ở một đầu cũng tính)
    return x[0] <= y[1] and y[0] <= x[1]


# Vét cạn: còn cặp nào chồng nhau thì gộp cặp đó rồi quét lại từ đầu, O(n³) trường hợp xấu
def merge_brute(intervals, counter=None):
    items = [[a, b] for a, b in intervals]
    steps = 0
    changed = True
    while changed:
        changed = False
        for i in range(len(items)):
            for j in range(i + 1, len(items)):
                steps += 1
                if overlap(items[i], items[j]):
                    items[i] = [min(items[i][0], items[j][0]), max(items[i][1], items[j][1])]
                    del items[j]
                    changed = True
                    break
            if changed:
                break
    if counter is not None:
        counter["steps"] += steps
    return sorted(items)


# Cách chính: sắp theo đầu trái, mỗi khoảng chỉ cần so với khoảng vừa gộp cuối cùng
def merge(intervals):
    ordered = sorted(intervals, key=lambda iv: iv[0])
    out = [[ordered[0][0], ordered[0][1]]]  # chép ra, không sửa list của đầu vào
    for start, end in ordered[1:]:
        last = out[-1]
        if start <= last[1]:
            last[1] = max(last[1], end)  # khoảng sau có thể nằm gọn trong khoảng trước
        else:
            out.append([start, end])  # có khe hở: khoảng đang gộp đã xong
    return out


# Đếm theo đầu trái: far[v] = đầu phải xa nhất của các khoảng bắt đầu ở v, O(n + V)
def merge_bucket(intervals):
    max_v = max(e for _, e in intervals)
    far = [-1] * (max_v + 1)
    for s, e in intervals:
        if e > far[s]:
            far[s] = e
    out = []
    for v in range(max_v + 1):
        if far[v] < 0:
            continue
        if out and v <= out[-1][1]:
            out[-1][1] = max(out[-1][1], far[v])
        else:
            out.append([v, far[v]])
    return out


# Bản sai 1: không sắp xếp, vẫn chỉ so với khoảng cuối
def merge_no_sort(intervals):
    out = [[intervals[0][0], intervals[0][1]]]
    for start, end in intervals[1:]:
        last = out[-1]
        if start <= last[1] and last[0] <= end:
            last[0] = min(last[0], start)
            last[1] = max(last[1], end)
        else:
            out.append([start, end])
    return sorted(out)


# Bản sai 2: bỏ max, gán thẳng end của khoảng sau
def merge_no_max(intervals):
    ordered = sorted(intervals, key=lambda iv: iv[0])
    out = [[ordered[0][0], ordered[0][1]]]
    for start, end in ordered[1:]:
        if start <= out[-1][1]:
            out[-1][1] = end
        else:
            out.append([start, end])
    return out


# Bản sai 3: so bằng <, hai khoảng chỉ chạm nhau ở một đầu không được gộp
def merge_strict(intervals):
    ordered = sorted(intervals, key=lambda iv: iv[0])
    out = [[ordered[0][0], ordered[0][1]]]
    for start, end in ordered[1:]:
        if start < out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out


cases = [
    ([[5, 5]], [[5, 5]]),
    ([[1, 2], [3, 4]], [[1, 2], [3, 4]]),
    ([[2, 5], [5, 9]], [[2, 9]]),
    ([[1, 10], [2, 3], [4, 5]], [[1, 10]]),
    ([[6, 8], [1, 3], [2, 4]], [[1, 4], [6, 8]]),
    ([[3, 3], [3, 3]], [[3, 3]]),
    ([[0, 0], [1, 1]], [[0, 0], [1, 1]]),
    ([[1, 3], [7, 9], [2, 8]], [[1, 9]]),
    ([[0, 10000], [5000, 5000]], [[0, 10000]]),
    ([[4, 6], [1, 2], [9, 12], [5, 7], [11, 11]], [[1, 2], [4, 7], [9, 12]]),
]
ok = 0
for given, want in cases:
    got = [merge_brute(given), merge(given), merge_bucket(given)]
    if all(g == want for g in got):
        ok += 1
    else:
        print("sai ở", given, got)
print(f"{ok}/{len(cases)} ca đúng")

# Đối chiếu: mọi danh sách 1–4 khoảng [s, e] với 0 <= s <= e <= 3
pool = [[s, e] for s in range(4) for e in range(s, 4)]
total = 0
good = 0
wrong = [0, 0, 0]


def walk(items):
    global total, good
    if items:
        total += 1
        b = merge_brute(items)
        if b == merge(items) and b == merge_bucket(items):
            good += 1
        for k, f in enumerate((merge_no_sort, merge_no_max, merge_strict)):
            if f(items) != b:
                wrong[k] += 1
    if len(items) == 4:
        return
    for iv in pool:
        walk(items + [iv])


walk([])
print(f"{good}/{total} ca đúng (đối chiếu vét cạn)")
print(f"Không sắp xếp: sai {wrong[0]}/{total} ca")
print(f"Bỏ max (gán end của khoảng sau): sai {wrong[1]}/{total} ca")
print(f"So bằng < (khoảng chạm nhau không gộp): sai {wrong[2]}/{total} ca")

# Đo: n = 5000 khoảng rời [2k, 2k + 1], xáo theo k = i * 2003 mod 5000
n = 5000
big = []
for i in range(n):
    k = (i * 2003) % n
    big.append([2 * k, 2 * k + 1])
bc = {"steps": 0}
t0 = time.perf_counter()
b = merge_brute(big, bc)
brute_ms = (time.perf_counter() - t0) * 1000
t0 = time.perf_counter()
m = merge(big)
sort_ms = (time.perf_counter() - t0) * 1000
t0 = time.perf_counter()
k = merge_bucket(big)
bucket_ms = (time.perf_counter() - t0) * 1000
match = "khớp" if b == m and b == k else "lệch"
print(
    f"n = {n}, {len(m)} khoảng ({match}): vét cạn {bc['steps']} lần so cặp ({brute_ms:.1f} ms), "
    f"sắp + quét {sort_ms:.2f} ms, đếm theo đầu trái {bucket_ms:.2f} ms"
)
