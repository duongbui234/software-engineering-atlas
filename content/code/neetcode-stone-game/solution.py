# LeetCode 877. Stone Game: ba cách tính hiệu điểm, cộng lập luận chẵn lẻ.
# Chạy: python3 solution.py

# BEGIN SOLUTION
# Cách 1, minimax thuần: thử cả hai đầu ở mọi lượt, không nhớ gì. O(2^n).
# Hàm trả về hiệu điểm của người đang đi trên đoạn piles[l..r].
def diff_naive(piles, l=0, r=None):
    if r is None:
        r = len(piles) - 1
    if l > r:
        return 0
    take_left = piles[l] - diff_naive(piles, l + 1, r)
    take_right = piles[r] - diff_naive(piles, l, r - 1)
    return max(take_left, take_right)


# Cách 2, DP khoảng: dp[l][r] là hiệu điểm của người đi trước trên đoạn [l, r].
# Đoạn ngắn tính trước, đoạn dài dùng lại. O(n²) thời gian, O(n²) bộ nhớ.
def diff_table(piles):
    n = len(piles)
    dp = [[0] * n for _ in range(n)]
    for i in range(n):
        dp[i][i] = piles[i]
    for length in range(2, n + 1):
        for l in range(n - length + 1):
            r = l + length - 1
            dp[l][r] = max(piles[l] - dp[l + 1][r], piles[r] - dp[l][r - 1])
    return dp[0][n - 1]


# Cách 3, cùng công thức nhưng một hàng: khi xét độ dài length,
# dp[l] đang giữ đáp án cho đoạn [l, l + length - 2] và dp[l + 1] cho [l + 1, l + length - 1].
# O(n²) thời gian, O(n) bộ nhớ.
def diff_row(piles):
    n = len(piles)
    dp = piles[:]
    for length in range(2, n + 1):
        for l in range(n - length + 1):
            r = l + length - 1
            dp[l] = max(piles[l] - dp[l + 1], piles[r] - dp[l])
    return dp[0]


# Cách 4, chẵn lẻ: số đống chẵn và tổng lẻ thì người đi trước luôn thắng. O(1).
def stone_game(piles):
    return True
# END SOLUTION


ok = 0
total = 0


def check(cond):
    global ok, total
    total += 1
    if cond:
        ok += 1


# Ca viết tay: hiệu điểm mong đợi tính bằng tay.
hand = [
    ([1, 2], 1),
    ([3, 7, 2, 4], 6),
    ([2, 9, 4, 3], 6),
    ([3, 3], 0),  # tổng chẵn, ngoài đề: hai bên hòa, nên đề phải ép tổng lẻ
    ([1, 5, 1], -3),  # số đống lẻ, ngoài đề: người đi trước thua, lập luận chẵn lẻ không áp dụng
]
for piles, want in hand:
    check(diff_naive(piles) == want and diff_table(piles) == want and diff_row(piles) == want)

seed = 877


def rand(k):
    global seed
    seed = (seed * 48271) % 2147483647  # Park–Miller
    return seed % k


def random_piles(n, max_v):
    p = [1 + rand(max_v) for _ in range(n)]
    if sum(p) % 2 == 0:
        p[rand(n)] += 1  # ép tổng lẻ
    return p


# Ca ngẫu nhiên nhỏ: so ba cách với nhau, và kiểm hiệu điểm > 0 khi đúng điều kiện đề.
for _ in range(10):
    good = True
    for _ in range(100):
        n = 2 * (1 + rand(7))  # 2..14 đống
        p = random_piles(n, 20)
        d = diff_naive(p)
        if d != diff_table(p) or d != diff_row(p) or (d > 0) != stone_game(p):
            good = False
    check(good)

# Ca ngẫu nhiên lớn, tới 500 đống: chỉ so hai bản DP.
for _ in range(4):
    good = True
    for _ in range(20):
        n = 2 * (1 + rand(250))
        p = random_piles(n, 500)
        d = diff_table(p)
        if d != diff_row(p) or d <= 0:
            good = False
    check(good)

# Ba ca cuối: minimax thuần với DP một hàng trên 10, 12, 14 đống.
for n in (10, 12, 14):
    p = random_piles(n, 500)
    check(diff_naive(p) == diff_row(p))

print(f"{ok}/{total} ca đúng")
