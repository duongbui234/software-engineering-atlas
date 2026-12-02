def scan(a, k):
    for i, x in enumerate(a):
        for j in range(max(0, i - k), i):
            if a[j] == x:
                return True
    return False


def last_index(a, k):
    last = {}
    for i, x in enumerate(a):
        if x in last and i - last[x] <= k:
            return True
        last[x] = i
    return False


def window(a, k):
    seen = set()
    for i, x in enumerate(a):
        if i > k:
            seen.remove(a[i - k - 1])
        if x in seen:
            return True
        seen.add(x)
    return False


cases = [
    ([7, -2, 7], 2, True),
    ([7, -2, 7], 1, False),
    ([9, 9], 0, False),
    ([0, 4, 0, 0], 1, True),
    ([-1000000000, 1000000000, -1000000000], 4, True),
    ([5], 25, False),
    ([6, 1, 4, 6], 3, True),
    ([6, 1, 4, 6], 2, False),
]
for a, k, expected in cases:
    for solve in (scan, last_index, window):
        assert solve(a, k) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
