class MountainArray:
    def __init__(self, values):
        self.__values = values
        self.calls = 0

    def length(self):
        return len(self.__values)

    def get(self, i):
        assert 0 <= i < self.length()
        self.calls += 1
        return self.__values[i]


def scan(a, x):
    for i in range(a.length()):
        if a.get(i) == x:
            return i
    return -1


def search_side(a, x, lo, hi, ascending):
    while lo < hi:
        mid = lo + (hi - lo) // 2
        value = a.get(mid)
        if value == x:
            return mid
        move_right = value < x if ascending else value > x
        if move_right:
            lo = mid + 1
        else:
            hi = mid
    return -1


def find(a, x):
    lo, hi = 0, a.length() - 1
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if a.get(mid) < a.get(mid + 1):
            lo = mid + 1
        else:
            hi = mid
    left = search_side(a, x, 0, lo + 1, True)
    return search_side(a, x, lo + 1, a.length(), False) if left == -1 else left


cases = [
    ([1, 4, 1], 1, 0),
    ([1, 4, 1], 4, 1),
    ([1, 4, 1], 0, -1),
    ([2, 6, 9, 7, 3], 7, 3),
    ([1, 5, 8, 12, 10, 8, 3], 8, 2),
    ([3, 11, 6, 4], 3, 0),
    ([5, 12, 9, 2], 2, 3),
    ([2 * min(i, 10000 - i) for i in range(10000)], 9999, -1),
]
for values, x, expected in cases:
    baseline, candidate = MountainArray(values), MountainArray(values)
    assert scan(baseline, x) == expected
    assert find(candidate, x) == expected
    assert candidate.calls <= 100
    if len(values) == 10000:
        print(f"get(10000): scan={baseline.calls}, binary={candidate.calls}")
print(f"{len(cases)}/{len(cases)} ca đúng")
