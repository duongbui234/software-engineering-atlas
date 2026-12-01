MASK = 0xFFFFFFFF
SIGN = 0x80000000


def single_number(nums):
    result = 0
    for n in nums:
        result ^= n
    return result


def missing_number(nums):
    result = len(nums)
    for i, n in enumerate(nums):
        result ^= i ^ n
    return result


def hamming_weight(n):
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count


def count_bits(n):
    counts = [0] * (n + 1)
    for i in range(1, n + 1):
        counts[i] = 1 + counts[i & (i - 1)]
    return counts


def reverse_bits(n):
    result = 0
    for _ in range(32):
        result = (result << 1) | (n & 1)
        n >>= 1
    return result


def get_sum(a, b):
    a &= MASK
    b &= MASK
    while b:
        carry = ((a & b) << 1) & MASK
        a ^= b
        b = carry
    return ~(a ^ MASK) if a & SIGN else a


assert single_number([4, -7, 8, 4, 8]) == -7
assert single_number([0, 6, 6]) == 0
assert missing_number([4, 1, 0, 3]) == 2
assert missing_number([1]) == 0
assert missing_number([0]) == 1
assert hamming_weight(44) == 3
assert hamming_weight(2147483647) == 31
assert hamming_weight(0) == 0
assert count_bits(5) == [0, 1, 1, 2, 1, 2]
assert count_bits(0) == [0]
assert reverse_bits(6) == 1610612736
assert reverse_bits(1) == 2147483648
assert reverse_bits(0) == 0
assert get_sum(7, 1) == 8
assert get_sum(-1, 1) == 0
assert get_sum(-28, -3) == -31
print("16/16 ca đúng")
