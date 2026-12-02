from bisect import bisect_left


def scan(target, a):
    n = len(a)
    best = n + 1
    for left in range(n):
        total = 0
        for right in range(left, n):
            total += a[right]
            if total >= target:
                best = min(best, right - left + 1)
                break
    return best if best <= n else 0


def prefix_search(target, a):
    prefix = [0]
    for x in a:
        prefix.append(prefix[-1] + x)
    n = len(a)
    best = n + 1
    for left in range(n):
        right = bisect_left(prefix, prefix[left] + target, left + 1)
        if right <= n:
            best = min(best, right - left)
    return best if best <= n else 0


def window(target, a):
    left = total = 0
    best = len(a) + 1
    for right, x in enumerate(a):
        total += x
        while total >= target:
            best = min(best, right - left + 1)
            total -= a[left]
            left += 1
    return best if best <= len(a) else 0


cases = [
    (7, [2, 1, 5, 2, 3, 2], 2),
    (15, [5, 5, 5], 3),
    (16, [5, 5, 5], 0),
    (9, [1, 9, 1], 1),
    (5, [1, 1, 1, 1, 1, 1], 5),
    (6, [1, 2, 3, 4, 5], 2),
    (1000000000, [10000, 10000, 10000], 0),
    (3, [1, 1, 1, 4], 1),
]
for target, a, expected in cases:
    for solve in (scan, prefix_search, window):
        assert solve(target, a) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
