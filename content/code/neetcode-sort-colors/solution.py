# LeetCode 75: Sort Colors. Chạy: python3 solution.py

# BEGIN SOLUTION
# Cách 1: đếm rồi ghi lại (hai lượt). Lượt một đếm số 0, 1, 2; lượt hai ghi đè mảng
# theo thứ tự đó. O(n) thời gian, O(1) bộ nhớ phụ.
def sort_colors_counting(nums: list[int]) -> None:
    count = [0, 0, 0]
    for x in nums:
        count[x] += 1
    k = 0
    for color in range(3):
        for _ in range(count[color]):
            nums[k] = color
            k += 1


# Cách 2: cờ Hà Lan (một lượt). Bất biến của ba con trỏ:
#   nums[0:lo] toàn 0, nums[lo:i] toàn 1, nums[i:hi+1] chưa xét, nums[hi+1:] toàn 2.
# Gặp 0: đổi về đầu khúc 1 rồi tiến cả lo và i. Gặp 2: đổi ra cuối, lùi hi,
# KHÔNG tiến i vì ô vừa đổi về chưa xét. Gặp 1: chỉ tiến i.
def sort_colors(nums: list[int]) -> None:
    lo, i, hi = 0, 0, len(nums) - 1
    while i <= hi:
        if nums[i] == 0:
            nums[lo], nums[i] = nums[i], nums[lo]
            lo += 1
            i += 1
        elif nums[i] == 2:
            nums[i], nums[hi] = nums[hi], nums[i]
            hi -= 1
        else:
            i += 1
# END SOLUTION


# ---- bản sai để minh họa bẫy: tiến i cả sau khi đổi với hi
def sort_colors_buggy(nums: list[int]) -> None:
    lo, i, hi = 0, 0, len(nums) - 1
    while i <= hi:
        if nums[i] == 0:
            nums[lo], nums[i] = nums[i], nums[lo]
            lo += 1
        elif nums[i] == 2:
            nums[i], nums[hi] = nums[hi], nums[i]
            hi -= 1
        i += 1


# ---- kiểm tra
cases = [
    [2, 0, 2, 1, 1, 0],
    [2, 0, 1],
    [0],
    [1],
    [2, 2, 2],
    [0, 0, 1, 1, 2, 2],
    [2, 1, 0],
    [1, 2, 0],
]


def check(c: list[int]) -> bool:
    for f in (sort_colors_counting, sort_colors):
        a = c[:]
        f(a)
        if a != sorted(c):
            return False
    return True


ok = 0
for c in cases:
    if check(c):
        ok += 1
    else:
        print(f"sai ở {c}")
# Ca 9: 300 mảng ngẫu nhiên dài 1..300 (bộ sinh Park-Miller cố định).
seed = 2024


def rand(m: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


agree = True
for _ in range(300):
    n = 1 + rand(300)
    a = [rand(3) for _ in range(n)]
    if not check(a):
        agree = False
        print(f"lệch ở {a}")
if agree:
    ok += 1
# Ca 10: bản sai cho [1, 0, 2] với [1, 2, 0], đúng như phân tích ở trang bài.
trap = [1, 2, 0]
sort_colors_buggy(trap)
print(f"bản tiến i sau khi đổi với hi: [1, 2, 0] thành {trap}")
if trap == [1, 0, 2]:
    ok += 1
print(f"{ok}/{len(cases) + 2} ca đúng")
