# LeetCode 706: Design HashMap. Chạy: python3 solution.py
import time

# BEGIN SOLUTION
# Cách 1: mảng địa chỉ trực tiếp. Khóa và giá trị nằm trong [0, 10⁶], nên ô thứ key
# giữ luôn giá trị, và -1 (không bao giờ là giá trị thật) nghĩa là "chưa có".
class DirectMap:
    def __init__(self) -> None:
        self.slots = [-1] * 1_000_001

    def put(self, key: int, value: int) -> None:
        self.slots[key] = value

    def get(self, key: int) -> int:
        return self.slots[key]

    def remove(self, key: int) -> None:
        self.slots[key] = -1


# Cách 2 và 3: separate chaining. Mỗi ô là một danh sách liên kết có nút giả ở đầu,
# nên xóa nút đầu chuỗi cũng giống xóa nút giữa: luôn sửa prev.next.
class ChainNode:
    __slots__ = ("key", "value", "next")

    def __init__(self, key: int, value: int, nxt: "ChainNode | None") -> None:
        self.key = key
        self.value = value
        self.next = nxt


class ChainMap:
    # resize=False giữ nguyên số ô (cách 2); True thì gấp đôi khi tải vượt 0,75 (cách 3).
    def __init__(self, capacity: int = 16, resize: bool = True) -> None:
        self.capacity = capacity
        self.resize = resize
        self.buckets = [ChainNode(-1, -1, None) for _ in range(capacity)]
        self.size = 0
        self.moved = 0  # số nút đã chuyển khi rehash, để đo chi phí khấu hao

    # Trả về nút đứng ngay trước nút có key, hoặc nút cuối chuỗi nếu không có key.
    def _find_prev(self, key: int) -> ChainNode:
        prev = self.buckets[key % self.capacity]
        while prev.next is not None and prev.next.key != key:
            prev = prev.next
        return prev

    def put(self, key: int, value: int) -> None:
        prev = self._find_prev(key)
        if prev.next is not None:
            prev.next.value = value  # khóa đã có: sửa giá trị, không nối thêm nút trùng
            return
        prev.next = ChainNode(key, value, None)
        self.size += 1
        if self.resize and self.size > 0.75 * self.capacity:
            self._grow()

    def get(self, key: int) -> int:
        node = self._find_prev(key).next
        return -1 if node is None else node.value

    def remove(self, key: int) -> None:
        prev = self._find_prev(key)
        if prev.next is not None:
            prev.next = prev.next.next
            self.size -= 1

    # Gấp đôi số ô rồi chuyển từng nút sang ô mới của nó (key % capacity mới).
    def _grow(self) -> None:
        old = self.buckets
        self.capacity *= 2
        self.buckets = [ChainNode(-1, -1, None) for _ in range(self.capacity)]
        for head in old:
            node = head.next
            while node is not None:
                nxt = node.next
                dst = self.buckets[node.key % self.capacity]
                node.next = dst.next
                dst.next = node
                self.moved += 1
                node = nxt

    def longest_chain(self) -> int:
        best = 0
        for head in self.buckets:
            length, node = 0, head.next
            while node is not None:
                length += 1
                node = node.next
            best = max(best, length)
        return best


# Cách 4: open addressing, dò tuyến tính. Ô bị xóa được đánh dấu bia mộ (TOMB)
# để chuỗi dò đi qua nó không bị đứt; lần ghi sau có thể dùng lại ô đó.
EMPTY, TOMB = -1, -2


class ProbeMap:
    def __init__(self, capacity: int = 16) -> None:  # capacity luôn là lũy thừa của 2
        self.capacity = capacity
        self.keys = [EMPTY] * capacity
        self.vals = [0] * capacity
        self.size = 0  # số khóa đang sống
        self.used = 0  # khóa sống + bia mộ, tức số ô không còn EMPTY

    def _find(self, key: int) -> int:
        mask = self.capacity - 1
        i = key & mask
        while self.keys[i] != EMPTY:
            if self.keys[i] == key:
                return i
            i = (i + 1) & mask
        return -1

    def put(self, key: int, value: int) -> None:
        mask = self.capacity - 1
        i, tomb = key & mask, -1
        while self.keys[i] != EMPTY:
            if self.keys[i] == key:
                self.vals[i] = value
                return
            if self.keys[i] == TOMB and tomb < 0:
                tomb = i
            i = (i + 1) & mask
        if tomb >= 0:
            i = tomb  # dùng lại bia mộ đầu tiên trên đường dò
        else:
            self.used += 1
        self.keys[i], self.vals[i] = key, value
        self.size += 1
        # Giữ ít nhất một nửa số ô EMPTY để mọi vòng dò đều dừng.
        if self.used * 2 > self.capacity:
            self._rehash(self.capacity * 2 if self.size * 4 > self.capacity else self.capacity)

    def get(self, key: int) -> int:
        i = self._find(key)
        return -1 if i < 0 else self.vals[i]

    def remove(self, key: int) -> None:
        i = self._find(key)
        if i >= 0:
            self.keys[i] = TOMB  # không đặt EMPTY: sẽ cắt đứt chuỗi dò của khóa phía sau
            self.size -= 1

    # Xây lại bảng chỉ với khóa sống; bia mộ biến mất.
    def _rehash(self, new_cap: int) -> None:
        old = list(zip(self.keys, self.vals))
        self.capacity = new_cap
        self.keys = [EMPTY] * new_cap
        self.vals = [0] * new_cap
        self.size = self.used = 0
        for k, v in old:
            if k >= 0:
                self.put(k, v)
