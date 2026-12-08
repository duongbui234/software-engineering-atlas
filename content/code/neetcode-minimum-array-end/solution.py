# LeetCode 3133: Minimum Array End. Chạy: python3 solution.py

# BEGIN SOLUTION
# Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
def min_end_scan(n: int, x: int) -> int:
    cur = x
    for _ in range(n - 1):
        cur += 1
        while cur & x != x:
            cur += 1
    return cur


# Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
def min_end_jump(n: int, x: int) -> int:
    cur = x
    for _ in range(n - 1):
        cur = (cur + 1) | x
    return cur


# Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
# Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
def min_end(n: int, x: int) -> int:
    rest = n - 1
    result = x
    bit = 1
    while rest:
        if result & bit == 0:
            if rest & 1:
                result |= bit
            rest >>= 1
        bit <<= 1
    return result
# END SOLUTION


cases = [
    (3, 4, 6),
    (2, 7, 15),
    (1, 5, 5),
    (1, 1, 1),
    (5, 1, 9),
    (4, 2, 7),
    (100, 67108863, 6710886399),
    (100000000, 100000000, 409632367103),
]
ok = 0
for n, x, expected in cases:
    got = [min_end(n, x)]
    if n * x <= 10**6:  # dò từng số chỉ chạy trên ca nhỏ
        got += [min_end_scan(n, x), min_end_jump(n, x)]
    if all(v == expected for v in got):
        ok += 1
    else:
        print(f"sai ở ({n}, {x}): {got}")

# Ca 9: 300 cặp ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
seed = 2024


def rand(m: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


agree = True
for _ in range(300):
    n, x = 1 + rand(60), 1 + rand(300)
    a = min_end_scan(n, x)
    if min_end_jump(n, x) != a or min_end(n, x) != a:
        agree = False
        print(f"lệch ở ({n}, {x})")
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
