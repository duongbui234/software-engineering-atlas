from itertools import accumulate


def split_brute(nums, k):
    n = len(nums)
    prefix = list(accumulate(nums, initial=0))

    def solve(start, groups):
        if groups == 1:
            return prefix[n] - prefix[start]
        best = float("inf")
        for end in range(start + 1, n - groups + 2):
            head = prefix[end] - prefix[start]
            best = min(best, max(head, solve(end, groups - 1)))
        return best

    return solve(0, k)


def split_dp(nums, k):
    n = len(nums)
    prefix = list(accumulate(nums, initial=0))
    previous = prefix
    for groups in range(2, k + 1):
        current = [float("inf")] * (n + 1)
        for end in range(groups, n + 1):
            for cut in range(groups - 1, end):
                last = prefix[end] - prefix[cut]
                current[end] = min(current[end], max(previous[cut], last))
        previous = current
    return previous[n]


def fits(nums, k, limit):
    groups, total = 1, 0
    for value in nums:
        if total + value > limit:
            groups += 1
            if groups > k:
                return False
            total = 0
        total += value
    return True


def split_array(nums, k):
    lo, hi = max(nums), sum(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if fits(nums, k, mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


cases = [
    ([7, 0, 4, 5, 2], 4, 7), ([8, 2, 5, 3], 2, 10), ([0, 0, 0], 3, 0),
    ([7], 1, 7), ([1, 2, 6, 1], 2, 7), ([5, 1, 0, 4, 2], 1, 12),
    ([5, 1, 0, 4, 2], 5, 5), ([2, 2, 2, 2, 2], 2, 6),
]
for nums, k, expected in cases:
    assert split_brute(nums, k) == split_dp(nums, k) == split_array(nums, k) == expected
assert split_array([1_000_000] * 1000, 50) == 20_000_000
count = len(cases) + 1
print(f"{count}/{count} ca đúng")
