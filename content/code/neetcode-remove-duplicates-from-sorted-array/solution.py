def deduplicate_by_shift(nums):
    read, end = 1, len(nums)
    while read < end:
        if nums[read] != nums[read - 1]:
            read += 1
            continue
        for i in range(read + 1, end):
            nums[i - 1] = nums[i]
        end -= 1
    return end


def remove_duplicates(nums):
    write = 0
    for value in nums:
        if write == 0 or value != nums[write - 1]:
            nums[write] = value
            write += 1
    return write


cases = [
    ([7], [7]),
    ([-8, -8, -5, -5, 6], [-8, -5, 6]),
    ([7, 7, 7, 7], [7]),
    ([-2, -1, 0, 1], [-2, -1, 0, 1]),
    ([-100, -100, 0, 100, 100], [-100, 0, 100]),
    ([1, 1, 1, 2, 2, 3], [1, 2, 3])
]
for solve in (deduplicate_by_shift, remove_duplicates):
    for original, expected in cases:
        nums = original.copy()
        k = solve(nums)
        assert k == len(expected)
        assert nums[:k] == expected
print(f"{len(cases) * 2}/{len(cases) * 2} ca đúng")
