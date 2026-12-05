# LeetCode 63. Unique Paths II: đếm đường đi qua lưới có vật cản.
from functools import lru_cache


# ---- lời giải
def paths_memo(grid):
    m, n = len(grid), len(grid[0])

    @lru_cache(maxsize=None)
    def walk(r, c):
        if r >= m or c >= n or grid[r][c] == 1:
            return 0
        if r == m - 1 and c == n - 1:
            return 1
        return walk(r + 1, c) + walk(r, c + 1)

    return walk(0, 0)


def paths_row(grid):
    n = len(grid[0])
    row = [0] * n
    row[0] = 1
    for line in grid:
        for c in range(n):
            if line[c] == 1:
                row[c] = 0
            elif c > 0:
                row[c] += row[c - 1]
    return row[n - 1]
# ---- hết lời giải


def paths_table(grid):
    m, n = len(grid), len(grid[0])
    ways = [[0] * n for _ in range(m)]
    for r in range(m):
        for c in range(n):
            if grid[r][c] == 1:
                continue
            if r == 0 and c == 0:
                ways[r][c] = 1
            else:
                ways[r][c] = (ways[r - 1][c] if r > 0 else 0) + (ways[r][c - 1] if c > 0 else 0)
    return ways[m - 1][n - 1]


def paths_brute(grid, r=0, c=0):
    m, n = len(grid), len(grid[0])
    if r >= m or c >= n or grid[r][c] == 1:
        return 0
    if r == m - 1 and c == n - 1:
        return 1
    return paths_brute(grid, r + 1, c) + paths_brute(grid, r, c + 1)


# ---- kiểm tra
def filled(m, n, v=0):
    return [[v] * n for _ in range(m)]


walled = filled(100, 100)
for r in range(1, 100):
    walled[r][98] = 1

cases = [
    ([[0, 0, 0], [0, 1, 0], [0, 0, 0]], 2),
    ([[0, 1], [0, 0]], 1),
    ([[1]], 0),
    ([[0]], 1),
    ([[0, 0], [0, 1]], 0),
    ([[0, 1, 0, 0]], 0),
    ([[0], [0], [1], [0]], 0),
    (filled(17, 18), 1166803110),
    (walled, 1),
]

seed = 20261205


def rand():
    global seed
    seed = seed * 48271 % 2147483647
    return seed / 2147483647


ok = sum(1 for g, want in cases if paths_memo(g) == want and paths_row(g) == want and paths_table(g) == want)
agree = True
for _ in range(300):
    m, n = 1 + int(rand() * 8), 1 + int(rand() * 8)
    g = [[1 if rand() < 0.25 else 0 for _ in range(n)] for _ in range(m)]
    want = paths_brute(g)
    if paths_memo(g) != want or paths_row(g) != want or paths_table(g) != want:
        agree = False
ok += agree
print(f"{ok}/{len(cases) + 1} ca đúng")
