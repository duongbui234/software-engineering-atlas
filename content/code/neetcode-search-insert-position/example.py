def scan(a, x):
    for i, value in enumerate(a):
        if value >= x:
            return i
    return len(a)


def lower_bound(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo

cases = [
    ([-8, -2, 4, 11], 4, 2),
    ([-8, -2, 4, 11], 0, 2),
    ([-8, -2, 4, 11], -10, 0),
    ([-8, -2, 4, 11], 20, 4),
    ([3], 2, 0),
    ([3], 4, 1),
]
for a, x, expected in cases:
    assert scan(a, x) == expected
    assert lower_bound(a, x) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
