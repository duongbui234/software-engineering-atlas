# LeetCode 1863: Sum of All Subset XOR Totals. Chạy: python3 solution.py


# BEGIN SOLUTION
# Cách 1: quay lui theo khuôn tập con. Mỗi nút của cây lựa chọn là một tập con,
# cur là XOR của tập đó, nên cộng cur ở mọi nút.
def xor_sum_backtrack(nums: list[int]) -> int:
    total = 0

    def walk(start: int, cur: int) -> None:
        nonlocal total  # thiếu dòng này thì total += cur ném UnboundLocalError
        total += cur  # ghi ở mọi nút, kể cả gốc (tập rỗng, XOR = 0)
        for i in range(start, len(nums)):
            walk(i + 1, cur ^ nums[i])  # cur là số, truyền giá trị nên không cần gỡ

    walk(0, 0)
    return total


# Cách 2: mặt nạ bit. Bit j của mask bật nghĩa là lấy nums[j].
def xor_sum_bitmask(nums: list[int]) -> int:
    n = len(nums)
    total = 0
    for mask in range(1 << n):
        x = 0
        for j in range(n):
            if mask & (1 << j):
                x ^= nums[j]
        total += x
    return total


# Cách 3: đếm theo bit. Bit b xuất hiện trong OR của mảng thì nó bật
# ở đúng một nửa số tập con, tức 2^(n-1) tập. Đáp án = OR · 2^(n-1).
def subset_xor_sum(nums: list[int]) -> int:
    acc = 0
    for x in nums:
        acc |= x
    return acc << (len(nums) - 1)
# END SOLUTION


# ---- kiểm tra
cases = [
    ([1, 3], 6),
    ([5, 1, 6], 28),
    ([3, 4, 5, 6, 7, 8], 480),
    ([7], 7),
    ([0, 0, 0], 0),
    ([20] * 12, 20 * 2048),
]
ok = 0
for nums, expected in cases:
    got = [xor_sum_backtrack(nums), xor_sum_bitmask(nums), subset_xor_sum(nums)]
    if all(v == expected for v in got):
        ok += 1
    else:
        print(f"sai ở {nums}: {got}")
# Ca 7: ba cách khớp nhau trên 12 mảng dựng sẵn, dài 1..12, giá trị 0..20.
agree = True
for n in range(1, 13):
    nums = [(i * 7 + n * 3) % 21 for i in range(n)]
    a = xor_sum_backtrack(nums)
    if xor_sum_bitmask(nums) != a or subset_xor_sum(nums) != a:
        agree = False
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
