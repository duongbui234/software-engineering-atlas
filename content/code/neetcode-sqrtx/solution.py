def linear_sqrt(x):
    root = 0
    while root + 1 <= x // (root + 1):
        root += 1
    return root


def integer_sqrt(x):
    lo, hi = 0, x
    while lo < hi:
        mid = lo + (hi - lo + 1) // 2
        if mid <= x // mid:
            lo = mid
        else:
            hi = mid - 1
    return lo


cases = [
    (0, 0), (1, 1), (2, 1), (15, 3), (16, 4), (17, 4),
    (123456789, 11111), (2147395599, 46339), (2147395600, 46340), (2147483647, 46340),
]
for x, expected in cases:
    assert linear_sqrt(x) == integer_sqrt(x) == expected, x
print(f"{len(cases)}/{len(cases)} ca đúng")
