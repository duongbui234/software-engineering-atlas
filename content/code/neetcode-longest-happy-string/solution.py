from heapq import heapify, heappop, heappush


def blocked(out, i):
    return len(out) >= 2 and out[-1] == i and out[-2] == i


def brute_length(inventory):
    left = list(inventory)
    path = []

    def visit():
        best = len(path)
        for i in range(3):
            if not left[i] or blocked(path, i):
                continue
            left[i] -= 1
            path.append(i)
            best = max(best, visit())
            path.pop()
            left[i] += 1
        return best

    return visit()


def by_scan(inventory):
    left, out = list(inventory), []
    while True:
        best = -1
        for i in range(3):
            if left[i] and not blocked(out, i) and (best < 0 or left[i] > left[best]):
                best = i
        if best < 0:
            return "".join(chr(i + 97) for i in out)
        out.append(best)
        left[best] -= 1


def by_heap(inventory):
    queue = [(-n, i) for i, n in enumerate(inventory) if n]
    heapify(queue)
    out = []
    while queue:
        first = heappop(queue)
        if blocked(out, first[1]):
            if not queue:
                break
            chosen = heappop(queue)
            heappush(queue, first)
        else:
            chosen = first
        neg_count, i = chosen
        out.append(i)
        if neg_count < -1:
            heappush(queue, (neg_count + 1, i))
    return "".join(chr(i + 97) for i in out)


cases = [
    ([0, 0, 4], 2), ([5, 0, 1], 5), ([2, 2, 2], 6), ([8, 1, 2], 11),
    ([12, 2, 1], 11), ([1, 3, 5], 9), ([100, 0, 0], 2), ([100, 100, 100], 300),
]
for inventory, expected in cases:
    if sum(inventory) <= 15:
        assert brute_length(inventory) == expected
    for out in [by_scan(inventory), by_heap(inventory)]:
        assert len(out) == expected
        assert all(not letter * 3 in out for letter in "abc")
        assert all(out.count(ch) <= n for ch, n in zip("abc", inventory))
print(f"{len(cases)}/{len(cases)} ca đúng")
