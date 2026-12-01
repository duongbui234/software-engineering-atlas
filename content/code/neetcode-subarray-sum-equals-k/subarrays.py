def scan(nums, k):
    count = 0
    for lo in range(len(nums)):
        total = 0
        for hi in range(lo, len(nums)):
            total += nums[hi]
            if total == k:
                count += 1
    return count


def subarray_sum(nums, k):
    freq = {0: 1}
    prefix = count = 0
    for value in nums:
        prefix += value
        count += freq.get(prefix - k, 0)
        freq[prefix] = freq.get(prefix, 0) + 1
    return count


if __name__ == "__main__":
    tests = [([2, -2, 2], 2, 3), ([0, 0, 0], 0, 6), ([7], 0, 0),
             ([-2, 0, -2], -2, 4), ([7], 7, 1), ([0, 1, 0, 1], 1, 6)]
    for nums, k, expected in tests:
        assert scan(nums, k) == expected
        assert subarray_sum(nums, k) == expected
    print(f"{len(tests)}/{len(tests)} ca đúng")
