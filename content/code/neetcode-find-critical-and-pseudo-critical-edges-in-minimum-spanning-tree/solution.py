# LeetCode 1489 · Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree
# Kruskal một lần lấy giá MST, rồi với từng cạnh chạy lại Kruskal khi bỏ nó và khi ép nó.
# Đối chiếu với định nghĩa: duyệt mọi tập n - 1 cạnh trên đồ thị nhỏ.
# Chạy: python3 solution.py
from itertools import combinations


class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a
        self.size[a] += self.size[b]
        return True


# BEGIN SOLUTION
def find_critical_and_pseudo_critical_edges(n, edges):
    order = sorted(range(len(edges)), key=lambda i: edges[i][2])

    def mst_weight(skip, force):
        dsu = DSU(n)
        weight = used = 0
        if force >= 0:
            a, b, w = edges[force]
            dsu.union(a, b)
            weight, used = w, 1
        for i in order:
            if i == skip:
                continue
            a, b, w = edges[i]
            if dsu.union(a, b):
                weight += w
                used += 1
        return weight if used == n - 1 else float("inf")

    base = mst_weight(-1, -1)
    critical, pseudo = [], []
    for i in range(len(edges)):
        if mst_weight(i, -1) > base:
            critical.append(i)  # thiếu nó thì đắt hơn hoặc đứt
        elif mst_weight(-1, i) == base:
            pseudo.append(i)  # có nó vẫn đạt giá tốt nhất
    return [critical, pseudo]
# END SOLUTION


def brute_force(n, edges):
    best, in_all, in_some = float("inf"), set(), set()
    for pick in combinations(range(len(edges)), n - 1):
        dsu = DSU(n)
        if not all(dsu.union(edges[i][0], edges[i][1]) for i in pick):
            continue
        w = sum(edges[i][2] for i in pick)
        if w < best:
            best, in_all, in_some = w, set(pick), set(pick)
        elif w == best:
            in_all &= set(pick)
            in_some |= set(pick)
    return [sorted(in_all), sorted(in_some - in_all)]


seed = 2026


def rand(n):
    global seed
    seed = seed * 48271 % 2147483647
    return seed % n


def random_graph(n, extra_one_in, max_w):
    edges, has = [], set()
    for v in range(1, n):
        u = rand(v)
        edges.append([u, v, 1 + rand(max_w)])
        has.add((u, v))
    for a in range(n):
        for b in range(a + 1, n):
            if (a, b) not in has and rand(extra_one_in) == 0:
                edges.append([a, b, 1 + rand(max_w)])
    return edges


def same(got, want):
    return [sorted(x) for x in got] == want


cases = [
    (3, [[0, 1, 1], [1, 2, 2], [0, 2, 3]], [[0, 1], []]),
    (3, [[0, 1, 1], [1, 2, 1], [0, 2, 1]], [[], [0, 1, 2]]),
    (4, [[0, 1, 5], [1, 2, 3], [2, 3, 7]], [[0, 1, 2], []]),
    (4, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 0, 1], [0, 2, 2]], [[], [0, 1, 2, 3]]),
    (5, [[0, 1, 1], [1, 2, 1], [2, 0, 1], [2, 3, 4], [3, 4, 2], [2, 4, 2]], [[4, 5], [0, 1, 2]]),
    (2, [[0, 1, 1000]], [[0], []]),
]
ok = 0
for n, edges, want in cases:
    if same(find_critical_and_pseudo_critical_edges(n, edges), want):
        ok += 1
    else:
        print("sai:", n, edges)
agree = True
for _ in range(200):
    n = 2 + rand(5)
    edges = random_graph(n, 2, 3)
    if not same(find_critical_and_pseudo_critical_edges(n, edges), brute_force(n, edges)):
        agree = False
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
