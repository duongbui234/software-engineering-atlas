def missing_by_scan(nums):
    for candidate in range(len(nums) + 1):
        if candidate not in nums:
            return candidate
    raise ValueError("Expected one missing value")


def missing_by_marker(nums):
    seen = bytearray(len(nums) + 1)
    for value in nums:
        seen[value] = 1
    return seen.index(0)


def missing_by_sum(nums):
    n = len(nums)
    remaining = n * (n + 1) // 2
    for value in nums:
        remaining -= value
    return remaining


def missing_number(nums):
    remaining = len(nums)
    for i, value in enumerate(nums):
        remaining ^= i ^ value
    return remaining

cases = [
    ([0], 1),
    ([1], 0),
    ([4, 2, 1, 0], 3),
    ([3, 2, 1], 0),
    ([4, 2, 0, 1, 3], 5),
    ([5, 6, 0, 2, 1, 4], 3),
    ([2, 0], 1),
]
for nums, expected in cases:
    for solve in (missing_by_scan, missing_by_marker, missing_by_sum, missing_number):
        assert solve(nums) == expected, nums
print(f"{len(cases)}/{len(cases)} ca đúng")
