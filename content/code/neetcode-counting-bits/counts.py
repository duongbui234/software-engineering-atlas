def count_bits_by_shift(n: int) -> list[int]:
    counts = [0] * (n + 1)
    for i in range(1, n + 1):
        bits = i
        while bits:
            counts[i] += bits & 1
            bits >>= 1
    return counts


def count_bits(n: int) -> list[int]:
    counts = [0] * (n + 1)
    for i in range(1, n + 1):
        counts[i] = counts[i >> 1] + (i & 1)
    return counts


cases = [0, 1, 3, 6, 7, 8, 16, 100000]
for n in cases:
    expected = [i.bit_count() for i in range(n + 1)]
    assert count_bits_by_shift(n) == expected
    assert count_bits(n) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
