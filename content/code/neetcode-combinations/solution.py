# LeetCode 77: Combinations. Chạy: python3 solution.py
from math import comb


# BEGIN SOLUTION
# Cách 1: mặt nạ bit. Duyệt mọi tập con của 1..n, giữ tập có đúng k phần tử.
def combine_bitmask(n: int, k: int) -> list[list[int]]:
    result = []
    for mask in range(1 << n):
        pick = [j + 1 for j in range(n) if mask & (1 << j)]
        if len(pick) == k:
            result.append(pick)
    return result


# Cách 2: quay lui. Ghi khi path đủ k số; nhánh con bắt đầu từ i + 1.
def combine_basic(n: int, k: int) -> list[list[int]]:
    result = []
    path = []

    def walk(start: int) -> None:
        if len(path) == k:
            result.append(path[:])  # chép, vì path còn bị sửa tiếp
            return
        for i in range(start, n + 1):
            path.append(i)  # chọn
            walk(i + 1)     # đi sâu
            path.pop()      # gỡ lựa chọn

    walk(1)
    return result


# Cách 3: quay lui có cắt nhánh. Còn thiếu need = k - len(path) số,
# nên số đầu tiên chọn ở tầng này không được lớn hơn n - need + 1.
def combine(n: int, k: int) -> list[list[int]]:
    result = []
    path = []

    def walk(start: int) -> None:
        need = k - len(path)
        if need == 0:
            result.append(path[:])
            return
        for i in range(start, n - need + 2):  # range không lấy đầu mút phải, nên + 2
            path.append(i)
            walk(i + 1)
            path.pop()

    walk(1)
    return result
# END SOLUTION


# ---- kiểm tra
def key(combos):
    return sorted(tuple(c) for c in combos)


cases = [
    (4, 2, [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]),
    (1, 1, [[1]]),
    (5, 5, [[1, 2, 3, 4, 5]]),
    (4, 1, [[1], [2], [3], [4]]),
    (5, 3, [[1, 2, 3], [1, 2, 4], [1, 2, 5], [1, 3, 4], [1, 3, 5], [1, 4, 5], [2, 3, 4], [2, 3, 5], [2, 4, 5], [3, 4, 5]]),
]
ok = 0
for n, k, expected in cases:
    want = key(expected)
    if all(key(g) == want for g in (combine_bitmask(n, k), combine_basic(n, k), combine(n, k))):
        ok += 1
    else:
        print(f"sai ở n={n}, k={k}")
# Ca 6: n = 20, k = 10. Đúng C(20, 10) = 184756 tổ hợp, mỗi tổ hợp tăng dần, không trùng.
every = combine(20, 10)
increasing = all(len(c) == 10 and all(c[i - 1] < c[i] for i in range(1, 10)) for c in every)
if len(every) == 184756 and len(set(map(tuple, every))) == 184756 and increasing and len(combine_basic(20, 10)) == 184756:
    ok += 1
else:
    print("sai ở n=20, k=10")
# Ca 7: ba cách khớp nhau với mọi 1 ≤ k ≤ n ≤ 10, và số tổ hợp bằng C(n, k).
agree = True
for n in range(1, 11):
    for k in range(1, n + 1):
        a = combine(n, k)
        if len(a) != comb(n, k) or key(combine_basic(n, k)) != key(a) or key(combine_bitmask(n, k)) != key(a):
            agree = False
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 2} ca đúng")
