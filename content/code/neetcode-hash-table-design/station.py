# Ga ARR-09: thiết kế bảng băm. Bảng tự dựng trên list, không dùng dict hay set có sẵn cho chính bảng.
from __future__ import annotations


def fib_slot(key: int, bits: int) -> int:
    # Băm Fibonacci: nhân với 0x9E3779B1 ≈ 2^32 / φ, giữ 32 bit thấp của tích, rồi lấy `bits` bit cao của 32 bit đó.
    # Python không tràn số, nên phải tự cắt về 32 bit bằng & 0xFFFFFFFF.
    return ((key * 0x9E3779B1) & 0xFFFFFFFF) >> (32 - bits)


class ChainNode:
    __slots__ = ("key", "value", "next")

    def __init__(self, key: int, value: int, next: ChainNode | None) -> None:
        self.key = key
        self.value = value
        self.next = next


class MyHashMap:  # 706, bài neo: mỗi ô giữ một chuỗi nút (separate chaining)
    def __init__(self) -> None:
        self.bits = 3  # 2^3 = 8 ô lúc đầu
        self.heads: list[ChainNode | None] = [None] * 8
        self.size = 0

    def slot(self, key: int) -> int:
        return fib_slot(key, self.bits)

    def put(self, key: int, value: int) -> None:
        i = self.slot(key)
        n = self.heads[i]
        while n is not None:
            if n.key == key:
                n.value = value  # khóa đã có: ghi đè
                return
            n = n.next
        self.heads[i] = ChainNode(key, value, self.heads[i])  # thêm vào đầu chuỗi
        self.size += 1
        if self.size * 4 > len(self.heads) * 3:  # load factor > 0,75
            self.grow()

    def get(self, key: int) -> int:
        n = self.heads[self.slot(key)]
        while n is not None:
            if n.key == key:
                return n.value
            n = n.next
        return -1

    def remove(self, key: int) -> None:
        i = self.slot(key)
        prev, n = None, self.heads[i]
        while n is not None:
            if n.key == key:
                if prev is None:
                    self.heads[i] = n.next
                else:
                    prev.next = n.next
                self.size -= 1
                return
            prev, n = n, n.next

    def grow(self) -> None:
        # Gấp đôi số ô rồi băm lại mọi nút: chỉ số ô phụ thuộc vào bits nên không giữ nguyên chỗ cũ được.
        old = self.heads
        self.bits += 1
        self.heads = [None] * (1 << self.bits)
        for n in old:
            while n is not None:
                nxt = n.next
                j = self.slot(n.key)
                n.next = self.heads[j]
                self.heads[j] = n
                n = nxt

    def longest_chain(self) -> int:
        best = 0
        for n in self.heads:
            length = 0
            while n is not None:
                length += 1
                n = n.next
            best = max(best, length)
        return best


EMPTY = -1  # ô chưa từng dùng: dừng dò
TOMB = -2  # ô từng có khóa đã xóa: dò tiếp, nhưng được phép ghi đè


class MyHashSet:  # 705: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ
    def __init__(self) -> None:
        self.bits = 3
        self.keys = [EMPTY] * 8
        self.used = 0  # khóa sống + bia mộ: số ô không còn EMPTY
        self.size = 0  # chỉ khóa sống

    def add(self, key: int) -> None:
        mask = len(self.keys) - 1
        i = fib_slot(key, self.bits)
        tomb = -1
        while self.keys[i] != EMPTY:
            if self.keys[i] == key:
                return
            if self.keys[i] == TOMB and tomb < 0:
                tomb = i
            i = (i + 1) & mask
        if tomb >= 0:
            i = tomb  # dùng lại bia mộ đầu tiên, used không đổi
        else:
            self.used += 1
        self.keys[i] = key
        self.size += 1
        if self.used * 2 > len(self.keys):  # giữ ít nhất một nửa số ô EMPTY
            self.rebuild()

    def contains(self, key: int) -> bool:
        return self.find(key) >= 0

    def remove(self, key: int) -> None:
        i = self.find(key)
        if i < 0:
            return
        self.keys[i] = TOMB  # không ghi EMPTY: sẽ cắt đứt đường dò của các khóa phía sau
        self.size -= 1

    def find(self, key: int) -> int:
        mask = len(self.keys) - 1
        i = fib_slot(key, self.bits)
        while self.keys[i] != EMPTY:
            if self.keys[i] == key:
                return i
            i = (i + 1) & mask
        return -1

    def rebuild(self) -> None:
        # Dựng lại bảng với số ô ít nhất gấp 4 lần số khóa sống; bia mộ biến mất.
        old = self.keys
        self.bits = 3
        while (1 << self.bits) < 4 * self.size:
            self.bits += 1
        self.keys = [EMPTY] * (1 << self.bits)
        self.used = self.size
        mask = len(self.keys) - 1
        for k in old:
            if k < 0:
                continue
            i = fib_slot(k, self.bits)
            while self.keys[i] != EMPTY:
                i = (i + 1) & mask
            self.keys[i] = k


