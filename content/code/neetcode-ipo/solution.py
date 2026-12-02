from heapq import heappop, heappush


def brute(k, w, profits, capital):
    used = [False] * len(profits)

    def visit(remaining, funds):
        best = funds
        if remaining:
            for i, profit in enumerate(profits):
                if used[i] or capital[i] > funds:
                    continue
                used[i] = True
                best = max(best, visit(remaining - 1, funds + profit))
                used[i] = False
        return best

    return visit(min(k, len(profits)), w)


def by_scan(k, w, profits, capital):
    used = [False] * len(profits)
    for _ in range(k):
        best = -1
        for i, profit in enumerate(profits):
            if not used[i] and capital[i] <= w and (best < 0 or profit > profits[best]):
                best = i
        if best < 0 or profits[best] == 0:
            break
        used[best] = True
        w += profits[best]
    return w


def by_heap(k, w, profits, capital):
    projects = sorted(zip(capital, profits))
    ready = []
    next_project = 0
    for _ in range(k):
        while next_project < len(projects) and projects[next_project][0] <= w:
            heappush(ready, -projects[next_project][1])
            next_project += 1
        if not ready:
            break
        profit = -heappop(ready)
        if profit == 0:
            break
        w += profit
    return w


cases = [
    (2, 1, [2, 8, 4], [1, 3, 2], 11), (1, 3, [7, 4], [3, 0], 10),
    (4, 0, [2, 8], [1, 2], 0), (5, 0, [0, 8], [0, 1], 0),
    (5, 4, [1, 2], [4, 4], 7), (2, 0, [2, 2, 9], [0, 0, 2], 11),
    (1, 10**9, [10000], [10**9], 1000010000), (3, 2, [1, 1, 6, 10], [2, 3, 4, 9], 10),
]
for k, w, profits, capital, expected in cases:
    for solve in (brute, by_scan, by_heap):
        assert solve(k, w, profits, capital) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
