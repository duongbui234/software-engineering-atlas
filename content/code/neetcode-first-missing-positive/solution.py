# LeetCode 41: First Missing Positive. Chạy: python3 solution.py
# BEGIN SOLUTION
# Cách 1: sắp xếp rồi đếm lên. `want` là số dương nhỏ nhất chưa gặp;
# gặp đúng `want` thì tăng, số trùng hoặc số khác thì bỏ qua.
def first_missing_sort(nums: list[int]) -> int:
    want = 1
    for v in sorted(nums):
        if v == want:
            want += 1
    return want


# Cách 2: tập băm. Bỏ hết số vào set rồi hỏi 1, 2, 3… tới n + 1.
def first_missing_set(nums: list[int]) -> int:
    seen = set(nums)
    want = 1
    while want in seen:
        want += 1
    return want


# Cách 3: đặt mỗi số v vào ô v − 1 (cyclic sort), O(n) thời gian, O(1) bộ nhớ phụ.
# Điều kiện dừng phải so với ô đích, không so với chỉ số i: nếu ô đích đã giữ đúng v
# (số trùng) mà vẫn đổi chỗ thì vòng while quay mãi.
def first_missing_positive(nums: list[int]) -> int:
    n = len(nums)
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            j = nums[i] - 1  # tính j trước; viết nums[i], nums[nums[i]-1] = … sẽ gán sai ô
            nums[i], nums[j] = nums[j], nums[i]
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1
    return n + 1


# Cách 4: đánh dấu bằng dấu âm. Đổi mọi số ngoài [1, n] thành n + 1,
# rồi với mỗi v trong [1, n], làm âm ô v − 1. Ô dương đầu tiên là số thiếu.
def first_missing_sign(nums: list[int]) -> int:
    n = len(nums)
    for i in range(n):
        if nums[i] <= 0 or nums[i] > n:
            nums[i] = n + 1
    for i in range(n):
        v = abs(nums[i])
        if v <= n:
            nums[v - 1] = -abs(nums[v - 1])
    for i in range(n):
        if nums[i] > 0:
            return i + 1
    return n + 1
# END SOLUTION


# ---- kiểm tra
cases = [
    ([1, 2, 0], 3),
    ([3, 4, -1, 1], 2),
    ([7, 8, 9, 11, 12], 1),
    ([1], 2),
    ([2], 1),
    ([1, 1], 2),
    ([2, 2, 2, 1], 3),
    ([-5, -3, 0], 1),
    ([5, 4, 3, 2, 1], 6),
    ([2147483647, -2147483648, 1], 2),
]
fns = [first_missing_sort, first_missing_set, first_missing_positive, first_missing_sign]
ok = 0
for nums, expected in cases:
    got = [f(list(nums)) for f in fns]
    if all(g == expected for g in got):
        ok += 1
    else:
        print(f"sai ở {nums}: {got}")

# Ca 11: 500 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), bốn cách khớp nhau.
seed = 2024


def rand(m: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


agree = True
for _ in range(500):
    n = 1 + rand(12)
    nums = [rand(16) - 3 for _ in range(n)]
    got = [f(list(nums)) for f in fns]
    if any(g != got[0] for g in got):
        agree = False
        print(f"lệch ở {nums}: {got}")
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
