# LeetCode 64. Minimum Path Sum: tổng nhỏ nhất từ góc trên trái tới góc dưới phải.
from functools import lru_cache
import math


# ---- lời giải
def min_memo(grid):
    m, n = len(grid), len(grid[0])

    @lru_cache(maxsize=None)
    def cost(r, c):
        if r == m - 1 and c == n - 1:
            return grid[r][c]
        best = math.inf
        if r + 1 < m:
            best = min(best, cost(r + 1, c))
        if c + 1 < n:
            best = min(best, cost(r, c + 1))
        return grid[r][c] + best

    return cost(0, 0)


def min_row(grid):
    n = len(grid[0])
    row = [math.inf] * n
    row[0] = 0
    for line in grid:
        row[0] += line[0]
        for c in range(1, n):
            row[c] = min(row[c], row[c - 1]) + line[c]
    return row[n - 1]
# ---- hết lời giải


def min_in_place(grid):
    m, n = len(grid), len(grid[0])
    for r in range(m):
        for c in range(n):
            if r == 0 and c == 0:
                continue
            up = grid[r - 1][c] if r > 0 else math.inf
            left = grid[r][c - 1] if c > 0 else math.inf
            grid[r][c] += min(up, left)
    return grid[m - 1][n - 1]


def min_brute(grid, r=0, c=0):
    m, n = len(grid), len(grid[0])
    if r == m - 1 and c == n - 1:
        return grid[r][c]
    best = math.inf
    if r + 1 < m:
        best = min(best, min_brute(grid, r + 1, c))
    if c + 1 < n:
        best = min(best, min_brute(grid, r, c + 1))
    return grid[r][c] + best


# ---- kiểm tra
def filled(m, n, v):
    return [[v] * n for _ in range(m)]


def copy(g):
    return [line[:] for line in g]


cases = [
    ([[2, 4, 1], [1, 7, 3], [5, 1, 2]], 11),
    ([[1, 2, 9], [5, 9, 9], [1, 1, 1]], 9),
    ([[0]], 0),
    ([[3, 1, 4, 1, 5]], 14),
    ([[3], [1], [4]], 8),
    (filled(200, 200, 200), 79800),
    (filled(200, 200, 0), 0),
    ([[1, 9, 9, 9], [1, 9, 1, 1], [1, 1, 1, 9], [9, 9, 1, 1]], 7),
]

seed = 20261205


def rand():
    global seed
    seed = seed * 48271 % 2147483647
    return seed / 2147483647


ok = 0
for grid, want in cases:
    before = copy(grid)
    if min_memo(grid) == want and min_row(grid) == want and min_in_place(copy(grid)) == want and grid == before:
        ok += 1
agree = True
for _ in range(300):
    m, n = 1 + int(rand() * 7), 1 + int(rand() * 7)
    g = [[int(rand() * 10) for _ in range(n)] for _ in range(m)]
    want = min_brute(g)
    if min_memo(g) != want or min_row(g) != want or min_in_place(copy(g)) != want:
        agree = False
ok += agree
print(f"{ok}/{len(cases) + 1} ca đúng")
