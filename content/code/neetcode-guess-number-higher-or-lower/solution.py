def linear_guess(n, guess):
    for i in range(1, n + 1):
        if guess(i) == 0:
            return i
    raise ValueError("No match")


def guess_number(n, guess):
    lo, hi = 1, n
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        response = guess(mid)
        if response == 0:
            return mid
        if response > 0:
            lo = mid + 1
        else:
            hi = mid - 1
    raise ValueError("No match")


def check(n, pick):
    calls = 0

    def judge(mid):
        nonlocal calls
        assert 1 <= mid <= n
        calls += 1
        return (pick > mid) - (pick < mid)

    assert guess_number(n, judge) == pick and calls <= 31
    if n <= 1000:
        calls = 0
        assert linear_guess(n, judge) == pick and calls == pick


cases = [(1,1), (2,2), (9,1), (9,9), (11,6), (1000,1000), (2147483647,2147483646), (2147483647,2147483647)]
for n, pick in cases:
    check(n, pick)
print(f"{len(cases)}/{len(cases)} ca đúng")
