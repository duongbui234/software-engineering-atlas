class Node:
    def __init__(self, val, isLeaf, topLeft=None, topRight=None, bottomLeft=None, bottomRight=None):
        self.val = val
        self.isLeaf = isLeaf
        self.topLeft = topLeft
        self.topRight = topRight
        self.bottomLeft = bottomLeft
        self.bottomRight = bottomRight


# BEGIN SOLUTION
# Cách 1: từ trên xuống, quét cả vùng để biết nó có đồng màu không. O(n² log n).
def construct_naive(grid):
    def build(r, c, size):
        first = grid[r][c]
        if all(grid[i][j] == first for i in range(r, r + size) for j in range(c, c + size)):
            return Node(first == 1, True)
        h = size // 2
        return Node(True, False, build(r, c, h), build(r, c + h, h),
                    build(r + h, c, h), build(r + h, c + h, h))
    return build(0, 0, len(grid))


# Cách 2: tổng tiền tố 2D trả lời "vùng này có bao nhiêu ô 1" trong O(1). O(n²).
def construct_prefix(grid):
    n = len(grid)
    s = [[0] * (n + 1) for _ in range(n + 1)]
    for i in range(n):
        for j in range(n):
            s[i + 1][j + 1] = grid[i][j] + s[i][j + 1] + s[i + 1][j] - s[i][j]

    def build(r, c, size):
        ones = s[r + size][c + size] - s[r][c + size] - s[r + size][c] + s[r][c]
        if ones == 0 or ones == size * size:
            return Node(ones > 0, True)
        h = size // 2
        return Node(True, False, build(r, c, h), build(r, c + h, h),
                    build(r + h, c, h), build(r + h, c + h, h))
    return build(0, 0, n)


# Cách 3: từ dưới lên, dựng bốn con trước rồi gộp nếu cả bốn là lá cùng màu. O(n²).
def construct(grid):
    def build(r, c, size):
        if size == 1:
            return Node(grid[r][c] == 1, True)
        h = size // 2
        kids = [build(r, c, h), build(r, c + h, h), build(r + h, c, h), build(r + h, c + h, h)]
        if all(k.isLeaf and k.val == kids[0].val for k in kids):
            return Node(kids[0].val, True)
        return Node(True, False, *kids)
    return build(0, 0, len(grid))
# END SOLUTION


# Lá ghi 1 hoặc 0, nút trong ghi (bốn con theo thứ tự TL, TR, BL, BR).
def show(node):
    if node.isLeaf:
        return "1" if node.val else "0"
    kids = [node.topLeft, node.topRight, node.bottomLeft, node.bottomRight]
    return "(" + "".join(show(k) for k in kids) + ")"


cases = [
    ([[1]], "1"),
    ([[0, 1], [1, 0]], "(0110)"),
    ([[0] * 4 for _ in range(4)], "0"),
    ([[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], "(1000)"),
    ([[0, 0, 1, 0], [0, 0, 0, 1], [1, 1, 1, 1], [1, 1, 1, 1]], "(0(1001)11)"),
]
solvers = [construct_naive, construct_prefix, construct]
ok = sum(all(show(f(grid)) == expected for f in solvers) for grid, expected in cases)

# Ca lớn: lưới 64×64 ghép từ các khối 8×8 đồng màu (MINSTD, seed 42); ba cách phải ra cùng cây.
seed = 42


def nxt():
    global seed
    seed = seed * 48271 % 2147483647
    return seed


blocks = [[nxt() % 2 for _ in range(8)] for _ in range(8)]
big = [[blocks[i >> 3][j >> 3] for j in range(64)] for i in range(64)]
shapes = [show(f(big)) for f in solvers]
if len(set(shapes)) == 1 and "(0000)" not in shapes[0] and "(1111)" not in shapes[0]:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
