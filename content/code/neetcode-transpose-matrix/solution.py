# LeetCode 867: Transpose Matrix. Chạy: python3 solution.py

# BEGIN SOLUTION
# Cách 1: ma trận mới n × m. Ô (i, j) của bản gốc sang ô (j, i) của bản mới.
def transpose(matrix: list[list[int]]) -> list[list[int]]:
    m, n = len(matrix), len(matrix[0])
    # mỗi hàng là một list riêng; [[0] * m] * n sẽ dùng chung một hàng
    res = [[0] * m for _ in range(n)]
    for i in range(m):
        for j in range(n):
            res[j][i] = matrix[i][j]
    return res


# Cùng việc đó trong một dòng. zip(*matrix) trả tuple, nên đổi từng hàng sang list.
def transpose_zip(matrix: list[list[int]]) -> list[list[int]]:
    return [list(row) for row in zip(*matrix)]


# Cách 2: chỉ khi m = n. Tráo a[i][j] với a[j][i] ở nửa trên đường chéo, ngay trên bản gốc.
def transpose_square_in_place(a: list[list[int]]) -> None:
    n = len(a)
    for i in range(n):
        for j in range(i + 1, n):
            a[i][j], a[j][i] = a[j][i], a[i][j]


# Cách 3: ma trận chữ nhật nằm phẳng trong một mảng (hàng nối hàng).
# Ô ở vị trí p = i·n + j phải sang vị trí j·m + i. Phép chuyển chỗ này tách thành
# các vòng; đi hết từng vòng, mỗi bước đặt phần tử đang cầm vào chỗ mới.
def transpose_flat_in_place(buf: list[int], m: int, n: int) -> None:
    size = m * n
    done = bytearray(size)
    for start in range(1, size - 1):  # ô đầu và ô cuối không đổi chỗ
        if done[start]:
            continue
        p, carry = start, buf[start]
        while True:
            nxt = (p % n) * m + p // n
            buf[nxt], carry = carry, buf[nxt]
            done[nxt] = 1
            p = nxt
            if p == start:
                break
# END SOLUTION


# ---- kiểm tra
cases = [
    ([[1, 2, 3], [4, 5, 6]], [[1, 4], [2, 5], [3, 6]]),
    ([[1, 2], [3, 4]], [[1, 3], [2, 4]]),
    ([[7]], [[7]]),
    ([[1, 2, 3, 4]], [[1], [2], [3], [4]]),
    ([[1], [2], [3]], [[1, 2, 3]]),
    ([[-10**9, 5], [0, 10**9], [3, -3]], [[-10**9, 0, 3], [5, 10**9, -3]]),
    ([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[1, 4, 7], [2, 5, 8], [3, 6, 9]]),
]


def all_agree(a: list[list[int]], expected: list[list[int]]) -> bool:
    m, n = len(a), len(a[0])
    if transpose(a) != expected or transpose_zip(a) != expected:
        return False
    buf = [v for row in a for v in row]
    transpose_flat_in_place(buf, m, n)
    if [buf[j * m:(j + 1) * m] for j in range(n)] != expected:
        return False
    if m == n:
        copy = [row[:] for row in a]
        transpose_square_in_place(copy)
        if copy != expected:
            return False
    return True


ok = 0
for a, expected in cases:
    if all_agree(a, expected):
        ok += 1
    else:
        print(f"sai ở {a}")

# Ca 8: 200 ma trận ngẫu nhiên tới 7 × 7 (bộ sinh Park-Miller cố định):
# các cách khớp với định nghĩa, và transpose hai lần trả lại bản gốc.
seed = 2024


def rand(k: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % k


agree = True
for _ in range(200):
    m = 1 + rand(7)
    n = 1 + rand(7)
    a = [[rand(100) - 50 for _ in range(n)] for _ in range(m)]
    expected = [[a[i][j] for i in range(m)] for j in range(n)]
    if not all_agree(a, expected) or transpose(transpose(a)) != a:
        agree = False
        print(f"lệch ở {a}")
if agree:
    ok += 1
print(f"{ok}/{len(cases) + 1} ca đúng")
