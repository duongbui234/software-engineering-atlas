def rank(a, k, x):
    return sorted(sorted(a, key=lambda value: (abs(value - x), value))[:k])


def trim(a, k, x):
    lo, hi = 0, len(a) - 1
    while hi - lo + 1 > k:
        if x - a[lo] <= a[hi] - x:
            hi -= 1
        else:
            lo += 1
    return a[lo:hi + 1]


def window_search(a, k, x):
    lo, hi = 0, len(a) - k
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if x - a[mid] > a[mid + k] - x:
            lo = mid + 1
        else:
            hi = mid
    return a[lo:lo + k]

cases = [
    ([-3, -1, 1, 3, 5], 2, 0, [-1, 1]),
    ([1, 2, 4, 5, 6, 7], 3, 5, [4, 5, 6]),
    ([2, 3, 3, 3, 8], 3, 4, [3, 3, 3]),
    ([1, 1, 7, 11], 1, 9, [7]),
    ([-8, -3, -3, 2], 2, -10, [-8, -3]),
    ([-8, -3, -3, 2], 2, 20, [-3, 2]),
    ([2, 2, 4], 3, 0, [2, 2, 4]),
]
for a, k, x, expected in cases:
    assert rank(a, k, x) == expected
    assert trim(a, k, x) == expected
    assert window_search(a, k, x) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
