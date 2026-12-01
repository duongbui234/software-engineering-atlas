def single_by_scan(nums):
    for i, value in enumerate(nums):
        for j, other in enumerate(nums):
            if i != j and value == other:
                break
        else:
            return value
    raise ValueError("Expected one unpaired value")


def single_by_set(nums):
    unpaired = set()
    for value in nums:
        if value in unpaired:
            unpaired.remove(value)
        else:
            unpaired.add(value)
    return next(iter(unpaired))


def single_number(nums):
    remaining = 0
    for value in nums:
        remaining ^= value
    return remaining

cases = [
    ([-7], -7),
    ([0, 6, 6], 0),
    ([11, -4, 11, 5, 5], -4),
    ([-2, -2, 9, 3, 3], 9),
    ([1, -30000, 1], -30000),
    ([-30000, 0, 30000, 0, -30000], 30000),
]
for nums, expected in cases:
    for solve in (single_by_scan, single_by_set, single_number):
        assert solve(nums) == expected, nums
print(f"{len(cases)}/{len(cases)} ca đúng")
