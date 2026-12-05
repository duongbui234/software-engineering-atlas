import random
from collections import deque


# BEGIN SOLUTION
def adjacency(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    return adj


# BFS từ start, trả về khoảng cách tới mọi đỉnh.
def distances_from(adj, start):
    dist = [-1] * len(adj)
    dist[start] = 0
    queue = deque([start])
    while queue:
        x = queue.popleft()
        for y in adj[x]:
            if dist[y] == -1:
                dist[y] = dist[x] + 1
                queue.append(y)
    return dist


# Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
def roots_by_brute_force(n, edges):
    adj = adjacency(n, edges)
    heights = [max(distances_from(adj, r)) for r in range(n)]
    best = min(heights)
    return [r for r in range(n) if heights[r] == best]


# Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
def find_min_height_trees(n, edges):
    if n == 1:
        return [0]
    adj = adjacency(n, edges)
    degree = [len(a) for a in adj]
    leaves = [i for i in range(n) if degree[i] == 1]
    remaining = n
    while remaining > 2:
        remaining -= len(leaves)
        next_leaves = []
        for leaf in leaves:
            for y in adj[leaf]:
                degree[y] -= 1
                if degree[y] == 1:
                    next_leaves.append(y)
        leaves = next_leaves
    return leaves


# Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
def roots_by_diameter(n, edges):
    adj = adjacency(n, edges)
    from_zero = distances_from(adj, 0)
    a = from_zero.index(max(from_zero))
    from_a = distances_from(adj, a)
    b = from_a.index(max(from_a))
    # Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
    path = [b]
    while path[-1] != a:
        x = path[-1]
        path.append(next(y for y in adj[x] if from_a[y] == from_a[x] - 1))
    mid = (len(path) - 1) // 2
    return [path[mid]] if len(path) % 2 == 1 else [path[mid], path[mid + 1]]
# END SOLUTION


solvers = [roots_by_brute_force, find_min_height_trees, roots_by_diameter]
cases = [
    (1, [], [0]),
    (2, [[0, 1]], [0, 1]),
    (4, [[1, 0], [1, 2], [1, 3]], [1]),
    (6, [[3, 0], [3, 1], [3, 2], [3, 4], [5, 4]], [3, 4]),
    (7, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]], [3]),
]
ok = sum(all(sorted(s(n, e)) == sorted(exp) for s in solvers) for n, e, exp in cases)
total = len(cases) + 1
rng = random.Random(310)
agree = True
for _ in range(300):
    n = rng.randint(1, 60)
    edges = [[i, rng.randrange(i)] for i in range(1, n)]
    answers = [sorted(s(n, edges)) for s in solvers]
    if answers[0] != answers[1] or answers[1] != answers[2]:
        agree = False
ok += agree
print(f"{ok}/{total} ca đúng")
