def reverse_text(x):
    digits = str(x).lstrip("-")[::-1].lstrip("0")
    limit = "2147483648" if x < 0 else "2147483647"
    if len(digits) == len(limit) and digits > limit:
        return 0
    return int(("-" if x < 0 else "") + digits) if digits else 0


def reverse_digits(x):
    acc = 0
    while x:
        digit = x % 10
        if x < 0 and digit:
            digit -= 10
        x = (x - digit) // 10
        if acc > 214748364 or (acc == 214748364 and digit > 7):
            return 0
        if acc < -214748364 or (acc == -214748364 and digit < -8):
            return 0
        acc = acc * 10 + digit
    return acc


cases = [
    (72, 27),
    (-907, -709),
    (32000, 23),
    (-4600, -64),
    (0, 0),
    (-2147483648, 0),
    (2147483647, 0),
    (1463847412, 2147483641),
    (-1463847412, -2147483641),
    (1563847412, 0),
    (-1563847412, 0),
    (1000000003, 0),
]
for x, want in cases:
    assert reverse_text(x) == want and reverse_digits(x) == want, x
print(f"{len(cases)}/{len(cases)} ca đúng")
