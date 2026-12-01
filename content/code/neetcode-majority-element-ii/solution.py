def brute(nums):
    result = []
    for candidate in nums:
        if candidate not in result and nums.count(candidate) * 3 > len(nums):
            result.append(candidate)
    return result


def frequency(nums):
    counts = {}
    for value in nums:
        counts[value] = counts.get(value, 0) + 1
    return [value for value, count in counts.items() if count * 3 > len(nums)]


def vote(nums):
    first = second = a = b = 0
    for value in nums:
        if a and value == first:
            a += 1
        elif b and value == second:
            b += 1
        elif not a:
            first, a = value, 1
        elif not b:
            second, b = value, 1
        else:
            a -= 1
            b -= 1
    result = []
    if a and nums.count(first) * 3 > len(nums):
        result.append(first)
    if b and nums.count(second) * 3 > len(nums):
        result.append(second)
    return result

cases = [([0], [0]), ([0, -4], [-4, 0]), ([5, 6, 7], []), ([1, 2, 3, 4, 5, 6, 7], []), ([2, 2, 1, 7, 8, 9], []), ([0, 1, 3, 0, 1, 0, 1], [0, 1]), ([-6, -6, 8, 3, 4, 1, 2, -6], [-6]), ([5, 5, 6, 7, 6, 8], [])]
for solve in (brute, frequency, vote):
    for value, expected in cases:
        assert sorted(solve(value)) == expected, (solve.__name__, value)
print(f"{len(cases)}/{len(cases)} ca đúng")
