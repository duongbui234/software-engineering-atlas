def reverse_string(n):
    return int(f"{n:032b}"[::-1], 2)


def reverse_bits(n):
    reversed_bits = 0
    for _ in range(32):
        reversed_bits = (reversed_bits << 1) | (n & 1)
        n >>= 1
    return reversed_bits


def reverse_groups(word):
    word = ((word >> 1) & 0x55555555) | ((word & 0x55555555) << 1)
    word = ((word >> 2) & 0x33333333) | ((word & 0x33333333) << 2)
    word = ((word >> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4)
    word = ((word >> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8)
    return (word >> 16) | ((word & 0xffff) << 16)


cases = [
    (0, 0), (2, 0x40000000), (6, 0x60000000),
    (0x40000000, 2), (0x7ffffffe, 0x7ffffffe),
    (0x01020304, 0x20c04080), (0x55555554, 0x2aaaaaaa),
]
for n, expected in cases:
    for solve in (reverse_string, reverse_bits, reverse_groups):
        assert solve(n) == expected, (solve.__name__, n)
print(f"{len(cases)}/{len(cases)} ca đúng")
