# LeetCode 463. Island Perimeter: ba cách đếm chu vi của một hòn đảo.
# Chạy: python3 solution.py

DIRS = ((1, 0), (-1, 0), (0, 1), (0, -1))


def perimeter_by_count(grid):
    """Mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh."""
    perimeter = 0
    for r, row in enumerate(grid):
        for c, cell in enumerate(row):
            if cell != 1:
                continue
            perimeter += 4
            if r > 0 and grid[r - 1][c] == 1:  # cặp với ô phía trên
                perimeter -= 2
            if c > 0 and row[c - 1] == 1:  # cặp với ô bên trái
                perimeter -= 2
    return perimeter


def perimeter_by_sides(grid):
    """Với mỗi ô đất, đếm mặt nhìn ra nước hoặc ra ngoài lưới."""
    rows, cols = len(grid), len(grid[0])
    perimeter = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] != 1:
                continue
            for dr, dc in DIRS:
                nr, nc = r + dr, c + dc
                if not (0 <= nr < rows and 0 <= nc < cols) or grid[nr][nc] == 0:
                    perimeter += 1
    return perimeter


def perimeter_by_dfs(grid):
    """Tô vùng từ ô đất đầu tiên bằng ngăn xếp tự quản lý."""
    rows, cols = len(grid), len(grid[0])
    start = next(((r, c) for r in range(rows) for c in range(cols) if grid[r][c] == 1), None)
    if start is None:
        return 0
    seen = {start}
    stack = [start]
    perimeter = 0
    while stack:
        r, c = stack.pop()
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if not (0 <= nr < rows and 0 <= nc < cols) or grid[nr][nc] == 0:
                perimeter += 1
            elif (nr, nc) not in seen:
                seen.add((nr, nc))  # đánh dấu khi đưa vào ngăn xếp
                stack.append((nr, nc))
    return perimeter


def perimeter_by_recursion(grid):
    """Cùng ý cách 3 nhưng đệ quy: mỗi ô đất thêm một tầng gọi hàm."""
    rows, cols = len(grid), len(grid[0])
    seen = set()

    def visit(r, c):
        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] == 0:
            return 1
        if (r, c) in seen:
            return 0
        seen.add((r, c))
        return sum(visit(r + dr, c + dc) for dr, dc in DIRS)

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1:
                return visit(r, c)
    return 0


def snake_grid(n):
    """Hàng chẵn toàn đất, hàng lẻ chỉ một ô nối ở hai mép xen kẽ."""
    grid = [[0] * n for _ in range(n)]
    for r in range(n):
        if r % 2 == 0:
            grid[r] = [1] * n
        else:
            grid[r][n - 1 if r % 4 == 1 else 0] = 1
    return grid


seed = 463


def next_rand():
    global seed
    seed = seed * 48271 % 2147483647
    return seed


cases = [
    ("một ô", [[1]], 4),
    ("một ô cạnh nước", [[1, 0]], 4),
    ("khối 2 × 2", [[1, 1], [1, 1]], 8),
    ("dấu cộng", [[0, 1, 0], [1, 1, 1], [0, 1, 0]], 12),
    ("một hàng 4 ô", [[1, 1, 1, 1]], 10),
    ("chữ L", [[1, 0], [1, 0], [1, 1]], 10),
    ("rắn 100 × 100", snake_grid(100), 10102),
]

ok = 0
total = len(cases) + 1
for name, grid, want in cases:
    got = [perimeter_by_count(grid), perimeter_by_sides(grid), perimeter_by_dfs(grid)]
    if all(g == want for g in got):
        ok += 1
    else:
        print(f"SAI {name}: muốn {want}, được {got}")

random_ok = True
for _ in range(200):
    rows, cols = 1 + next_rand() % 12, 1 + next_rand() % 12
    grid = [[1 if next_rand() % 100 < 45 else 0 for _ in range(cols)] for _ in range(rows)]
    if perimeter_by_count(grid) != perimeter_by_sides(grid):
        random_ok = False
if random_ok:
    ok += 1
else:
    print("SAI: 200 lưới ngẫu nhiên")

# Bản đệ quy chạy được trên lưới nhỏ nhưng vỡ trên con rắn 5 050 ô đất.
print("đệ quy, dấu cộng:", perimeter_by_recursion([[0, 1, 0], [1, 1, 1], [0, 1, 0]]))
try:
    perimeter_by_recursion(snake_grid(100))
    print("đệ quy, rắn 100 × 100: chạy xong")
except RecursionError:
    print("đệ quy, rắn 100 × 100: RecursionError")

print(f"{ok}/{total} ca đúng")
