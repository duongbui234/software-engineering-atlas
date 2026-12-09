# LeetCode 705: Design HashSet. Chạy: python3 solution.py
# BEGIN SOLUTION
# Khóa nằm trong [0, 10^6]. Mỗi lớp có add, remove, contains như đề.


# Cách 1: một danh sách, quét từng phần tử. O(n) mỗi thao tác.
class ListSet:
    def __init__(self):
        self.items = []

    def add(self, key: int) -> None:
        if key not in self.items:
            self.items.append(key)

    def remove(self, key: int) -> None:
        if key in self.items:
            i = self.items.index(key)
            self.items[i] = self.items[-1]  # đổi với phần tử cuối rồi bỏ cuối
            self.items.pop()

    def contains(self, key: int) -> bool:
        return key in self.items


# Cách 2: địa chỉ trực tiếp. bytearray tốn đúng 1 byte mỗi ô;
# [False] * (10**6 + 1) thì tốn 8 byte mỗi ô (mỗi ô là một con trỏ).
class BoolSet:
    def __init__(self):
        self.seen = bytearray(1_000_001)

    def add(self, key: int) -> None:
        self.seen[key] = 1

    def remove(self, key: int) -> None:
        self.seen[key] = 0

    def contains(self, key: int) -> bool:
        return self.seen[key] == 1


# Cách 2b: mỗi khóa 1 bit, 125 001 byte.
class BitSet:
    def __init__(self):
        self.bits = bytearray((1_000_001 + 7) // 8)

    def add(self, key: int) -> None:
        self.bits[key >> 3] |= 1 << (key & 7)

    def remove(self, key: int) -> None:
        self.bits[key >> 3] &= ~(1 << (key & 7)) & 0xFF  # ~ trong Python cho số âm

    def contains(self, key: int) -> bool:
        return (self.bits[key >> 3] >> (key & 7)) & 1 == 1


# Cách 3: xâu chuỗi. Mỗi ô giữ một list các khóa có cùng key % m. Bắt đầu với m = 769
# (số nguyên tố); khi số khóa vượt 0,75 · m thì đổi sang 2m + 1 ô và rải lại.
class ChainSet:
    def __init__(self):
        self.buckets = [[] for _ in range(769)]  # [[]] * 769 sẽ là 769 tên của CÙNG một list
        self.size = 0

    def _slot(self, key: int) -> list:
        return self.buckets[key % len(self.buckets)]

    def add(self, key: int) -> None:
        b = self._slot(key)
        if key in b:
            return
        b.append(key)
        self.size += 1
        if self.size > 0.75 * len(self.buckets):
            self._grow()

    def remove(self, key: int) -> None:
        b = self._slot(key)
        if key in b:
            i = b.index(key)
            b[i] = b[-1]
            b.pop()
            self.size -= 1

    def contains(self, key: int) -> bool:
        return key in self._slot(key)

    def _grow(self) -> None:
        old = self.buckets
        self.buckets = [[] for _ in range(2 * len(old) + 1)]
        for b in old:
            for key in b:
                self._slot(key).append(key)


# Cách 4: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ TOMB.
# Giữ (khóa + bia mộ) ≤ nửa mảng; khi vượt thì dựng lại mảng và bỏ hết bia mộ.
EMPTY, TOMB = -1, -2


class ProbeSet:
    def __init__(self, cap: int = 17):
        self.slots = [EMPTY] * cap
        self.size = 0
        self.tombs = 0

    def _find(self, key: int) -> int:
        cap = len(self.slots)
        i = key % cap
        while self.slots[i] != EMPTY:  # bia mộ không dừng vòng dò
            if self.slots[i] == key:
                return i
            i = (i + 1) % cap
        return -1

    def add(self, key: int) -> None:
        if self._find(key) >= 0:
            return
        cap = len(self.slots)
        if (self.size + self.tombs + 1) * 2 > cap:
            self._rebuild(2 * cap + 1 if self.size * 4 > cap else cap)
            cap = len(self.slots)
        i = key % cap
        while self.slots[i] != EMPTY and self.slots[i] != TOMB:
            i = (i + 1) % cap
        if self.slots[i] == TOMB:
            self.tombs -= 1  # tái dùng bia mộ đầu tiên gặp
        self.slots[i] = key
        self.size += 1

    def remove(self, key: int) -> None:
        i = self._find(key)
        if i >= 0:
            self.slots[i] = TOMB
            self.size -= 1
            self.tombs += 1

    def contains(self, key: int) -> bool:
        return self._find(key) >= 0

    def _rebuild(self, cap: int) -> None:
        old = self.slots
        self.slots = [EMPTY] * cap
        self.size = self.tombs = 0
        for key in old:
            if key >= 0:
                self.add(key)
# END SOLUTION


if __name__ == "__main__":
    import sys

    makers = [("danh sách", ListSet), ("mảng bool", BoolSet), ("mảng bit", BitSet),
              ("xâu chuỗi", ChainSet), ("dò tuyến tính", ProbeSet)]
    cases = [
        [("a", 1), ("a", 2), ("c", 1, True), ("c", 3, False), ("a", 2), ("c", 2, True), ("r", 2), ("c", 2, False)],
        [("a", 0), ("a", 1_000_000), ("c", 0, True), ("c", 1_000_000, True), ("c", 999_999, False)],
        [("r", 5), ("c", 5, False), ("a", 5), ("a", 5), ("a", 5), ("r", 5), ("c", 5, False)],
        [("a", 3), ("a", 3 + 769), ("a", 3 + 2 * 769), ("a", 3 + 17), ("r", 3 + 769), ("c", 3, True),
         ("c", 3 + 2 * 769, True), ("c", 3 + 769, False), ("c", 3 + 17, True)],
        [("a", 4), ("a", 21), ("a", 38), ("r", 4), ("c", 21, True), ("c", 38, True), ("a", 4), ("c", 4, True)],
        [("a", i * 7) for i in range(1000)] + [("r", i * 14) for i in range(500)]
        + [("c", 7, True), ("c", 14, False), ("c", 6993, True), ("c", 6986, False)],
    ]
    ok = total = 0
    for ops in cases:
        total += 1
        good = True
        for name, make in makers:
            s = make()
            for op in ops:
                if op[0] == "a":
                    s.add(op[1])
                elif op[0] == "r":
                    s.remove(op[1])
                elif s.contains(op[1]) != op[2]:
                    good = False
                    print(f"sai ở {name}: contains({op[1]}) phải là {op[2]}")
        ok += good

    seed = 705

    def rand(m):
        global seed
        seed = seed * 48271 % 2147483647
        return seed % m

    for rng in (300, 1_000_001):
        total += 1
        sets = [make() for _, make in makers]
        oracle = set()
        good = True
        for _ in range(20000):
            op, key = rand(3), rand(rng)
            if op == 0:
                oracle.add(key)
                for s in sets:
                    s.add(key)
            elif op == 1:
                oracle.discard(key)
                for s in sets:
                    s.remove(key)
            else:
                want = key in oracle
                for (name, _), s in zip(makers, sets):
                    if s.contains(key) != want:
                        good = False
                        print(f"lệch ở {name}, khóa {key}")
            if not good:
                break
        ok += good

    print(f"bộ nhớ: [False] * 1000001 = {sys.getsizeof([False] * 1_000_001)} byte; "
          f"bytearray(1000001) = {sys.getsizeof(bytearray(1_000_001))} byte; "
          f"bytearray bit = {sys.getsizeof(bytearray(125_001))} byte")
    print(f"{ok}/{total} ca đúng")
