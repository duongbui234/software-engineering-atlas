# LeetCode 1140. Stone Game II: đệ quy trên trạng thái (i, M), nhớ kết quả, và bảng tính từ cuối.
# Chạy: python3 solution.py
from functools import lru_cache

# BEGIN SOLUTION
# suffix[i] = tổng số đá từ đống i tới hết. Người đang đi ở vị trí i, khi đối thủ
# chơi tối ưu, lấy được suffix[i] trừ đi phần tốt nhất mà đối thủ lấy từ chỗ còn lại.
def suffix_sums(piles):
    suffix = [0] * (len(piles) + 1)
    for i in range(len(piles) - 1, -1, -1):
        suffix[i] = suffix[i + 1] + piles[i]
    return suffix


# Cách 1, đệ quy thuần: thử mọi X từ 1 tới 2M, không nhớ gì. Số lần gọi tăng theo hàm mũ.
def stones_naive(piles):
    n = len(piles)
    suffix = suffix_sums(piles)

    def best(i, m):
        if i + 2 * m >= n:  # lấy hết phần còn lại được thì lấy hết
            return suffix[i]
        return max(suffix[i] - best(i + x, max(m, x)) for x in range(1, 2 * m + 1))

    return best(0, 1)


# Cách 2, đệ quy có nhớ: trạng thái (i, M) chỉ có n · n giá trị vì i + 2M ≥ n thì lấy hết được.
# lru_cache đặt trên hàm lồng nên mỗi lần gọi stones_memo có bộ nhớ đệm riêng.
# O(n²) trạng thái, mỗi trạng thái thử tới 2M lựa chọn: O(n³) thời gian, O(n²) bộ nhớ.
def stones_memo(piles):
    n = len(piles)
    suffix = suffix_sums(piles)

    @lru_cache(maxsize=None)
    def best(i, m):
        if i + 2 * m >= n:
            return suffix[i]
        return max(suffix[i] - best(i + x, max(m, x)) for x in range(1, 2 * m + 1))

    return best(0, 1)


# Cách 3, bảng tính từ cuối: dp[i][m] chỉ cần các dp[j][·] với j > i, nên đi i từ n - 1 về 0.
# Không đệ quy. O(n³) thời gian, O(n²) bộ nhớ.
def stones_table(piles):
    n = len(piles)
    suffix = suffix_sums(piles)
    dp = [[0] * (n + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for m in range(1, n + 1):
            if i + 2 * m >= n:
                dp[i][m] = suffix[i]
                continue
            dp[i][m] = max(suffix[i] - dp[i + x][max(m, x)] for x in range(1, 2 * m + 1))
    return dp[0][1]


# Cách 4, viết theo hiệu điểm: diff(i, M) = lợi thế của người đang đi so với đối thủ.
# Alice lấy (tổng + hiệu) / 2. Cùng độ phức tạp, chỉ khác cách đặt câu hỏi.
def stones_by_diff(piles):
    n = len(piles)
    suffix = suffix_sums(piles)

    @lru_cache(maxsize=None)
    def diff(i, m):
        if i >= n:
            return 0
        return max(
            (suffix[i] - suffix[i + x]) - diff(i + x, max(m, x))
            for x in range(1, min(2 * m, n - i) + 1)
        )

    return (suffix[0] + diff(0, 1)) // 2
# END SOLUTION


ok = 0
total = 0


def check(cond):
    global ok, total
    total += 1
    if cond:
        ok += 1


def all_ways(p):
    return [stones_naive(p), stones_memo(p), stones_table(p), stones_by_diff(p)]


# Ca viết tay: số đá Alice lấy được, tính bằng tay.
hand = [
    ([1], 1),
    ([3, 1], 4),  # M = 1 cho phép lấy tới 2 đống: lấy hết
    ([1, 2, 3], 3),
    ([10, 1, 1, 10], 20),
    ([4, 6, 2, 8, 5], 14),
]
for p, want in hand:
    check(all(v == want for v in all_ways(p)))

seed = 1140


def rand(k):
    global seed
    seed = (seed * 48271) % 2147483647  # Park–Miller
    return seed % k


# Ca ngẫu nhiên nhỏ: bốn cách phải cùng kết quả.
for _ in range(10):
    good = True
    for _ in range(100):
        n = 1 + rand(12)
        p = [1 + rand(50) for _ in range(n)]
        v = all_ways(p)
        if any(x != v[0] for x in v):
            good = False
    check(good)

# Ca ngẫu nhiên lớn, tới 100 đống và 10^4 đá mỗi đống: ba cách có nhớ.
for _ in range(4):
    good = True
    for _ in range(10):
        n = 1 + rand(100)
        p = [1 + rand(10000) for _ in range(n)]
        a = stones_memo(p)
        if a != stones_table(p) or a != stones_by_diff(p):
            good = False
    check(good)

# Ba ca cuối: đệ quy thuần với đệ quy có nhớ trên 14, 16, 18 đống.
for n in (14, 16, 18):
    p = [1 + rand(10000) for _ in range(n)]
    check(stones_naive(p) == stones_memo(p))

print(f"{ok}/{total} ca đúng")
