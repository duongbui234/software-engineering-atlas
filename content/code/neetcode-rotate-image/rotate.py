# Rotate Image (LeetCode 48): ma trận vuông n x n, xoay 90° theo chiều kim đồng hồ, tại chỗ
# Quy ước của đề: 1 <= n <= 20, -1000 <= matrix[i][j] <= 1000, không được cấp phát ma trận thứ hai
# Chạy: python3 -B rotate.py


# Cách chính: lật qua đường chéo chính (transpose, chỉ nửa trên tam giác), rồi đảo từng hàng — O(n²) thời gian, O(1) bộ nhớ phụ
def rotate(matrix, counter=None):
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]  # tráo a[i][j] và a[j][i], chỉ nửa tam giác trên
            if counter is not None:
                counter["swaps"] += 1
    for row in matrix:
        lo, hi = 0, n - 1
        while lo < hi:
            row[lo], row[hi] = row[hi], row[lo]  # đảo hàng
            if counter is not None:
                counter["swaps"] += 1
            lo += 1
            hi -= 1


# Vét cạn: dựng ma trận mới theo new[j][n-1-i] = old[i][j], rồi copy lại vào matrix — O(n²) thời gian, O(n²) bộ nhớ phụ
def rotate_brute(matrix, counter=None):
    n = len(matrix)
    out = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            out[j][n - 1 - i] = matrix[i][j]
            if counter is not None:
                counter["writes"] += 1
    for i in range(n):
        for j in range(n):
            matrix[i][j] = out[i][j]
            if counter is not None:
                counter["writes"] += 1


def clone_mat(m):
    return [row[:] for row in m]


# Bộ sinh ngẫu nhiên Park-Miller (MINSTD): cùng công thức ở cả bảy ngôn ngữ nên số ca đối chiếu ra giống nhau
class Rng:
    def __init__(self, seed):
        self.state = seed

    def next(self):
        self.state = (self.state * 48271) % 2147483647
        return self.state

    def range(self, lo, hi):
        v = self.next() / 2147483647
        return lo + int(v * (hi - lo + 1))


def random_mat(rng, n):
    return [[rng.range(-1000, 1000) for _ in range(n)] for _ in range(n)]


CASES = [
    ([[7]], [[7]]),
    ([[1, 2], [3, 4]], [[3, 1], [4, 2]]),
    ([[2, 4, 6], [8, 10, 12], [14, 16, 18]], [[14, 8, 2], [16, 10, 4], [18, 12, 6]]),
    (
        [[-5, 0, 3, 10], [2, -8, 7, 1], [9, 4, -1, 6], [0, 5, 8, -3]],
        [[0, 9, 2, -5], [5, 4, -8, 0], [8, -1, 7, 3], [-3, 6, 1, 10]],
    ),
    ([[1, 1], [1, 1]], [[1, 1], [1, 1]]),
    (
        [[-1000, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 1000], [19, 20, 21, 22, 23]],
        [[19, 15, 10, 5, -1000], [20, 16, 11, 6, 1], [21, 17, 12, 7, 2], [22, 18, 13, 8, 3], [23, 1000, 14, 9, 4]],
    ),
]


def run_cases():
    ok = 0
    total = 0

    for input_m, expected in CASES:
        total += 1
        m = clone_mat(input_m)
        rotate(m)
        if m == expected:
            ok += 1

    # xoay 90° bốn lần phải quay lại đúng ma trận gốc (360°)
    total += 1
    original = [[-5, 0, 3, 10], [2, -8, 7, 1], [9, 4, -1, 6], [0, 5, 8, -3]]
    m = clone_mat(original)
    for _ in range(4):
        rotate(m)
    if m == original:
        ok += 1

    # cách chính và vét cạn phải khớp nhau trên một ma trận 6x6 không nằm trong các ca trên
    total += 1
    m6 = [[i * 6 + j - 18 for j in range(6)] for i in range(6)]
    a, b = clone_mat(m6), clone_mat(m6)
    rotate(a)
    rotate_brute(b)
    if a == b:
        ok += 1

    return ok, total


def cross_check(trials):
    rng = Rng(20261128)
    ok = 0
    for _ in range(trials):
        n = rng.range(1, 8)
        m = random_mat(rng, n)
        a, b = clone_mat(m), clone_mat(m)
        rotate(a)
        rotate_brute(b)
        if a == b:
            ok += 1
    return ok, trials


def measure(n):
    m = [[((i * n + j) % 2001) - 1000 for j in range(n)] for i in range(n)]
    a, b = clone_mat(m), clone_mat(m)
    swap_counter = {"swaps": 0}
    write_counter = {"writes": 0}
    rotate(a, swap_counter)
    rotate_brute(b, write_counter)
    if a != b:
        raise AssertionError("rotate và rotate_brute lệch nhau ở phép đo")
    return swap_counter["swaps"], write_counter["writes"], n * n


if __name__ == "__main__":
    ok, total = run_cases()
    print(f"{ok}/{total} ca đúng")

    ok_cross, total_cross = cross_check(3000)
    print(f"{ok_cross}/{total_cross} ca đúng (đối chiếu vét cạn)")

    swaps, writes, cells = measure(50)
    print(f"n = 50: tại chỗ {swaps} phép tráo, bộ nhớ phụ 0 ô; vét cạn {writes} lần viết, bộ nhớ phụ {cells} ô (ma trận mới)")
