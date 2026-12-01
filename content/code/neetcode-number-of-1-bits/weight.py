def count_by_shift(n: int) -> int:
    count = 0
    while n:
        count += n & 1
        n >>= 1
    return count


def hamming_weight(n: int) -> int:
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count


cases = [(0, 0), (1, 1), (3, 2), (21, 3), (42, 3),
         (1023, 10), (2**30, 1), (2**31 - 1, 31)]
for n, expected in cases:
    assert count_by_shift(n) == expected
    assert hamming_weight(n) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
