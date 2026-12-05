# LeetCode 1631 · Path With Minimum Effort
# Ba cách: Dijkstra minimax, tìm nhị phân trên ngưỡng + BFS, Kruskal + Union-Find.
# Chạy: python3 solution.py
import heapq
from collections import deque

DIRS = ((1, 0), (-1, 0), (0, 1), (0, -1))


# BEGIN SOLUTION
def minimum_effort_dijkstra(heights):
    rows, cols = len(heights), len(heights[0])
    best = [[float("inf")] * cols for _ in range(rows)]
    best[0][0] = 0
    heap = [(0, 0, 0)]
    while heap:
        effort, r, c = heapq.heappop(heap)
        if effort > best[r][c]:
            continue  # bản ghi cũ
        if r == rows - 1 and c == cols - 1:
            return effort
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols:
                nxt = max(effort, abs(heights[nr][nc] - heights[r][c]))
                if nxt < best[nr][nc]:
                    best[nr][nc] = nxt
                    heapq.heappush(heap, (nxt, nr, nc))
    return 0


def minimum_effort_binary_search(heights):
    lo, hi = 0, 1_000_000
    while lo < hi:
        mid = (lo + hi) // 2
        if reachable(heights, mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


def reachable(heights, limit):
    rows, cols = len(heights), len(heights[0])
    seen = [[False] * cols for _ in range(rows)]
    seen[0][0] = True
    queue = deque([(0, 0)])
    while queue:
        r, c = queue.popleft()
        if r == rows - 1 and c == cols - 1:
            return True
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and not seen[nr][nc] \
                    and abs(heights[nr][nc] - heights[r][c]) <= limit:
                seen[nr][nc] = True
                queue.append((nr, nc))
    return False


def minimum_effort_kruskal(heights):
    rows, cols = len(heights), len(heights[0])
    last = rows * cols - 1
    if last == 0:
        return 0
    edges = []
    for r in range(rows):
        for c in range(cols):
            if c + 1 < cols:
                edges.append((abs(heights[r][c] - heights[r][c + 1]), r * cols + c, r * cols + c + 1))
            if r + 1 < rows:
                edges.append((abs(heights[r][c] - heights[r + 1][c]), r * cols + c, (r + 1) * cols + c))
    edges.sort()
    parent = list(range(rows * cols))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for w, a, b in edges:
        parent[find(a)] = find(b)
        if find(0) == find(last):
            return w
    return 0
# END SOLUTION


seed = 2026


def rand(n):
    global seed
    seed = seed * 48271 % 2147483647
    return seed % n


cases = [
    ([[5]], 0),
    ([[1, 10, 1], [1, 10, 1], [1, 1, 1]], 0),
    ([[1, 3], [6, 2]], 2),
    ([[1, 9, 1, 2, 3], [2, 9, 2, 9, 4], [3, 4, 3, 9, 5]], 1),
    ([[1, 4, 2, 8]], 6),
    ([[3], [3], [10]], 7),
]
solvers = [minimum_effort_dijkstra, minimum_effort_binary_search, minimum_effort_kruskal]
ok = 0
for grid, want in cases:
    if all(f(grid) == want for f in solvers):
        ok += 1
    else:
        print("sai:", grid)
agree = True
for _ in range(300):
    rows, cols = 1 + rand(6), 1 + rand(6)
    grid = [[1 + rand(20) for _ in range(cols)] for _ in range(rows)]
    a = minimum_effort_dijkstra(grid)
    if minimum_effort_binary_search(grid) != a or minimum_effort_kruskal(grid) != a:
        agree = False
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