# END SOLUTION


makers = [
    ("mảng trực tiếp", DirectMap),
    ("chaining 1009 ô cố định", lambda: ChainMap(1009, False)),
    ("chaining tự giãn", ChainMap),
    ("dò tuyến tính", ProbeMap),
]

# Mỗi ca là một chuỗi thao tác; ("get", k, x) nghĩa là get(k) phải trả về x.
many = [("put", k, 2 * k) for k in range(1000)]
many += [("remove", k) for k in range(0, 1000, 2)]
many += [("get", k, -1 if k % 2 == 0 else 2 * k) for k in range(1000)]

cases = [
    # thêm, đọc, sửa, xóa
    [("put", 5, 50), ("put", 7, 70), ("get", 5, 50), ("get", 9, -1), ("put", 7, 71), ("get", 7, 71), ("remove", 7), ("get", 7, -1)],
    # put cùng khóa hai lần rồi xóa: nếu nối thêm nút trùng, bản cũ sẽ hiện lại
    [("put", 3, 1), ("put", 3, 2), ("get", 3, 2), ("remove", 3), ("get", 3, -1)],
    # các khóa cùng ô (bội của 16 và của 1009), xóa nút giữa chuỗi
    [("put", 0, 1), ("put", 16, 2), ("put", 32, 3), ("put", 1009, 4), ("put", 2018, 5),
     ("remove", 16), ("get", 0, 1), ("get", 16, -1), ("get", 32, 3), ("remove", 0), ("get", 32, 3), ("get", 2018, 5)],
    # xóa khóa không có, xóa hai lần
    [("remove", 42), ("get", 42, -1), ("put", 42, 0), ("remove", 42), ("remove", 42), ("get", 42, -1)],
    # biên: khóa 0, giá trị 0, khóa và giá trị 10⁶
    [("put", 0, 0), ("get", 0, 0), ("put", 1000000, 1000000), ("get", 1000000, 1000000), ("get", 999999, -1)],
    # bia mộ: xóa khóa đứng giữa chuỗi dò, khóa phía sau vẫn tìm được, rồi ghi lại khóa đã xóa
    [("put", 1, 10), ("put", 17, 20), ("put", 33, 30), ("remove", 17), ("get", 33, 30), ("put", 17, 21), ("get", 17, 21), ("get", 1, 10)],
    # 1000 khóa, đủ để giãn nhiều lần, rồi xóa các khóa chẵn
    many,
]

ok = 0
for ops in cases:
    passed = True
    for name, make in makers:
        m = make()
        for op in ops:
            if op[0] == "put":
                m.put(op[1], op[2])
            elif op[0] == "remove":
                m.remove(op[1])
            elif m.get(op[1]) != op[2]:
                passed = False
                print(f"{name}: get({op[1]}) = {m.get(op[1])}, cần {op[2]}")
    ok += passed

# Ca cuối: 20 000 thao tác ngẫu nhiên (bộ sinh Park-Miller cố định), so với dict có sẵn.
seed = 706


def rand(m: int) -> int:
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


impls = [make() for _, make in makers]
oracle: dict[int, int] = {}
agree = True
for _ in range(20000):
    op, key = rand(3), rand(2000)
    if op == 0:
        value = rand(1000001)
        oracle[key] = value
        for m in impls:
            m.put(key, value)
    elif op == 1:
        oracle.pop(key, None)
        for m in impls:
            m.remove(key)
    else:
        want = oracle.get(key, -1)
        if any(m.get(key) != want for m in impls):
            agree = False
if agree:
    ok += 1
else:
    print("lệch với dict ở chuỗi ngẫu nhiên")

# Đo: 10⁵ lần put rồi 10⁵ lần get, khóa ngẫu nhiên trong [0, 10⁶].
N = 100000
seed = 2024
keys = [rand(1000001) for _ in range(N)]
for name, make in makers:
    t0 = time.perf_counter()
    m = make()
    for k in keys:
        m.put(k, k)
    for k in keys:
        m.get(k)
    print(f"n={N}: {name} {(time.perf_counter() - t0) * 1000:.1f} ms")

print(f"{ok}/{len(cases) + 1} ca đúng")
