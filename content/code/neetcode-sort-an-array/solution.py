# LeetCode 912: Sort an Array. Chạy: python3 solution.py
import sys

# BEGIN SOLUTION
import random


# Cách 1: merge sort. Chia đôi tới đoạn 1 phần tử, rồi trộn hai nửa đã sắp.
# Dùng chung một mảng phụ `buf` cho mọi lần trộn: O(n) bộ nhớ phụ, ổn định.
def merge_sort(nums: list[int]) -> list[int]:
    buf = [0] * len(nums)

    def sort(lo: int, hi: int) -> None:  # sắp nums[lo:hi]
        if hi - lo < 2:
            return
        mid = (lo + hi) // 2
        sort(lo, mid)
        sort(mid, hi)
        i, j, k = lo, mid, lo
        while i < mid and j < hi:
            if nums[i] <= nums[j]:  # <= giữ ổn định
                buf[k] = nums[i]
                i += 1
            else:
                buf[k] = nums[j]
                j += 1
            k += 1
        buf[k:k + mid - i] = nums[i:mid]
        k += mid - i
        buf[k:k + hi - j] = nums[j:hi]
        nums[lo:hi] = buf[lo:hi]

    sort(0, len(nums))
    return nums


# Cách 2: heap sort. Dựng max-heap ngay trên mảng, rồi lần lượt đổi đỉnh (lớn nhất)
# về cuối và vun lại phần còn lại. O(n log n) trong mọi trường hợp, O(1) bộ nhớ phụ.
def heap_sort(nums: list[int]) -> list[int]:
    n = len(nums)

    def sift_down(i: int, size: int) -> None:
        while True:
            l, r, big = 2 * i + 1, 2 * i + 2, i
            if l < size and nums[l] > nums[big]:
                big = l
            if r < size and nums[r] > nums[big]:
                big = r
            if big == i:
                return
            nums[i], nums[big] = nums[big], nums[i]
            i = big

    for i in range(n // 2 - 1, -1, -1):  # heapify O(n)
        sift_down(i, n)
    for end in range(n - 1, 0, -1):
        nums[0], nums[end] = nums[end], nums[0]
        sift_down(0, end)
    return nums


# Cách 3: quicksort chốt ngẫu nhiên, phân hoạch ba phần (< chốt | = chốt | > chốt).
# Chốt ngẫu nhiên chặn input đã sắp; khúc "= chốt" chặn input toàn số trùng.
# Đệ quy vào khúc nhỏ, vòng lặp cho khúc lớn: ngăn xếp gọi sâu tối đa O(log n).
def quick_sort(nums: list[int]) -> list[int]:
    def sort(lo: int, hi: int) -> None:  # sắp nums[lo..hi]
        while lo < hi:
            pivot = nums[random.randint(lo, hi)]
            lt, i, gt = lo, lo, hi
            while i <= gt:
                x = nums[i]
                if x < pivot:
                    nums[i], nums[lt] = nums[lt], x
                    lt += 1
                    i += 1
                elif x > pivot:
                    nums[i], nums[gt] = nums[gt], x
                    gt -= 1  # i đứng yên: ô vừa đổi về chưa xét
                else:
                    i += 1
            # [lo, lt) < chốt, [lt, gt] = chốt, (gt, hi] > chốt
            if lt - lo < hi - gt:
                sort(lo, lt - 1)
                lo = gt + 1
            else:
                sort(gt + 1, hi)
                hi = lt - 1

    sort(0, len(nums) - 1)
    return nums


# Cách 4: counting sort. Giá trị chỉ từ -50000 tới 50000, nên đếm số lần mỗi giá trị
# xuất hiện rồi ghi lại theo thứ tự. O(n + K) với K = 100001, không so sánh nào.
def counting_sort(nums: list[int]) -> list[int]:
    OFFSET = 50000
    count = [0] * (2 * OFFSET + 1)
    for x in nums:
        count[x + OFFSET] += 1
    k = 0
    for v, c in enumerate(count):
        for _ in range(c):
            nums[k] = v - OFFSET
            k += 1
    return nums
# END SOLUTION


# ---- phiên bản chỉ để minh họa bẫy: quicksort chốt cố định (phần tử cuối)
def quick_sort_fixed(nums: list[int], lo: int, hi: int) -> None:
    if lo >= hi:
        return
    pivot, store = nums[hi], lo
    for i in range(lo, hi):
        if nums[i] < pivot:
            nums[i], nums[store] = nums[store], nums[i]
            store += 1
    nums[store], nums[hi] = nums[hi], nums[store]
    quick_sort_fixed(nums, lo, store - 1)
    quick_sort_fixed(nums, store + 1, hi)


# ---- kiểm tra
seed = 2024


def rand(m: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


cases = [
    [5, 2, 3, 1],
    [5, 1, 1, 2, 0, 0],
    [7],
    [3, 3, 3, 3, 3],
    [1, 2, 3, 4, 5, 6],
    [6, 5, 4, 3, 2, 1],
    [50000, -50000, 0, -1, 1, 50000, -50000],
    [2, 1],
]
methods = [merge_sort, heap_sort, quick_sort, counting_sort]
ok = 0
for c in cases:
    if all(f(c[:]) == sorted(c) for f in methods):
        ok += 1
    else:
        print(f"sai ở {c}")
# Ca 9: 300 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), cả bốn cách khớp với sorted().
agree = True
for _ in range(300):
    n = 1 + rand(60)
    rng = 1 + rand(100001)
    a = [rand(rng) - rng // 2 for _ in range(n)]
    if not all(f(a[:]) == sorted(a) for f in methods):
        agree = False
        print(f"lệch ở {a}")
if agree:
    ok += 1

# Bẫy riêng của Python: chốt cố định trên mảng đã sắp đệ quy sâu n tầng, vượt giới hạn 1000.
try:
    quick_sort_fixed(list(range(5000)), 0, 4999)
    print("chốt cố định, n=5000 đã sắp: không lỗi")
except RecursionError:
    print(f"chốt cố định, n=5000 đã sắp: RecursionError (giới hạn {sys.getrecursionlimit()})")
quick_sort(list(range(5000)))
print("chốt ngẫu nhiên ba phần, n=5000 đã sắp: chạy xong")
print(f"{ok}/{len(cases) + 1} ca đúng")
