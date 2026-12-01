def brute(nums):
    for candidate in nums:
        if nums.count(candidate) * 2 > len(nums):
            return candidate
    raise ValueError("missing majority")


def frequency(nums):
    counts = {}
    for value in nums:
        counts[value] = counts.get(value, 0) + 1
    return next(value for value, count in counts.items() if count * 2 > len(nums))


def vote(nums):
    candidate = balance = 0
    for value in nums:
        if balance == 0:
            candidate = value
        balance += 1 if value == candidate else -1
    return candidate

cases = [([7], 7), ([0, -1, 0, -1, -1], -1), ([9, 8, 7, 9, 9], 9), ([2, 1, 1, 2, 2, 2], 2), ([1000000000, -1000000000, 1000000000], 1000000000)]
for solve in (brute, frequency, vote):
    for value, expected in cases:
        assert solve(value) == expected, (solve.__name__, value)
print(f"{len(cases)}/{len(cases)} ca đúng")
