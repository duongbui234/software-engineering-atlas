LIMIT = 2_147_483_647


# Cách 1: vét cạn. Thử từng số làm số hạng đầu, rồi đếm phần còn lại.
def count_brute(nums, target):
    if target == 0:
        return 1
    return sum(count_brute(nums, target - x) for x in nums if x <= target)


# Cách 2: đệ quy có nhớ, chỉ đi qua các ô mà đích thật sự cần.
def count_memo(nums, target, seen=None):
    if seen is None:
        seen = {}
    if target == 0:
        return 1
    if target in seen:
        return seen[target]
    ways = sum(count_memo(nums, target - x, seen) for x in nums if x <= target)
    seen[target] = ways
    return ways


# Cách 3: điền bảng từ tổng 0 lên. Vòng tổng ở ngoài, vì số cuối của dãy có thể là bất kỳ số nào.
def combination_sum4(nums, target):
    ways = [1] + [0] * target
    for total in range(1, target + 1):
        for x in nums:
            if x <= total:
                ways[total] = min(LIMIT, ways[total] + ways[total - x])
    return ways[target]


tens = [10 * (i + 1) for i in range(99)]
cases = [
    ([1, 2, 3], 4, 7),
    ([9], 3, 0),
    ([3, 4], 12, 2),
    ([2, 5, 7], 10, 2),
    ([1], 1, 1),
    ([5, 1, 8], 20, 270),
    ([4, 2, 1], 32, 39882198),
    (tens + [111], 999, 1),
]
ok = 0
for nums, target, expected in cases:
    assert combination_sum4(nums, target) == expected
    assert count_memo(nums, target) == expected
    if target <= 20:
        assert count_brute(nums, target) == expected
    ok += 1
print(f"{ok}/{len(cases)} ca đúng")

# Mỗi tầng đệ quy của count_memo tốn hai khung (hàm và biểu thức sum), nên [1] với đích 1000 vượt giới hạn 1000.
try:
    count_memo([1], 1000)
    print("đệ quy có nhớ, [1], đích 1000: chạy được")
except RecursionError:
    print("đệ quy có nhớ, [1], đích 1000: RecursionError")
