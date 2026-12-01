from itertools import combinations


def brute(nums, target):
    return {q for q in combinations(sorted(nums), 4) if sum(q) == target}


def four_sum(nums, target):
    a = sorted(nums)
    out = []
    for i in range(len(a) - 3):
        if i > 0 and a[i] == a[i - 1]:
            continue
        for j in range(i + 1, len(a) - 2):
            if j > i + 1 and a[j] == a[j - 1]:
                continue
            lo, hi = j + 1, len(a) - 1
            while lo < hi:
                total = a[i] + a[j] + a[lo] + a[hi]
                if total < target:
                    lo += 1
                elif total > target:
                    hi -= 1
                else:
                    out.append((a[i], a[j], a[lo], a[hi]))
                    lo += 1
                    hi -= 1
                    while lo < hi and a[lo] == a[lo - 1]:
                        lo += 1
                    while lo < hi and a[hi] == a[hi + 1]:
                        hi -= 1
    return out


if __name__ == "__main__":
    tests = [
        [[3, 0, 1, -1, 2, -2], 2, [[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]]],
        [[1, 1, 1, 1, 1], 4, [[1, 1, 1, 1]]],
        [[1, 2, 3], 6, []],
        [[1000000000, 1000000000, 1000000000, 1000000000], -294967296, []],
        [[-1000000000, -1000000000, -1000000000, -1000000000], 294967296, []],
        [[-1000000000, 1000000000, -1000000000, 1000000000], 0, [[-1000000000, -1000000000, 1000000000, 1000000000]]],
        [[1, 1, 2, 2, 3, 3], 8, [[1, 1, 3, 3], [1, 2, 2, 3]]],
    ]
    for nums, target, expected in tests:
        expected = sorted(map(tuple, expected))
        assert sorted(brute(nums, target)) == expected
        assert sorted(four_sum(nums, target)) == expected
    print(f"{len(tests)}/{len(tests)} ca đúng")
