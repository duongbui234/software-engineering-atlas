def merge_by_sorting(a, m, b, n):
    for j in range(n):
        a[m + j] = b[j]
    a.sort()


def merge_with_buffer(a, m, b, n):
    left = a[:m]
    i, j = 0, 0
    for write in range(m + n):
        if i < m and (j == n or left[i] <= b[j]):
            a[write] = left[i]
            i += 1
        else:
            a[write] = b[j]
            j += 1


def merge(a, m, b, n):
    i, j, write = m, n, m + n
    while j > 0:
        write -= 1
        if i > 0 and a[i - 1] > b[j - 1]:
            i -= 1
            a[write] = a[i]
        else:
            j -= 1
            a[write] = b[j]


cases = [
    ([3, 8, 0, 0], 2, [1, 10], [1, 3, 8, 10]),
    ([0, 0], 0, [-2, 0], [-2, 0]),
    ([-2, 8], 2, [], [-2, 8]),
    ([-6, 0, 0, 0], 2, [-5, 0], [-6, -5, 0, 0]),
    ([9, 12, 0, 0], 2, [-2, 3], [-2, 3, 9, 12]),
    ([1, 2, 0, 0], 2, [3, 4], [1, 2, 3, 4]),
    ([-1000000000, 0, 0], 1, [2, 1000000000], [-1000000000, 2, 1000000000])
]
for solve in (merge_by_sorting, merge_with_buffer, merge):
    for original, m, b, expected in cases:
        a = original.copy()
        solve(a, m, b, len(b))
        assert a == expected
print(f"{len(cases) * 3}/{len(cases) * 3} ca đúng")
