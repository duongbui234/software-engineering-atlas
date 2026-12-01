# Ma trận (NeetCode MISC-06): dùng chính lưới 2D làm bộ nhớ phụ, thay vì cấp phát mảng/tập thứ hai.
import json


def rotate(matrix):
    """Transpose (tráo a[i][j] với a[j][i], nửa tam giác trên) rồi đảo từng hàng để xoay 90° theo kim đồng hồ."""
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]  # chỉ nửa trên, nửa dưới tự khớp
    for row in matrix:
        row.reverse()  # đảo hàng: xoay thuận; đảo cột (trước transpose) sẽ ra xoay ngược


def spiral_order(matrix):
    """Bốn biên top/bottom/left/right thay cho ma trận visited; đi hết một cạnh thì co biên đó vào."""
    res = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for j in range(left, right + 1):
            res.append(matrix[top][j])
        top += 1
        for i in range(top, bottom + 1):
            res.append(matrix[i][right])
        right -= 1
        if top <= bottom:  # hàng dưới còn chưa đi (ma trận không chỉ còn một hàng)
            for j in range(right, left - 1, -1):
                res.append(matrix[bottom][j])
            bottom -= 1
        if left <= right:  # cột trái còn chưa đi (ma trận không chỉ còn một cột)
            for i in range(bottom, top - 1, -1):
                res.append(matrix[i][left])
            left += 1
    return res


def set_zeroes(matrix):
    """Dùng hàng 0 và cột 0 của chính ma trận làm "sổ ghi chú" hàng/cột cần hoá 0."""
    m, n = len(matrix), len(matrix[0])
    first_row_zero = any(v == 0 for v in matrix[0])  # lưu trước khi bước đánh dấu ghi đè lên (0, *)
    first_col_zero = any(row[0] == 0 for row in matrix)  # lưu trước khi bước đánh dấu ghi đè lên (*, 0)
    for i in range(m):
        for j in range(n):
            if matrix[i][j] == 0:
                matrix[i][0] = 0  # đánh dấu hàng i cần hoá 0
                matrix[0][j] = 0  # đánh dấu cột j cần hoá 0
    for i in range(1, m):  # bỏ qua hàng 0 và cột 0: chúng chính là dấu, xử lý riêng ở dưới
        for j in range(1, n):
            if matrix[i][0] == 0 or matrix[0][j] == 0:
                matrix[i][j] = 0
    if first_col_zero:  # (0,0) dùng chung nên xử lý cột 0 bằng cờ đã lưu
        for i in range(m):
            matrix[i][0] = 0
    if first_row_zero:  # rồi mới xử lý hàng 0, cũng bằng cờ đã lưu
        for j in range(n):
            matrix[0][j] = 0


class DetectSquares:
    """Bài thiết kế (add/count theo luồng điểm), không phải hàm thuần trên một mảng cho sẵn."""

    def __init__(self):
        self.count_map = {}  # (x, y) -> số lần điểm đó được add (trùng toạ độ vẫn tính riêng)

    def add(self, point):
        key = (point[0], point[1])
        self.count_map[key] = self.count_map.get(key, 0) + 1

    def count(self, point):
        x, y = point
        total = 0
        for (px, py), c in self.count_map.items():
            if px != x or py == y:  # cần cùng cột x, khác hàng y (cạnh > 0)
                continue
            d = py - y  # cạnh hình vuông, có dấu
            for x2 in (x + d, x - d):  # hình vuông có thể mở sang bên nào cũng được, nên thử cả hai phía
                corner1 = self.count_map.get((x2, y), 0)
                corner2 = self.count_map.get((x2, py), 0)
                total += c * corner1 * corner2  # nhân, không cộng: điểm trùng toạ độ là các hình vuông khác nhau
        return total


# Đáp án mong đợi tính trước bằng vét cạn độc lập (xoay bằng mảng mới, mô phỏng xoắn ốc, tìm 0 bằng Set, thử mọi bộ ba điểm).
def show(x):
    return json.dumps(x, separators=(",", ":"))


def run_rotate(m):
    rotate(m)
    return show(m)


def run_set_zeroes(m):
    set_zeroes(m)
    return show(m)


def run_detect(ops):
    ds = DetectSquares()
    last = -1
    for op, pt in ops:
        if op == "add":
            ds.add(pt)
        else:
            last = ds.count(pt)
    return last


