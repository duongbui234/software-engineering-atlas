# BEGIN SOLUTION
# Cách 1: thử mọi dãy dấu. Viên đầu cố định dấu +, vì đảo hết dấu không đổi |tổng|.
def by_signs(stones: list[int]) -> int:
    best = float("inf")

    def go(i: int, total: int) -> None:
        nonlocal best
        if i == len(stones):
            best = min(best, abs(total))
            return
        go(i + 1, total + stones[i])
        go(i + 1, total - stones[i])

    go(1, stones[0])
    return int(best)


# Cách 2: ba lô 0/1. can[s] = có nhóm con nào tổng đúng s, với s ≤ ⌊S/2⌋.
def by_knapsack(stones: list[int]) -> int:
    total = sum(stones)
    half = total // 2
    can = [False] * (half + 1)
    can[0] = True
    for x in stones:
        for s in range(half, x - 1, -1):  # đi từ lớn xuống: mỗi viên chỉ dùng một lần
            if can[s - x]:
                can[s] = True
    best = max(s for s in range(half + 1) if can[s])
    return total - 2 * best


# Cách 3: int của Python dài tùy ý, nên dùng thẳng làm dãy bit.
def by_bitset(stones: list[int]) -> int:
    total = sum(stones)
    half = total // 2
    bits = 1
    for x in stones:
        bits |= bits << x
    low = bits & ((1 << (half + 1)) - 1)  # chỉ giữ các tổng ≤ half
    best = low.bit_length() - 1  # vị trí bit cao nhất
    return total - 2 * best
# END SOLUTION


# ---- kiểm tra
seed = 20491


def rnd(n: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % n


def random_stones(length: int) -> list[int]:
    return [1 + rnd(100) for _ in range(length)]


fixed = [
    ([1], 1),
    ([5, 5], 0),
    ([1, 2], 1),
    ([10, 4, 3], 3),
    ([7, 1, 1], 5),
    ([3, 3, 2, 2, 2], 0),
    ([99, 100, 1, 2, 3], 1),
    ([100] * 30, 0),
]
ok = n = 0
for stones, want in fixed:
    n += 1
    got = [by_knapsack(stones), by_bitset(stones)]
    if len(stones) <= 20:
        got.append(by_signs(stones))
    if all(g == want for g in got):
        ok += 1
    else:
        print("sai", stones, got, "mong", want)
# 300 mảng ngẫu nhiên n ≤ 16: cả ba cách phải trùng nhau
n += 1
agree = True
for _ in range(300):
    s = random_stones(1 + rnd(16))
    a = by_signs(s)
    if by_knapsack(s) != a or by_bitset(s) != a:
        agree = False
ok += agree
# 200 mảng ngẫu nhiên đủ 30 viên: ba lô và bit phải trùng nhau
n += 1
agree = True
for _ in range(200):
    s = random_stones(30)
    if by_knapsack(s) != by_bitset(s):
        agree = False
ok += agree
print(f"{ok}/{n} ca đúng")
