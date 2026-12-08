# LeetCode 135: Candy. Chạy: python3 solution.py

# BEGIN SOLUTION
# Cách 1: vét cạn. Bắt đầu mỗi em 1 kẹo, quét trái sang phải và sửa mọi chỗ sai
# cho tới khi một lượt quét không đổi gì. Mỗi lượt chỉ nâng lên mức tối thiểu.
def candy_brute(ratings: list[int]) -> int:
    n = len(ratings)
    c = [1] * n
    changed = True
    while changed:
        changed = False
        for i in range(n):
            if i > 0 and ratings[i] > ratings[i - 1] and c[i] <= c[i - 1]:
                c[i] = c[i - 1] + 1
                changed = True
            if i < n - 1 and ratings[i] > ratings[i + 1] and c[i] <= c[i + 1]:
                c[i] = c[i + 1] + 1
                changed = True
    return sum(c)


# Cách 2: hai lượt. Lượt trái → phải lo luật với hàng xóm trái,
# lượt phải → trái lo luật với hàng xóm phải, giữ max của hai đòi hỏi.
def candy(ratings: list[int]) -> int:
    n = len(ratings)
    c = [1] * n
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            c[i] = c[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if ratings[i] > ratings[i + 1]:
            c[i] = max(c[i], c[i + 1] + 1)
    return sum(c)


# Cách 3: một lượt, O(1) bộ nhớ. Đếm độ dài dốc lên (up) và dốc xuống (down);
# peak nhớ độ cao đỉnh, để biết khi nào dốc xuống dài tới mức phải nâng đỉnh.
def candy_one_pass(ratings: list[int]) -> int:
    n = len(ratings)
    if n == 0:
        return 0
    total, up, down, peak = 1, 0, 0, 0
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            up += 1
            peak, down = up, 0
            total += 1 + up
        elif ratings[i] == ratings[i - 1]:
            up = down = peak = 0
            total += 1
        else:
            up = 0
            down += 1
            # cả dốc xuống được nâng thêm 1; đỉnh chỉ phải nâng khi down vượt peak
            total += 1 + down - (1 if peak >= down else 0)
    return total
# END SOLUTION


# ---- kiểm tra
cases = [
    ([7], 1),
    ([2, 2], 2),
    ([1, 3, 2], 4),
    ([5, 4, 3, 2, 1], 15),
    ([1, 2, 3, 4, 5], 15),
    ([1, 3, 4, 5, 2], 11),
    ([4, 2, 6, 6, 1], 8),
    ([1, 6, 10, 8, 7, 3, 2], 18),
]
ok = 0
for r, expected in cases:
    got = [candy_brute(r), candy(r), candy_one_pass(r)]
    if all(v == expected for v in got):
        ok += 1
    else:
        print(f"sai ở {r}: {got}")
# Ca 9: 300 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
seed = 2024


def rand(m: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


agree = True
for _ in range(300):
    length = 1 + rand(12)
    r = [rand(5) for _ in range(length)]
    a = candy_brute(r)
    if candy(r) != a or candy_one_pass(r) != a:
        agree = False
        print(f"lệch ở {r}")
ok += agree
print(f"{ok}/{len(cases) + 1} ca đúng")
