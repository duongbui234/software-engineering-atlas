def digit_square_sum(n):
    total = 0
    while n:
        n, digit = divmod(n, 10)
        total += digit * digit
    return total


def is_happy(n):
    slow = fast = n
    while True:
        slow = digit_square_sum(slow)
        fast = digit_square_sum(digit_square_sum(fast))
        if slow == fast:
            return slow == 1


def plus_one(digits):
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1, *digits]


def power(base, exponent):
    if exponent < 0:
        base = 1 / base
        exponent = -exponent
    result = 1.0
    while exponent:
        if exponent % 2:
            result *= base
        exponent //= 2
        if exponent:
            base *= base
    return result


def multiply(a, b):
    columns = [0] * (len(a) + len(b))
    for i, left in enumerate(a):
        for j, right in enumerate(b):
            columns[i + j + 1] += int(left) * int(right)
    for i in range(len(columns) - 1, 0, -1):
        carry, columns[i] = divmod(columns[i], 10)
        columns[i - 1] += carry
    return "".join(map(str, columns)).lstrip("0") or "0"


def reverse(n):
    result = 0
    while n:
        digit = n % (-10 if n < 0 else 10)
        n = (n - digit) // 10
        if (
            result > 214748364 or (result == 214748364 and digit > 7)
            or result < -214748364 or (result == -214748364 and digit < -8)
        ):
            return 0
        result = result * 10 + digit
    return result


assert is_happy(7)
assert not is_happy(2)
assert plus_one([2, 9, 9]) == [3, 0, 0]
assert plus_one([9, 9]) == [1, 0, 0]
assert power(2, -3) == 0.125
assert power(-1, -2147483648) == 1
assert multiply("23", "47") == "1081"
assert multiply("0", "88") == "0"
assert reverse(-1200) == -21
assert reverse(1534236469) == 0
assert reverse(-2147483412) == -2143847412
print("11/11 ca đúng")
