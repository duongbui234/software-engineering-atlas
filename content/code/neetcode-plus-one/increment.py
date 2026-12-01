def plus_one_full(digits):
    result = [0] * (len(digits) + 1)
    carry = 1
    for i in range(len(digits) - 1, -1, -1):
        carry, result[i + 1] = divmod(digits[i] + carry, 10)
    result[0] = carry
    return result if carry else result[1:]


def plus_one(digits):
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1] + digits


cases = [
    ([0], [1]),
    ([8], [9]),
    ([1, 2, 9, 9], [1, 3, 0, 0]),
    ([9, 0, 9], [9, 1, 0]),
    ([9], [1, 0]),
    ([9] * 100, [1] + [0] * 100),
    ([1] + [0] * 99, [1] + [0] * 98 + [1]),
]
for digits, want in cases:
    for solve in (plus_one_full, plus_one):
        assert solve(digits.copy()) == want, digits
print(f"{len(cases)}/{len(cases)} ca đúng")
