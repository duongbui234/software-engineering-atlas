def render(digits):
    while len(digits) > 1 and digits[-1] == 0:
        digits.pop()
    return "".join(map(str, reversed(digits)))


def multiply_rows(a, b):
    x, y = (a, b) if len(a) >= len(b) else (b, a)
    total = [0] * (len(x) + len(y))
    for i, factor in enumerate(reversed(y)):
        row = [0] * len(total)
        carry = 0
        for j, digit in enumerate(reversed(x)):
            carry, row[i + j] = divmod(int(digit) * int(factor) + carry, 10)
        row[i + len(x)] = carry

        carry = 0
        for k, digit in enumerate(row):
            carry, total[k] = divmod(total[k] + digit + carry, 10)
    return render(total)


def multiply_columns(a, b):
    digits = [0] * (len(a) + len(b))
    for i, left in enumerate(reversed(a)):
        for j, right in enumerate(reversed(b)):
            digits[i + j] += int(left) * int(right)
    for k in range(len(digits) - 1):
        carry, digits[k] = divmod(digits[k], 10)
        digits[k + 1] += carry
    return render(digits)


nines = "9" * 200
cases = [
    ("41", "27", "1107"), ("56", "9", "504"), ("9", "56", "504"),
    ("0", "300", "0"), ("1", "7000", "7000"), ("98", "97", "9506"),
    (nines, nines, "9" * 199 + "8" + "0" * 199 + "1"),
]
for a, b, expected in cases:
    for solve in (multiply_rows, multiply_columns):
        assert solve(a, b) == expected, (solve.__name__, a, b)
print(f"{len(cases)}/{len(cases)} ca đúng")
