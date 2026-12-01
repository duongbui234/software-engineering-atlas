def remove_by_shift(nums, val):
    read, end = 0, len(nums)
    while read < end:
        if nums[read] != val:
            read += 1
            continue
        for i in range(read + 1, end):
            nums[i - 1] = nums[i]
        end -= 1
    return end


def remove_element(nums, val):
    write = 0
    for value in nums:
        if value != val:
            nums[write] = value
            write += 1
    return write


def remove_by_tail(nums, val):
    read, end = 0, len(nums)
    while read < end:
        if nums[read] == val:
            end -= 1
            nums[read] = nums[end]
        else:
            read += 1
    return end


cases = [
    ([], 3, []),
    ([4, 2, 4, 6, 4], 4, [2, 6]),
    ([5, 5, 5], 5, []),
    ([3, 1, 3], 100, [3, 1, 3]),
    ([7, 4, 4], 4, [7]),
    ([4, 9, 9], 4, [9, 9]),
    ([2, 4, 4, 1], 4, [2, 1])
]
for solve in (remove_by_shift, remove_element, remove_by_tail):
    for original, val, expected in cases:
        nums = original.copy()
        k = solve(nums, val)
        assert k == len(expected)
        if solve is remove_by_tail:
            assert sorted(nums[:k]) == sorted(expected)
        else:
            assert nums[:k] == expected
print(f"{len(cases) * 3}/{len(cases) * 3} ca đúng")
