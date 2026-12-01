import time


class DetectSquares:
    """Cách chính (axis-aligned-square-counting): bảng tần suất `freq` theo tọa độ, cộng một chỉ
    mục `cols` theo cột x -> (y -> số lần). Một điểm cùng cột x với điểm truy vấn đã cố định cạnh
    d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số lại
    (không cộng), vì trùng tọa độ là những cách chọn khác nhau."""

    def __init__(self):
        self.freq = {}  # (x, y) -> số lần
        self.cols = {}  # x -> {y: số lần}

    def add(self, point):
        x, y = point
        key = (x, y)
        self.freq[key] = self.freq.get(key, 0) + 1
        col = self.cols.setdefault(x, {})
        col[y] = col.get(y, 0) + 1

    def count(self, point, steps=None):
        x, y = point
        col = self.cols.get(x)
        if col is None:
            return 0
        total = 0
        for y2, c2 in col.items():
            if steps is not None:
                steps[0] += 1
            if y2 == y:
                continue  # chính cột của điểm truy vấn: không có cạnh
            d = y2 - y
            for cx in (x + d, x - d):
                total += c2 * self.freq.get((cx, y), 0) * self.freq.get((cx, y2), 0)
        return total


class FullScanSquares:
    """So sánh: cùng công thức, nhưng KHÔNG có chỉ mục theo cột. Mỗi lần count phải quét toàn bộ
    các tọa độ khác nhau đã thêm để tìm những điểm cùng cột — bản năng đầu tiên khi chỉ có một
    bảng tần suất phẳng. Đúng như cách chính, nhưng mỗi lần count tốn O(số tọa độ khác nhau)
    thay vì O(số điểm trong đúng cột đó)."""

    def __init__(self):
        self.freq = {}
        self.distinct = []  # mọi tọa độ khác nhau đã gặp, theo thứ tự thêm lần đầu

    def add(self, point):
        x, y = point
        key = (x, y)
        if key not in self.freq:
            self.distinct.append((x, y))
        self.freq[key] = self.freq.get(key, 0) + 1

    def count(self, point, steps=None):
        x, y = point
        total = 0
        for px, y2 in self.distinct:
            if steps is not None:
                steps[0] += 1
            if px != x or y2 == y:
                continue  # phải lọc từng điểm, không có cột để tra sẵn
            d = y2 - y
            c2 = self.freq.get((x, y2), 0)
            for cx in (x + d, x - d):
                total += c2 * self.freq.get((cx, y), 0) * self.freq.get((cx, y2), 0)
        return total


# Một lệnh: ("add", điểm) | ("count", điểm, kỳ vọng)
cases = [
    ("ví dụ của đề", [
        ("add", (3, 10)), ("add", (11, 2)), ("add", (3, 2)),
        ("count", (11, 10), 1), ("count", (14, 8), 0),
        ("add", (11, 2)), ("count", (11, 10), 2),
    ]),
    ("chưa thêm điểm nào", [("count", (5, 5), 0)]),
    ("mới có hai điểm, chưa đủ ba góc", [("add", (0, 0)), ("add", (0, 5)), ("count", (0, 2), 0)]),
    ("điểm trùng tọa độ nhân tần suất", [
        ("add", (0, 0)), ("add", (0, 0)),
        ("add", (0, 4)), ("add", (0, 4)), ("add", (0, 4)),
        ("add", (4, 0)), ("add", (4, 0)), ("add", (4, 0)), ("add", (4, 0)), ("add", (4, 0)),
        ("add", (4, 4)),
        ("count", (0, 0), 15),
    ]),
    ("hình chữ nhật không phải hình vuông", [
        ("add", (0, 0)), ("add", (0, 5)), ("add", (3, 0)), ("add", (3, 5)), ("count", (0, 0), 0),
    ]),
    ("hai hình vuông khác cỡ chung một góc", [
        ("add", (5, 7)), ("add", (7, 5)), ("add", (7, 7)),
        ("add", (5, 9)), ("add", (9, 5)), ("add", (9, 9)),
        ("count", (5, 5), 2),
    ]),
    ("góc tại biên 0 và 1000", [
        ("add", (0, 1000)), ("add", (1000, 0)), ("add", (1000, 1000)), ("count", (0, 0), 1),
    ]),
    ("thiếu một góc thì không tính", [
        ("add", (2, 2)), ("add", (2, 6)), ("add", (6, 2)), ("count", (2, 2), 0),
    ]),
    ("điểm truy vấn cũng được thêm trùng, không tự nhân với chính nó", [
        ("add", (1, 1)), ("add", (1, 1)), ("add", (1, 4)), ("add", (4, 1)), ("add", (4, 4)),
        ("count", (1, 1), 1),
    ]),
]


def check(name, make):
    bad = []
    for label, ops in cases:
        sq = make()
        got = []
        ok = True
        for op in ops:
            if op[0] == "add":
                sq.add(op[1])
            else:
                r = sq.count(op[1])
                got.append(r)
                if r != op[2]:
                    ok = False
        if not ok:
            bad.append(f"{label} → {got}")
    print(f"{name:<16} {len(cases) - len(bad)}/{len(cases)} ca đúng" + ("; sai ở: " + "; ".join(bad) if bad else ""))


check("DetectSquares", DetectSquares)
check("FullScanSquares", FullScanSquares)

# Đo: 3 000 điểm theo công thức cố định, rồi 3 000 lần count. So bản chính (chỉ mục theo cột)
# với quét toàn bộ. x chỉ nhận 50 giá trị, y chỉ nhận 60 giá trị: các cột dùng lại đúng những y
# giống nhau nên nhiều hình vuông thật sự khớp nhau (một công thức rải đều cả x, y làm mỗi cột
# chỉ có một điểm và không hình vuông nào khớp).
N = 3000
pts = [(i % 50, i % 60) for i in range(N)]
main = DetectSquares()
scan = FullScanSquares()
for p in pts:
    main.add(p)
    scan.add(p)

main_steps = [0]
t0 = time.perf_counter()
main_total = sum(main.count(p, main_steps) for p in pts)
t_main = (time.perf_counter() - t0) * 1000

scan_steps = [0]
t0 = time.perf_counter()
scan_total = sum(scan.count(p, scan_steps) for p in pts)
t_scan = (time.perf_counter() - t0) * 1000

match = " (khớp)" if main_total == scan_total else " (LỆCH!)"
print(
    f"\nn = {N} điểm, {N} lần count: chỉ mục theo cột {main_steps[0]} bước ({t_main:.2f} ms), "
    f"quét toàn bộ {scan_steps[0]} bước ({t_scan:.2f} ms), cùng ra {main_total} hình vuông{match}"
)
