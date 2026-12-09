# LeetCode 189: Rotate Array. Chạy: python3 solution.py
from math import gcd

# BEGIN SOLUTION
# Cách 1: xoay từng bước, k lần. Mỗi bước nhấc số cuối, dời cả mảng sang phải một ô
# rồi đặt số đó vào đầu. O(n · k) thời gian, O(1) bộ nhớ phụ.
def rotate_step(nums: list[int], k: int) -> None:
    n = len(nums)
    for _ in range(k % n):
        last = nums[n - 1]
        for i in range(n - 1, 0, -1):
            nums[i] = nums[i - 1]
        nums[0] = last


# Cách 2: mảng phụ, viết bằng lát cắt. Phải gán vào nums[:] để sửa chính danh sách
# được truyền vào; `nums = …` chỉ gắn tên cục bộ vào danh sách mới.
# O(n) thời gian, O(n) bộ nhớ phụ.
def rotate_copy(nums: list[int], k: int) -> None:
    k %= len(nums)
    nums[:] = nums[-k:] + nums[:-k]  # k = 0: nums[0:] + nums[:0], vẫn đúng


# Cách 3: ba lần đảo. Đảo cả mảng, rồi đảo k số đầu, rồi đảo n − k số còn lại.
# O(n) thời gian, O(1) bộ nhớ phụ.
def reverse(nums: list[int], lo: int, hi: int) -> None:
    while lo < hi:
        nums[lo], nums[hi] = nums[hi], nums[lo]
        lo += 1
        hi -= 1


def rotate(nums: list[int], k: int) -> None:
    n = len(nums)
    k %= n  # k có thể lớn hơn n; xoay n bước là về chỗ cũ
    reverse(nums, 0, n - 1)
    reverse(nums, 0, k - 1)
    reverse(nums, k, n - 1)


# Cách 4: đi theo vòng. Cầm số ở ô start, đặt nó vào ô (start + k) % n, cầm số bị đẩy ra,
# cứ thế tới khi về lại start. Có đúng gcd(n, k) vòng như vậy, bắt đầu ở 0, 1, …
def rotate_cycles(nums: list[int], k: int) -> None:
    n = len(nums)
    k %= n
    for start in range(gcd(n, k) if k else 0):
        cur, carry = start, nums[start]
        while True:
            nxt = (cur + k) % n
            nums[nxt], carry = carry, nums[nxt]
            cur = nxt
            if cur == start:
                break
# END SOLUTION


# ---- kiểm tra
cases = [
    ([1, 2, 3, 4, 5, 6, 7], 3, [5, 6, 7, 1, 2, 3, 4]),
    ([-1, -100, 3, 99], 2, [3, 99, -1, -100]),
    ([1], 0, [1]),
    ([1], 5, [1]),
    ([1, 2], 3, [2, 1]),
    ([1, 2, 3, 4, 5, 6], 6, [1, 2, 3, 4, 5, 6]),
    ([1, 2, 3, 4, 5, 6], 2, [5, 6, 1, 2, 3, 4]),
    ([1, 2, 3, 4, 5, 6], 4, [3, 4, 5, 6, 1, 2]),
    ([1, 2, 3, 4, 5, 6, 7, 8, 9], 100000, [9, 1, 2, 3, 4, 5, 6, 7, 8]),
]
fns = [rotate_step, rotate_copy, rotate, rotate_cycles]


def run(f, nums, k):
    a = list(nums)
    f(a, k)
    return a


ok = 0
for nums, k, expected in cases:
    got = [run(f, nums, k) for f in fns]
    if all(g == expected for g in got):
        ok += 1
    else:
        print(f"sai ở {nums}, k={k}: {got}")

# Ca 10: 500 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), bốn cách khớp nhau.
seed = 2024


def rand(m: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


agree = True
for _ in range(500):
    n = 1 + rand(15)
    nums = [rand(100) for _ in range(n)]
    k = rand(40)
    got = [run(f, nums, k) for f in fns]
    if any(g != got[0] for g in got):
        agree = False
        print(f"lệch ở {nums}, k={k}")
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