cases = [
    ("rotate 1x1", lambda: run_rotate([[5]]), "[[5]]"),
    ("rotate 2x2", lambda: run_rotate([[1, 2], [3, 4]]), "[[3,1],[4,2]]"),
    ("rotate 3x3 đề gốc", lambda: run_rotate([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), "[[7,4,1],[8,5,2],[9,6,3]]"),
    ("rotate 4x4 đề gốc", lambda: run_rotate([[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]]), "[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]"),
    ("rotate số âm", lambda: run_rotate([[-1, -2], [-3, -4]]), "[[-3,-1],[-4,-2]]"),
    ("rotate không nhầm hướng", lambda: run_rotate([[1, 1, 1], [2, 2, 2], [3, 3, 3]]), "[[3,2,1],[3,2,1],[3,2,1]]"),
    ("spiral 3x3", lambda: show(spiral_order([[1, 2, 3], [4, 5, 6], [7, 8, 9]])), "[1,2,3,6,9,8,7,4,5]"),
    ("spiral 3x4 rộng hơn cao", lambda: show(spiral_order([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])), "[1,2,3,4,8,12,11,10,9,5,6,7]"),
    ("spiral 4x3 cao hơn rộng", lambda: show(spiral_order([[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]])), "[1,2,3,6,9,12,11,10,7,4,5,8]"),
    ("spiral một hàng", lambda: show(spiral_order([[1, 2, 3, 4]])), "[1,2,3,4]"),
    ("spiral một cột", lambda: show(spiral_order([[1], [2], [3]])), "[1,2,3]"),
    ("spiral 1x1", lambda: show(spiral_order([[7]])), "[7]"),
    ("zeroes không có 0", lambda: run_set_zeroes([[1, 2], [3, 4]]), "[[1,2],[3,4]]"),
    ("zeroes 0 giữa đề gốc", lambda: run_set_zeroes([[1, 1, 1], [1, 0, 1], [1, 1, 1]]), "[[1,0,1],[0,0,0],[1,0,1]]"),
    ("zeroes 0 ở (0,0) đề gốc", lambda: run_set_zeroes([[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]), "[[0,0,0,0],[0,4,5,0],[0,3,1,0]]"),
    ("zeroes 0 chỉ ở cột, không ở hàng 0", lambda: run_set_zeroes([[1, 2, 3], [0, 5, 6], [7, 8, 9]]), "[[0,2,3],[0,0,0],[0,8,9]]"),
    ("zeroes toàn 0", lambda: run_set_zeroes([[0, 0], [0, 0]]), "[[0,0],[0,0]]"),
    ("zeroes một hàng", lambda: run_set_zeroes([[1, 0, 3]]), "[[0,0,0]]"),
    ("detect ví dụ LeetCode: count đầu", lambda: run_detect([("add", [3, 10]), ("add", [11, 2]), ("add", [3, 2]), ("count", [11, 10])]), 1),
    ("detect ví dụ LeetCode: không khớp", lambda: run_detect([("add", [3, 10]), ("add", [11, 2]), ("add", [3, 2]), ("count", [14, 8])]), 0),
    ("detect ví dụ LeetCode: thêm trùng nhân đôi", lambda: run_detect([("add", [3, 10]), ("add", [11, 2]), ("add", [3, 2]), ("add", [11, 2]), ("count", [11, 10])]), 2),
    ("detect chưa có điểm nào", lambda: run_detect([("count", [1, 1])]), 0),
    ("detect chỉ điểm truy vấn", lambda: run_detect([("add", [5, 5]), ("count", [5, 5])]), 0),
    ("detect bốn góc trùng nhân chồng", lambda: run_detect([("add", [0, 0]), ("add", [0, 0]), ("add", [0, 2]), ("add", [0, 2]), ("add", [2, 0]), ("add", [2, 0]), ("add", [2, 2]), ("add", [2, 2]), ("count", [0, 0])]), 8),
    ("detect thiếu góc", lambda: run_detect([("add", [1, 1]), ("add", [1, 5]), ("count", [1, 1])]), 0),
]

ok = 0
for name, run, want in cases:
    got = run()
    if got == want:
        ok += 1
    else:
        print(f"SAI {name}: được {got}, cần {want}")
print(f"{ok}/{len(cases)} ca đúng")
