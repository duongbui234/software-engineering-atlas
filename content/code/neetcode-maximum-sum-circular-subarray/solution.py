# LeetCode 918: Maximum Sum Circular Subarray. Chạy: python3 solution.py
# BEGIN SOLUTION
# Cách 1: vét cạn. Thử mọi điểm đầu, kéo dài tối đa n phần tử, đi vòng bằng % n.
def brute_force(nums: list[int]) -> int:
    n = len(nums)
    best = float("-inf")
    for start in range(n):
        s = 0
        for length in range(1, n + 1):
            s += nums[(start + length - 1) % n]
            best = max(best, s)
    return best


# Cách 2: tiền tố + hậu tố. Đoạn vòng = một hậu tố [j..n-1] nối với một tiền tố [0..i], i < j.
def prefix_suffix(nums: list[int]) -> int:
    n = len(nums)
    run = best = nums[0]  # Kadane thường cho đoạn không vòng
    for x in nums[1:]:
        run = x if run < 0 else run + x
        best = max(best, run)
    left_max = [0] * n  # left_max[i] = tổng tiền tố lớn nhất trong nums[0..i]
    prefix = nums[0]
    left_max[0] = prefix
    for i in range(1, n):
        prefix += nums[i]
        left_max[i] = max(left_max[i - 1], prefix)
    suffix = 0
    for j in range(n - 1, 0, -1):
        suffix += nums[j]  # tổng nums[j..n-1]
        best = max(best, suffix + left_max[j - 1])
    return best


# Cách 3: Kadane hai chiều. Đoạn vòng tốt nhất = tổng cả mảng trừ đoạn liền tệ nhất.
def max_subarray_sum_circular(nums: list[int]) -> int:
    total = 0
    cur_max, best_max = 0, nums[0]
    cur_min, best_min = 0, nums[0]
    for x in nums:
        cur_max = max(cur_max + x, x)
        best_max = max(best_max, cur_max)
        cur_min = min(cur_min + x, x)
        best_min = min(best_min, cur_min)
        total += x
    # Toàn số âm: best_min là cả mảng, total - best_min = 0 ứng với đoạn rỗng, không hợp lệ.
    if best_max < 0:
        return best_max
    return max(best_max, total - best_min)
# END SOLUTION


# ---- kiểm tra
cases = [
    ([1, -2, 3, -2], 3),
    ([5, -3, 5], 10),
    ([-3, -2, -3], -2),
    ([3, -1, 2, -1], 4),
    ([3, -2, 2, -3], 3),
    ([-2], -2),
    ([8, -1, -9, 4, 5], 17),
]
ok = 0
for nums, expected in cases:
    got = [brute_force(nums), prefix_suffix(nums), max_subarray_sum_circular(nums)]
    if all(v == expected for v in got):
        ok += 1
    else:
        print(f"sai ở {nums}: {got}")
# Ca 8: ba cách khớp nhau trên 500 mảng ngẫu nhiên (sinh số giả ngẫu nhiên cố định).
seed = 12345


def rand() -> int:
    global seed
    seed = seed * 48271 % 2147483647  # Park-Miller
    return seed


agree = True
for _ in range(500):
    n = 1 + rand() % 12
    nums = [rand() % 21 - 10 for _ in range(n)]
    r = brute_force(nums)
    if prefix_suffix(nums) != r or max_subarray_sum_circular(nums) != r:
        agree = False
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
