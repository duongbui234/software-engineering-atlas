# LeetCode 343: Integer Break. Chạy: python3 solution.py


# BEGIN SOLUTION
# Cách 1: vét cạn. Chọn mảnh đầu j, phần còn lại n-j giữ nguyên hoặc cắt tiếp.
def brute_force(n: int) -> int:
    best = 0
    for j in range(1, n):
        best = max(best, j * max(n - j, brute_force(n - j)))
    return best


# Cách 2: DP. dp[i] = tích lớn nhất khi cắt i thành ít nhất hai mảnh.
# Phần còn lại i-j được giữ nguyên (i-j) hoặc cắt tiếp (dp[i-j]).
def integer_break_dp(n: int) -> int:
    dp = [0] * (n + 1)
    for i in range(2, n + 1):
        for j in range(1, i):
            dp[i] = max(dp[i], j * max(i - j, dp[i - j]))
    return dp[n]


# Cách 3: toán. Chỉ dùng mảnh 2 và 3, càng nhiều 3 càng tốt, không quá hai mảnh 2.
def integer_break(n: int) -> int:
    if n <= 3:
        return n - 1  # bắt buộc cắt ít nhất một lần
    q, r = divmod(n, 3)
    if r == 0:
        return 3 ** q
    if r == 1:
        return 3 ** (q - 1) * 4  # đổi 3 + 1 thành 2 + 2
    return 3 ** q * 2
# END SOLUTION


# ---- kiểm tra
cases = [(2, 1), (3, 2), (4, 4), (8, 18), (10, 36), (58, 1549681956)]
ok = 0
for n, expected in cases:
    got = [integer_break_dp(n), integer_break(n)]
    if n <= 18:  # vét cạn Python chậm hơn Node nhiều lần
        got.append(brute_force(n))
    if all(v == expected for v in got):
        ok += 1
    else:
        print(f"sai ở n={n}: {got}")
# Ca 7: DP và công thức khớp nhau trên cả miền 2..58, vét cạn khớp tới 18.
agree = all(
    integer_break(n) == integer_break_dp(n) and (n > 18 or brute_force(n) == integer_break_dp(n))
    for n in range(2, 59)
)
ok += agree
print(f"{ok}/{len(cases) + 1} ca đúng")
