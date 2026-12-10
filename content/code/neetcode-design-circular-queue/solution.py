# LeetCode 622: Design Circular Queue. Chạy: python3 solution.py
# BEGIN SOLUTION
# Mỗi lớp có enQueue, deQueue, Front, Rear, isEmpty, isFull như đề; sức chứa k cố định.
# Front và Rear trả -1 khi hàng đợi rỗng.


class ShiftQueue:
    """Cách 1: list thường, deQueue dời mọi phần tử lên một ô. O(k) mỗi deQueue."""

    def __init__(self, k: int):
        self.k = k
        self.items = []

    def enQueue(self, value: int) -> bool:
        if len(self.items) == self.k:
            return False
        self.items.append(value)
        return True

    def deQueue(self) -> bool:
        if not self.items:
            return False
        self.items.pop(0)  # dời mọi phần tử còn lại lên một ô: O(n)
        return True

    def Front(self) -> int:
        return self.items[0] if self.items else -1

    def Rear(self) -> int:
        return self.items[-1] if self.items else -1

    def isEmpty(self) -> bool:
        return not self.items

    def isFull(self) -> bool:
        return len(self.items) == self.k


class Node:
    __slots__ = ("value", "next")

    def __init__(self, value: int):
        self.value = value
        self.next = None


class LinkedQueue:
    """Cách 2: danh sách liên kết đơn có con trỏ đầu và đuôi. O(1), mỗi enQueue cấp một nút."""

    def __init__(self, k: int):
        self.k = k
        self.head = self.tail = None
        self.size = 0

    def enQueue(self, value: int) -> bool:
        if self.size == self.k:
            return False
        node = Node(value)
        if self.tail is None:
            self.head = node
        else:
            self.tail.next = node
        self.tail = node
        self.size += 1
        return True

    def deQueue(self) -> bool:
        if self.head is None:
            return False
        self.head = self.head.next
        if self.head is None:  # vừa lấy phần tử cuối cùng
            self.tail = None
        self.size -= 1
        return True

    def Front(self) -> int:
        return -1 if self.head is None else self.head.value

    def Rear(self) -> int:
        return -1 if self.tail is None else self.tail.value

    def isEmpty(self) -> bool:
        return self.size == 0

    def isFull(self) -> bool:
        return self.size == self.k


class MyCircularQueue:
    """Cách 3: bộ đệm vòng, giữ chỉ số đầu và số phần tử. O(1), một list k ô cấp một lần."""

    def __init__(self, k: int):
        self.k = k
        self.buf = [0] * k
        self.head = 0  # ô của phần tử đầu
        self.count = 0  # số phần tử đang có

    def enQueue(self, value: int) -> bool:
        if self.count == self.k:
            return False
        self.buf[(self.head + self.count) % self.k] = value  # ô ngay sau phần tử cuối, quấn về 0
        self.count += 1
        return True

    def deQueue(self) -> bool:
        if self.count == 0:
            return False
        self.head = (self.head + 1) % self.k
        self.count -= 1
        return True

    def Front(self) -> int:
        return -1 if self.count == 0 else self.buf[self.head]

    def Rear(self) -> int:
        return -1 if self.count == 0 else self.buf[(self.head + self.count - 1) % self.k]

    def isEmpty(self) -> bool:
        return self.count == 0

    def isFull(self) -> bool:
        return self.count == self.k


class SlackQueue:
    """Cách 3b: chỉ giữ head và tail, list k + 1 ô, luôn bỏ trống một ô.
    head == tail nghĩa là rỗng; tail đứng ngay trước head nghĩa là đầy."""

    def __init__(self, k: int):
        self.buf = [0] * (k + 1)
        self.head = 0  # ô của phần tử đầu
        self.tail = 0  # ô sẽ ghi phần tử kế tiếp

    def enQueue(self, value: int) -> bool:
        if self.isFull():
            return False
        self.buf[self.tail] = value
        self.tail = (self.tail + 1) % len(self.buf)
        return True

    def deQueue(self) -> bool:
        if self.isEmpty():
            return False
        self.head = (self.head + 1) % len(self.buf)
        return True

    def Front(self) -> int:
        return -1 if self.isEmpty() else self.buf[self.head]

    def Rear(self) -> int:
        # Python: (-1) % n là n - 1, nên không cần cộng n như các ngôn ngữ khác
        return -1 if self.isEmpty() else self.buf[(self.tail - 1) % len(self.buf)]

    def isEmpty(self) -> bool:
        return self.head == self.tail

    def isFull(self) -> bool:
        return (self.tail + 1) % len(self.buf) == self.head
# END SOLUTION


MAKERS = [ShiftQueue, LinkedQueue, MyCircularQueue, SlackQueue]


def run(q, ops):
    out = []
    for op in ops:
        name = op[0]
        if name == "en":
            out.append(q.enQueue(op[1]))
        elif name == "de":
            out.append(q.deQueue())
        elif name == "front":
            out.append(q.Front())
        elif name == "rear":
            out.append(q.Rear())
        elif name == "empty":
            out.append(q.isEmpty())
        else:
            out.append(q.isFull())
    return out


def reference(k, ops):
    """Đáp án mẫu: list chỉ thêm vào cuối, cộng một chỉ số "đầu" chỉ tăng, không quấn vòng."""
    all_, start, out = [], 0, []
    for op in ops:
        name, n = op[0], len(all_) - start
        if name == "en":
            if n == k:
                out.append(False)
            else:
                all_.append(op[1])
                out.append(True)
        elif name == "de":
            if n == 0:
                out.append(False)
            else:
                start += 1
                out.append(True)
        elif name == "front":
            out.append(-1 if n == 0 else all_[start])
        elif name == "rear":
            out.append(-1 if n == 0 else all_[-1])
        elif name == "empty":
            out.append(n == 0)
        else:
            out.append(n == k)
    return out


HAND = [
    (2,
     [("front",), ("rear",), ("empty",), ("de",), ("en", 7), ("en", 8), ("full",), ("en", 9), ("de",),
      ("en", 9), ("front",), ("rear",), ("de",), ("de",), ("empty",), ("front",)],
     [-1, -1, True, False, True, True, True, False, True, True, 8, 9, True, True, True, -1]),
    (1,
     [("en", 0), ("full",), ("rear",), ("front",), ("en", 1), ("de",), ("empty",), ("rear",)],
     [True, True, 0, 0, False, True, True, -1]),
]

seed = 622


def rnd(n):
    global seed
    seed = (seed * 1103515245 + 12345) & 0xFFFFFFFF
    return (seed >> 8) % n


NAMES = ["en", "en", "de", "front", "rear", "empty", "full"]

ok = total = 0
for k, ops, want in HAND:
    total += 1
    if all(run(mk(k), ops) == want for mk in MAKERS):
        ok += 1
    else:
        print("sai ở ca viết tay", total)
for t in range(12):
    k = 1 + rnd(8)
    ops = []
    for _ in range(300):
        name = NAMES[rnd(len(NAMES))]
        ops.append((name, rnd(1001)) if name == "en" else (name,))
    want = reference(k, ops)
    total += 1
    if all(run(mk(k), ops) == want for mk in MAKERS):
        ok += 1
    else:
        print("sai ở ca ngẫu nhiên", t)

print(f"{ok}/{total} ca đúng")
