import random
from collections import deque


# BEGIN SOLUTION
# Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
def graph_of(n, prerequisites):
    nxt = [[] for _ in range(n)]
    for a, b in prerequisites:
        nxt[a].append(b)
    return nxt


# Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
def check_by_dfs(n, prerequisites, queries):
    nxt = graph_of(n, prerequisites)

    def reaches(u, v):
        seen = [False] * n
        seen[u] = True
        stack = [u]
        while stack:
            x = stack.pop()
            for y in nxt[x]:
                if y == v:
                    return True
                if not seen[y]:
                    seen[y] = True
                    stack.append(y)
        return False

    return [reaches(u, v) for u, v in queries]


# Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
def check_by_floyd(n, prerequisites, queries):
    reach = [[False] * n for _ in range(n)]
    for a, b in prerequisites:
        reach[a][b] = True
    for k in range(n):
        row_k = reach[k]
        for i in range(n):
            if reach[i][k]:
                row_i = reach[i]
                for j in range(n):
                    if row_k[j]:
                        row_i[j] = True
    return [reach[u][v] for u, v in queries]


# Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
# before[b] là một số nguyên dùng làm bitset: bit a bật khi a là môn tiên quyết của b.
def check_if_prerequisite(n, prerequisites, queries):
    nxt = graph_of(n, prerequisites)
    indegree = [0] * n
    for _, b in prerequisites:
        indegree[b] += 1
    before = [0] * n
    queue = deque(i for i in range(n) if indegree[i] == 0)
    while queue:
        a = queue.popleft()
        for b in nxt[a]:
            before[b] |= before[a] | (1 << a)
            indegree[b] -= 1
            if indegree[b] == 0:
                queue.append(b)
    return [bool(before[v] >> u & 1) for u, v in queries]
# END SOLUTION


def random_dag(n, p, rng):
    label = list(range(n))
    rng.shuffle(label)
    return [[label[i], label[j]] for i in range(n) for j in range(i + 1, n) if rng.random() < p]


solvers = [check_by_dfs, check_by_floyd, check_if_prerequisite]
cases = [
    (2, [[1, 0]], [[0, 1], [1, 0]], [False, True]),
    (2, [], [[1, 0], [0, 1]], [False, False]),
    (3, [[1, 2], [1, 0], [2, 0]], [[1, 0], [1, 2]], [True, True]),
    (4, [[0, 1], [1, 2], [2, 3]], [[0, 3], [3, 0], [1, 3]], [True, False, True]),
    (5, [[0, 1], [0, 2], [3, 4]], [[0, 4], [3, 4], [1, 2], [0, 2]], [False, True, False, True]),
]
ok = sum(all(solve(n, pre, qs) == exp for solve in solvers) for n, pre, qs, exp in cases)
total = len(cases) + 1
rng = random.Random(1462)
agree = True
for _ in range(200):
    n = rng.randint(2, 31)
    pre = random_dag(n, rng.random() * 0.4, rng)
    qs = []
    for _ in range(40):
        u = rng.randrange(n)
        v = rng.randrange(n - 1)
        qs.append([u, v + 1 if v >= u else v])
    answers = [solve(n, pre, qs) for solve in solvers]
    if answers[0] != answers[1] or answers[1] != answers[2]:
        agree = False
ok += agree
print(f"{ok}/{total} ca đúng")
