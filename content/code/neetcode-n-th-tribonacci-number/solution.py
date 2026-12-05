# LeetCode 1137: N-th Tribonacci Number. Chạy: python3 solution.py
from functools import lru_cache


# BEGIN SOLUTION
# Cách 1: vét cạn, gọi thẳng theo công thức. Số lời gọi tăng theo cấp số mũ.
def brute_force(n: int) -> int:
    if n == 0:
        return 0
    if n <= 2:
        return 1
    return brute_force(n - 1) + brute_force(n - 2) + brute_force(n - 3)


# Cách 2: memoization, mỗi n chỉ tính một lần.
@lru_cache(maxsize=None)
def memoized(n: int) -> int:
    if n == 0:
        return 0
    if n <= 2:
        return 1
    return memoized(n - 1) + memoized(n - 2) + memoized(n - 3)


# Cách 3: điền bảng từ dưới lên.
def tabulated(n: int) -> int:
    t = [0, 1, 1]
    for i in range(3, n + 1):
        t.append(t[i - 1] + t[i - 2] + t[i - 3])
    return t[n]


# Cách 4: giữ ba số gần nhất. O(n) thời gian, O(1) bộ nhớ.
def tribonacci(n: int) -> int:
    if n == 0:
        return 0
    a, b, c = 0, 1, 1  # T(i-3), T(i-2), T(i-1) trước lượt i
    for _ in range(3, n + 1):
        a, b, c = b, c, a + b + c  # vế phải tính xong mới gán
    return c
# END SOLUTION


# ---- kiểm tra
cases = [(0, 0), (1, 1), (2, 1), (4, 4), (25, 1389537), (37, 2082876103)]
ok = 0
for n, expected in cases:
    got = [memoized(n), tabulated(n), tribonacci(n)]
    if n <= 22:  # vét cạn Python chậm hơn Node nhiều lần
        got.append(brute_force(n))
    if all(v == expected for v in got):
        ok += 1
    else:
        print(f"sai ở n={n}: {got}")
# Ca 7: mọi cách khớp nhau trên toàn bộ miền 0..37 (vét cạn tới 20).
agree = all(
    memoized(n) == tabulated(n) == tribonacci(n) and (n > 20 or brute_force(n) == tribonacci(n))
    for n in range(38)
)
ok += agree
print(f"{ok}/{len(cases) + 1} ca đúng")
