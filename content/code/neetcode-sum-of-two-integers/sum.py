MASK = 0xffffffff
SIGN = 0x80000000


def as_signed(word):
    return ~(word ^ MASK) if word & SIGN else word


def sum_one_bit_at_a_time(a, b):
    out = carry = 0
    flag = 1
    while flag:
        left = int(bool(a & flag))
        right = int(bool(b & flag))
        different = left ^ right
        if different ^ carry:
            out |= flag
        carry = (left & right) | (different & carry)
        flag = (flag << 1) & MASK
    return as_signed(out)


def get_sum(a, b):
    a &= MASK
    b &= MASK
    while b:
        carry = ((a & b) << 1) & MASK
        a ^= b
        b = carry
    return as_signed(a)


cases = [
    (0, 0, 0), (5, 3, 8), (18, 9, 27), (-1, 1, 0),
    (-9, 4, -5), (-6, -13, -19), (-1000, -1000, -2000),
    (1000, 1000, 2000), (511, 1, 512), (0, -23, -23),
]
for a, b, expected in cases:
    for solve in (sum_one_bit_at_a_time, get_sum):
        assert solve(a, b) == expected, (solve.__name__, a, b)
print(f"{len(cases)}/{len(cases)} ca đúng")
