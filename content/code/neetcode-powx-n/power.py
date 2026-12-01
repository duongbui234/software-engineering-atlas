def power_linear(x, n):
    if n < 0:
        x = 1 / x
    answer = 1.0
    for _ in range(abs(n)):
        answer *= x
    return answer


def power_binary(x, n):
    if n < 0:
        x = 1 / x
    answer, e = 1.0, abs(n)
    while e > 0:
        if e % 2 == 1:
            answer *= x
        if e > 1:
            x *= x
        e //= 2
    return answer


cases = [
    (3, 5, 243), (2, -5, 0.03125), (-2, 3, -8),
    (0.5, -3, 8), (0, 7, 0), (4, 0, 1), (1.1, 3, 1.331),
    (-1, -2147483648, 1), (-1, 2147483647, -1),
]
for x, n, expected in cases:
    solvers = (power_binary, power_linear) if abs(n) <= 10_000 else (power_binary,)
    for solve in solvers:
        assert abs(solve(x, n) - expected) <= 1e-12 * abs(expected), (solve.__name__, x, n)
print(f"{len(cases)}/{len(cases)} ca đúng")
