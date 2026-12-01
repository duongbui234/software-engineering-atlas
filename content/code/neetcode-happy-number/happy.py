def digit_square_sum(n):
    total = 0
    while n > 0:
        n, digit = divmod(n, 10)
        total += digit * digit
    return total


def happy_set(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = digit_square_sum(n)
    return n == 1


def happy_floyd(n):
    slow = digit_square_sum(n)
    fast = digit_square_sum(slow)
    while slow != fast:
        slow = digit_square_sum(slow)
        fast = digit_square_sum(digit_square_sum(fast))
    return slow == 1


cases = [(1, True), (7, True), (23, True), (4, False), (11, False), (2147483647, False)]
for n, want in cases:
    assert happy_set(n) == happy_floyd(n) == want, n
for n in range(1, 10001):
    assert happy_set(n) == happy_floyd(n), n
print(f"{len(cases)}/{len(cases)} ca đúng")
