def scan(s, low, high):
    reachable = [True] + [False] * (len(s) - 1)
    for i in range(1, len(s)):
        if s[i] == "0":
            reachable[i] = any(reachable[j] for j in range(max(0, i - high), i - low + 1))
    return reachable[-1]


def frontier(s, low, high):
    queue = [0]
    head = scanned = 0
    while head < len(queue):
        i = queue[head]
        head += 1
        if i == len(s) - 1:
            return True
        end = min(len(s) - 1, i + high)
        for j in range(max(i + low, scanned + 1), end + 1):
            if s[j] == "0":
                queue.append(j)
        scanned = end
    return False


def window(s, low, high):
    reachable = [True] + [False] * (len(s) - 1)
    count = 0
    for i in range(1, len(s)):
        enter = i - low
        leave = i - high - 1
        if enter >= 0 and reachable[enter]:
            count += 1
        if leave >= 0 and reachable[leave]:
            count -= 1
        reachable[i] = s[i] == "0" and count > 0
    return reachable[-1]


cases = [
    ('0010010', 2, 3, True),
    ('0011110', 2, 3, False),
    ('00', 1, 1, True),
    ('01', 1, 1, False),
    ('000100', 2, 2, False),
    ('00100', 1, 2, True),
    ('0101000', 2, 3, True),
    ('0000001', 1, 5, False),
    ('0000000', 4, 4, False),
]
for s, low, high, expected in cases:
    for solve in (scan, frontier, window):
        assert solve(s, low, high) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
