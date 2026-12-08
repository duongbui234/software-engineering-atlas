# LeetCode 201: Bitwise AND of Numbers Range. Chạy: python3 solution.py

# BEGIN SOLUTION
# Cách 1: vét cạn. AND lần lượt mọi số từ left tới right, dừng sớm khi kết quả về 0.
def range_bitwise_and_brute(left: int, right: int) -> int:
    acc = left
    i = left
    while i != right and acc != 0:
        i += 1
        acc &= i
    return acc


# Cách 2: tiền tố chung. Dịch cả hai số sang phải tới khi bằng nhau,
# đếm số lần dịch, rồi dịch phần chung trở lại chỗ cũ.
def range_bitwise_and(left: int, right: int) -> int:
    shift = 0
    while left != right:
        left >>= 1
        right >>= 1
        shift += 1
    return left << shift


# Cách 3: xóa bit 1 thấp nhất của right cho tới khi right không còn lớn hơn left.
def range_bitwise_and_kernighan(left: int, right: int) -> int:
    while right > left:
        right &= right - 1
    return right
# END SOLUTION


MAX = 2147483647
cases = [
    (5, 7, 4),
    (0, 0, 0),
    (1, MAX, 0),
    (MAX, MAX, MAX),
    (12, 15, 12),
    (16, 31, 16),
    (6, 7, 6),
    (1073741824, MAX, 1073741824),
    (MAX - 2, MAX, MAX - 3),
]
ok = 0
for l, r, expected in cases:
    got = [range_bitwise_and(l, r), range_bitwise_and_kernighan(l, r)]
    if r - l < 2**20:  # vét cạn của Python chậm, chỉ chạy trên khoảng ngắn
        got.append(range_bitwise_and_brute(l, r))
    if all(v == expected for v in got):
        ok += 1
    else:
        print(f"sai ở ({l}, {r}): {got}")

# Ca 10: 300 khoảng ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
seed = 2024


def rand(m: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


agree = True
for _ in range(300):
    l = rand(5000)
    r = l + rand(3000)
    a = range_bitwise_and_brute(l, r)
    if range_bitwise_and(l, r) != a or range_bitwise_and_kernighan(l, r) != a:
        agree = False
        print(f"lệch ở ({l}, {r})")
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
