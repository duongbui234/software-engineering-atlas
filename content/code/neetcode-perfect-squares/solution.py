import math
import time


# Cách 0 (sai): lấy số chính phương lớn nhất còn vừa. Dùng để thấy vì sao cần DP.
def greedy(n):
    count = 0
    while n > 0:
        n -= math.isqrt(n) ** 2
        count += 1
    return count


# Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
def num_squares_dp(n):
    best = [0] + [math.inf] * n
    for i in range(1, n + 1):
        k = 1
        while k * k <= i:
            best[i] = min(best[i], best[i - k * k] + 1)
            k += 1
    return best[n]


# Cách 2: BFS trên phần còn thiếu. Tầng thứ d là các số còn lại sau d số chính phương.
def num_squares_bfs(n):
    seen = {n}
    level = [n]
    depth = 0
    while True:
        depth += 1
        nxt = []
        for rest in level:
            k = 1
            while k * k <= rest:
                left = rest - k * k
                if left == 0:
                    return depth
                if left not in seen:
                    seen.add(left)
                    nxt.append(left)
                k += 1
        level = nxt


# Cách 3: toán. Lagrange: mọi số là tổng tối đa 4 số chính phương.
# Legendre: cần đúng 4 khi và chỉ khi n = 4^a (8b + 7).
def is_square(x):
    r = math.isqrt(x)
    return r * r == x


def num_squares_math(n):
    if is_square(n):
        return 1
    m = n
    while m % 4 == 0:
        m //= 4
    if m % 8 == 7:
        return 4
    k = 1
    while k * k <= n:
        if is_square(n - k * k):
            return 2
        k += 1
    return 3


cases = [(1, 1), (2, 2), (3, 3), (4, 1), (7, 4), (12, 3), (13, 2),
         (43, 3), (9999, 4), (10000, 1), (9975, 4), (7168, 4)]
ok = 0
for n, expected in cases:
    assert num_squares_dp(n) == expected
    assert num_squares_bfs(n) == expected
    assert num_squares_math(n) == expected
    ok += 1
# Ca cuối: cách toán khớp với một bảng DP dùng chung cho mọi n từ 1 đến 10 000.
table = [0] + [math.inf] * 10000
for i in range(1, 10001):
    k = 1
    while k * k <= i:
        table[i] = min(table[i], table[i - k * k] + 1)
        k += 1
assert all(num_squares_math(n) == table[n] for n in range(1, 10001))
assert greedy(12) == 4 and table[12] == 3
ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")

t0 = time.perf_counter()
num_squares_dp(9999)
t1 = time.perf_counter()
num_squares_math(9999)
t2 = time.perf_counter()
print(f"n = 9999: DP {(t1 - t0) * 1000:.0f} ms, toán {(t2 - t1) * 1000:.3f} ms")
