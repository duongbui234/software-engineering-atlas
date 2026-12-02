def cal_points(operations):
    scores = []
    for op in operations:
        if op == "C":
            scores.pop()
        elif op == "D":
            scores.append(2 * scores[-1])
        elif op == "+":
            scores.append(scores[-2] + scores[-1])
        else:
            scores.append(int(op))
    return sum(scores)


cases = [
    (['-4', '6', '+', 'D', 'C', '+'], 12),
    (['7', 'C'], 0),
    (['-3', 'D', '+'], -18),
    (['1', '2', '+', '+'], 11),
    (['3', 'C', '-8', 'D'], -24),
    (['0', 'D', 'C', '0', '+'], 0),
    (['30000', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D'], 983010000),
]
for given, expected in cases:
    assert cal_points(given) == expected, given
print(f"{len(cases)}/{len(cases)} ca đúng")
