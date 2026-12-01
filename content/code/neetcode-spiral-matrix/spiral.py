# Spiral Matrix (LeetCode 54): ma trận m×n, không nhất thiết vuông, đi theo chiều kim đồng hồ
# Quy ước: hàng trên → cột phải → hàng dưới → cột trái, mỗi lần đi hết một cạnh thì co biên đó vào
# Chạy: python3 -B spiral.py

import math


# Trọng tài: mô phỏng bốn hướng phải/xuống/trái/lên bằng ma trận visited, đổi hướng khi ô kế tiếp
# ra ngoài biên hoặc đã đi qua. Cách viết độc lập với cách chính, dùng để đối chiếu.
def spiral_order_sim(matrix):
    m, n = len(matrix), len(matrix[0])
    visited = [[False] * n for _ in range(m)]
    dirs = [(0, 1), (1, 0), (0, -1), (-1, 0)]  # phải, xuống, trái, lên
    res = []
    row, col, d = 0, 0, 0
    for _ in range(m * n):
        res.append(matrix[row][col])
        visited[row][col] = True
        nr, nc = row + dirs[d][0], col + dirs[d][1]
        if nr < 0 or nr >= m or nc < 0 or nc >= n or visited[nr][nc]:
            d = (d + 1) % 4
        row += dirs[d][0]
        col += dirs[d][1]
    return res


# Cách chính: bốn biên top/bottom/left/right, không cần ma trận phụ nào
def spiral_order(matrix):
    res = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for col in range(left, right + 1):
            res.append(matrix[top][col])
        top += 1
        if top > bottom:
            break  # ma trận chỉ còn 1 hàng: đừng đi lại hàng đó theo cột phải
        for row in range(top, bottom + 1):
            res.append(matrix[row][right])
        right -= 1
        if left > right:
            break  # chỉ còn 1 cột: đừng đi lại theo hàng dưới
        for col in range(right, left - 1, -1):
            res.append(matrix[bottom][col])
        bottom -= 1
        if top > bottom:
            break
        for row in range(bottom, top - 1, -1):
            res.append(matrix[row][left])
        left += 1
    return res


# Sai lầm A: giả định ma trận vuông, lấy luôn số hàng làm số cột
def spiral_order_square_bug(matrix):
    res = []
    size = len(matrix)  # BUG: bỏ qua số cột thật của matrix[0]
    top, bottom = 0, size - 1
    left, right = 0, size - 1

    def get(r, c):
        if 0 <= r < len(matrix) and 0 <= c < len(matrix[r]):
            return matrix[r][c]
        return math.nan

    while top <= bottom and left <= right:
        for col in range(left, right + 1):
            res.append(get(top, col))
        top += 1
        if top > bottom:
            break
        for row in range(top, bottom + 1):
            res.append(get(row, right))
        right -= 1
        if left > right:
            break
        for col in range(right, left - 1, -1):
            res.append(get(bottom, col))
        bottom -= 1
        if top > bottom:
            break
        for row in range(bottom, top - 1, -1):
            res.append(get(row, left))
        left += 1
    return res


# Sai lầm B: thiếu hai lần kiểm tra biên giữa các cạnh
def spiral_order_no_check_bug(matrix):
    res = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for col in range(left, right + 1):
            res.append(matrix[top][col])
        top += 1
        for row in range(top, bottom + 1):
            res.append(matrix[row][right])
        right -= 1
        for col in range(right, left - 1, -1):
            res.append(matrix[bottom][col])
        bottom -= 1
        for row in range(bottom, top - 1, -1):
            res.append(matrix[row][left])
        left += 1
    return res


def build_matrix(m, n, v):
    return [[((v * 97 + m * 31 + n * 19 + i * 13 + j * 7) % 201) - 100 for j in range(n)] for i in range(m)]


def main():
    hard_cases = [
        ([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [1, 2, 3, 6, 9, 8, 7, 4, 5]),
        ([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]),
        ([[7]], [7]),
        ([[1, 2, 3, 4, 5]], [1, 2, 3, 4, 5]),
        ([[1], [2], [3], [4]], [1, 2, 3, 4]),
        ([[1, 2], [3, 4]], [1, 2, 4, 3]),
        ([[1, 2, 3], [4, 5, 6]], [1, 2, 3, 6, 5, 4]),
        ([[1, 2], [3, 4], [5, 6]], [1, 2, 4, 6, 5, 3]),
        ([[-1, -2], [-3, -4]], [-1, -2, -4, -3]),
    ]
    ok = sum(1 for matrix, expected in hard_cases if spiral_order(matrix) == expected)
    print(f"{ok}/{len(hard_cases)} ca đúng")

    total = ok_main = fail_square = fail_no_check = 0
    for m in range(1, 9):
        for n in range(1, 9):
            for v in range(3):
                matrix = build_matrix(m, n, v)
                total += 1
                ref = spiral_order_sim(matrix)
                if spiral_order(matrix) == ref:
                    ok_main += 1
                if spiral_order_square_bug(matrix) != ref:
                    fail_square += 1
                if spiral_order_no_check_bug(matrix) != ref:
                    fail_no_check += 1
    print(f"{ok_main}/{total} ca đúng (đối chiếu mô phỏng bốn hướng)")
    print(f"Giả định ma trận vuông: sai {fail_square}/{total} ca")
    print(f"Thiếu kiểm tra biên giữa các cạnh: sai {fail_no_check}/{total} ca")


if __name__ == "__main__":
    main()