class MaskHashMap(MyHashMap):  # bản sai để đo: lấy bit THẤP của khóa làm chỉ số ô
    def slot(self, key: int) -> int:
        return key & ((1 << self.bits) - 1)


def rng(seed: int):
    # Sinh số giả ngẫu nhiên có hạt giống để mỗi lần chạy giống nhau.
    x = seed

    def nxt() -> int:
        nonlocal x
        x = (x * 1103515245 + 12345) & 0xFFFFFFFF
        return x >> 1

    return nxt


def random_key(r) -> int:
    # Khóa trong [0, 10^6]: nửa nhỏ để đụng nhau nhiều, nửa là bội của 1024.
    return r() % 3000 if r() % 2 == 0 else (r() % 977) * 1024


def random_map_run(seed: int) -> None:
    r = rng(seed)
    mine, oracle = MyHashMap(), {}
    for _ in range(20_000):
        key = random_key(r)
        op = r() % 3
        if op == 0:
            v = r() % 1_000_001
            mine.put(key, v)
            oracle[key] = v
        elif op == 1:
            mine.remove(key)
            oracle.pop(key, None)
        else:
            assert mine.get(key) == oracle.get(key, -1)
    assert mine.size == len(oracle)


def random_set_run(seed: int) -> None:
    r = rng(seed)
    mine, oracle = MyHashSet(), set()
    for _ in range(20_000):
        key = random_key(r)
        op = r() % 3
        if op == 0:
            mine.add(key)
            oracle.add(key)
        elif op == 1:
            mine.remove(key)
            oracle.discard(key)
        else:
            assert mine.contains(key) == (key in oracle)
    assert mine.size == len(oracle)


def case_map_basic() -> None:
    m = MyHashMap()
    m.put(5, 50)
    m.put(13, 130)
    assert m.get(5) == 50 and m.get(7) == -1
    m.put(13, 7)
    assert m.get(13) == 7
    m.remove(13)
    assert m.get(13) == -1


def case_map_edges() -> None:
    m = MyHashMap()
    m.put(0, 0)
    m.put(1_000_000, 1_000_000)
    assert m.get(0) == 0 and m.get(1_000_000) == 1_000_000


def case_map_remove_absent() -> None:
    m = MyHashMap()
    m.put(1, 1)
    m.remove(2)
    assert m.get(1) == 1 and m.size == 1


def case_map_grow() -> None:
    m = MyHashMap()
    for k in range(1000):
        m.put(k * 7, k)
    assert all(m.get(k * 7) == k for k in range(1000)) and m.size == 1000


def case_set_basic() -> None:
    s = MyHashSet()
    s.add(4)
    s.add(9)
    assert s.contains(4) and not s.contains(3)
    s.add(9)
    s.remove(9)
    assert not s.contains(9) and s.size == 1


def case_set_cluster() -> None:
    # Sáu khóa này cùng rơi vào ô 0 khi bảng có 32 ô, nên nằm liền nhau thành một cụm.
    cluster = [0, 34, 68, 89, 123, 178]
    s = MyHashSet()
    for k in cluster:
        s.add(k)
    s.remove(68)
    assert all(s.contains(k) == (k != 68) for k in cluster)  # dò phải vượt qua bia mộ
    s.add(68)
    assert s.contains(68) and s.size == 6


def case_set_many_tombs() -> None:
    s = MyHashSet()
    for rnd in range(50):
        for k in range(100):
            s.add(rnd * 100 + k)
        for k in range(100):
            s.remove(rnd * 100 + k)
    assert not s.contains(123) and s.size == 0


cases = [
    ("706 ghi, đọc, ghi đè, xóa", case_map_basic),
    ("706 khóa 0, khóa 10^6, giá trị 0", case_map_edges),
    ("706 xóa khóa không có", case_map_remove_absent),
    ("706 nới bảng 1000 khóa", case_map_grow),
    ("705 thêm, hỏi, xóa", case_set_basic),
    ("705 xóa giữa một cụm rồi thêm lại", case_set_cluster),
    ("705 nhiều bia mộ", case_set_many_tombs),
]
cases += [(f"706 ngẫu nhiên, hạt {s}", lambda s=s: random_map_run(s)) for s in range(1, 6)]
cases += [(f"705 ngẫu nhiên, hạt {s}", lambda s=s: random_set_run(s)) for s in range(1, 6)]

ok = 0
for name, run in cases:
    try:
        run()
        ok += 1
    except AssertionError:
        print(f"sai: {name}")
print(f"{ok}/{len(cases)} ca đúng")
