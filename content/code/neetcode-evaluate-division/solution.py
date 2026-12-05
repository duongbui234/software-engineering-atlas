# LeetCode 399. Evaluate Division: DFS mỗi truy vấn và union-find có trọng số.
# Chạy: python3 solution.py


def calc_by_dfs(equations, values, queries):
    """Đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS."""
    adj = {}
    for (a, b), v in zip(equations, values):
        adj.setdefault(a, []).append((b, v))
        adj.setdefault(b, []).append((a, 1 / v))
    out = []
    for c, d in queries:
        if c not in adj or d not in adj:
            out.append(-1.0)
            continue
        seen, stack, answer = {c}, [(c, 1.0)], -1.0
        while stack:
            x, product = stack.pop()
            if x == d:
                answer = product
                break
            for y, w in adj[x]:
                if y not in seen:
                    seen.add(y)
                    stack.append((y, product * w))
        out.append(answer)
    return out


def calc_by_weighted_dsu(equations, values, queries):
    """ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc."""
    parent, ratio = {}, {}

    def find(x):
        p = parent[x]
        if p == x:
            return x
        root = find(p)
        ratio[x] *= ratio[p]
        parent[x] = root
        return root

    for (a, b), v in zip(equations, values):
        for var in (a, b):
            if var not in parent:
                parent[var], ratio[var] = var, 1.0
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            ratio[ra] = v * ratio[b] / ratio[a]
    out = []
    for c, d in queries:
        if c not in parent or d not in parent or find(c) != find(d):
            out.append(-1.0)
        else:
            out.append(ratio[c] / ratio[d])
    return out


# ---- kiểm tra ----
def generated():
    def h(i):
        return i % 5 + 1 + i / 10

    equations, values = [], []
    for i in range(1, 30):
        j = (i * 7 + 3) % i
        equations.append([f"v{i}", f"v{j}"])
        values.append(h(i) / h(j))
    queries, want = [], []
    for i in range(0, 30, 3):
        for j in range(0, 30, 4):
            queries.append([f"v{i}", f"v{j}"])
            want.append(h(i) / h(j))
    queries.append(["v1", "zz"])
    want.append(-1.0)
    return equations, values, queries, want


cases = [
    (
        [["x", "y"], ["y", "z"]],
        [3, 4],
        [["x", "z"], ["z", "x"], ["y", "x"], ["x", "x"], ["w", "w"], ["x", "w"]],
        [12, 1 / 12, 1 / 3, 1, -1, -1],
    ),
    ([["p", "q"], ["r", "s"]], [2, 5], [["p", "s"], ["q", "p"], ["s", "r"]], [-1, 0.5, 0.2]),
    ([["a", "b"], ["b", "c"], ["a", "c"]], [2, 3, 6], [["c", "a"], ["b", "b"]], [1 / 6, 1]),
    (
        [["a", "b"], ["c", "d"], ["b", "d"]],
        [2, 3, 5],
        [["a", "c"], ["d", "a"], ["c", "b"]],
        [10 / 3, 1 / 10, 3 / 5],
    ),
    ([["k1", "k2"]], [1.5], [["k2", "k1"], ["k1", "k3"]], [2 / 3, -1]),
    ([["1", "01"], ["01", "10"]], [2, 3], [["1", "10"], ["10", "1"], ["01", "01"], ["1", "2"]], [6, 1 / 6, 1, -1]),
    generated(),
]


def close(got, want):
    return abs(got - want) <= 1e-9 * max(1, abs(want))


ok = 0
for equations, values, queries, want in cases:
    a = calc_by_dfs(equations, values, queries)
    b = calc_by_weighted_dsu(equations, values, queries)
    if all(close(a[i], w) and close(b[i], w) for i, w in enumerate(want)):
        ok += 1
    else:
        print("sai:", equations[:2], a, b)
print(f"{ok}/{len(cases)} ca đúng")
