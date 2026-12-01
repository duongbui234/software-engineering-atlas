def scan(matrix, top, left, bottom, right):
    total = 0
    for r in range(top, bottom + 1):
        for c in range(left, right + 1):
            total += matrix[r][c]
    return total


class NumMatrix:
    def __init__(self, matrix):
        rows, cols = len(matrix), len(matrix[0])
        self.prefix = [[0] * (cols + 1) for _ in range(rows + 1)]
        for r in range(1, rows + 1):
            row_sum = 0
            for c in range(1, cols + 1):
                row_sum += matrix[r - 1][c - 1]
                self.prefix[r][c] = self.prefix[r - 1][c] + row_sum

    def sum_region(self, top, left, bottom, right):
        p = self.prefix
        return p[bottom + 1][right + 1] - p[top][right + 1] - p[bottom + 1][left] + p[top][left]


if __name__ == "__main__":
    matrix = [[2, -1, 4], [3, 5, -2], [-4, 6, 1]]
    tests = [((1, 1, 2, 2), 10), ((0, 0, 2, 2), 14), ((0, 0, 0, 2), 5),
             ((0, 2, 2, 2), 3), ((2, 0, 2, 0), -4), ((1, 0, 1, 1), 8)]
    table = NumMatrix(matrix)
    for region, expected in tests:
        assert scan(matrix, *region) == expected
        assert table.sum_region(*region) == expected
    print(f"{len(tests)}/{len(tests)} ca đúng")
