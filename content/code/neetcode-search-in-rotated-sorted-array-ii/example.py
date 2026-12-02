def scan(a, x):
    return x in a


def search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if a[mid] == x:
            return True
        if a[lo] == a[mid] == a[hi]:
            lo += 1
            hi -= 1
        elif a[lo] <= a[mid]:
            if a[lo] <= x < a[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        elif a[mid] < x <= a[hi]:
            lo = mid + 1
        else:
            hi = mid - 1
    return False

cases = [
    ([5, 5, 6, 7, 0, 1, 5], 0, True),
    ([5, 5, 6, 7, 0, 1, 5], 3, False),
    ([3, 1, 3, 3, 3], 1, True),
    ([3, 3, 3, 1, 3], 1, True),
    ([6], 6, True),
    ([6], 3, False),
    ([1, 1, 1, 1, 1], 2, False),
    ([0, 2, 2, 4, 7], 7, True),
]
for a, x, expected in cases:
    assert scan(a, x) == expected
    assert search(a, x) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
