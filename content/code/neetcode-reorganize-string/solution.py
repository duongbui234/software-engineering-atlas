from heapq import heapify, heappop, heappush


def counts(s):
    left = [0] * 26
    for ch in s:
        left[ord(ch) - 97] += 1
    return left


def brute(s):
    left = counts(s)
    path = []

    def visit():
        if len(path) == len(s):
            return True
        for i in range(26):
            if not left[i] or (path and path[-1] == i):
                continue
            left[i] -= 1
            path.append(i)
            if visit():
                return True
            path.pop()
            left[i] += 1
        return False

    return "".join(chr(i + 97) for i in path) if visit() else ""


def by_heap(s):
    queue = [(-n, i) for i, n in enumerate(counts(s)) if n]
    heapify(queue)
    held = (0, -1)
    out = []
    while queue:
        neg_count, i = heappop(queue)
        out.append(chr(i + 97))
        if held[0] < 0:
            heappush(queue, held)
        held = (neg_count + 1, i)
    return "".join(out) if held[0] == 0 else ""


def by_slots(s):
    left = counts(s)
    most = left.index(max(left))
    if left[most] > (len(s) + 1) // 2:
        return ""
    out = [""] * len(s)
    slot = 0
    for i in [most] + [j for j in range(26) if j != most]:
        for _ in range(left[i]):
            if slot >= len(s):
                slot = 1
            out[slot] = chr(i + 97)
            slot += 2
    return "".join(out)


cases = [
    ("g", True), ("kkjkj", True), ("vvvvx", False), ("aabbcc", True),
    ("bbbddd", True), ("xxxxxyyyyyz", True), ("z" * 251 + "a" * 249, False),
    ("m" * 250 + "n" * 250, True),
]
for s, possible in cases:
    outputs = [by_heap(s), by_slots(s)]
    if len(s) <= 12:
        outputs.append(brute(s))
    for out in outputs:
        assert bool(out) == possible
        if possible:
            assert counts(out) == counts(s)
            assert all(a != b for a, b in zip(out, out[1:]))
print(f"{len(cases)}/{len(cases)} ca đúng")
