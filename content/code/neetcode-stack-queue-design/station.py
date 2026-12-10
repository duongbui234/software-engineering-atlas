# Ga ARR-10: thiết kế stack và queue. Bốn cấu trúc dựng trên mảng hoặc trên cấu trúc còn lại.
from collections import Counter, deque


# 232. Implement Queue using Stacks (bài neo): hai ngăn xếp, dời lười.
# inbox nhận phần tử mới; outbox giữ phần tử theo thứ tự ra. Chỉ dời khi outbox rỗng.
class MyQueue:
    def __init__(self) -> None:
        self.inbox: list[int] = []
        self.outbox: list[int] = []
        self.moves = 0  # số lần một phần tử bị dời từ inbox sang outbox

    def push(self, x: int) -> None:
        self.inbox.append(x)

    def pop(self) -> int:
        self._refill()
        return self.outbox.pop()

    def peek(self) -> int:
        self._refill()
        return self.outbox[-1]

    def empty(self) -> bool:
        return not self.inbox and not self.outbox

    # Đổ inbox sang outbox làm đảo ngược thứ tự: phần tử vào sớm nhất lên đỉnh outbox.
    def _refill(self) -> None:
        if self.outbox:  # còn hàng thì chưa dời, nếu không sẽ trộn thứ tự
            return
        while self.inbox:
            self.outbox.append(self.inbox.pop())
            self.moves += 1


# Bản ngây thơ để so: mỗi lần push đổ hết sang ngăn phụ rồi đổ ngược về, để đỉnh luôn là đầu hàng.
class EagerQueue:
    def __init__(self) -> None:
        self.main: list[int] = []
        self.spare: list[int] = []
        self.moves = 0

    def push(self, x: int) -> None:
        while self.main:
            self.spare.append(self.main.pop())
            self.moves += 1
        self.main.append(x)
        while self.spare:
            self.main.append(self.spare.pop())
            self.moves += 1

    def pop(self) -> int:
        return self.main.pop()


# 225. Implement Stack using Queues: một queue, xoay sau mỗi lần push để phần tử mới lên đầu.
# deque chỉ được dùng như queue: append (thêm cuối), popleft (lấy đầu), q[0] (xem đầu), len.
class MyStack:
    def __init__(self) -> None:
        self.q: deque[int] = deque()

    def push(self, x: int) -> None:
        self.q.append(x)
        for _ in range(len(self.q) - 1):  # O(n)
            self.q.append(self.q.popleft())

    def pop(self) -> int:
        return self.q.popleft()

    def top(self) -> int:
        return self.q[0]

    def empty(self) -> bool:
        return not self.q


# 895. Maximum Frequency Stack: mỗi tần suất một ngăn xếp; bản sao ở tần suất thấp được giữ nguyên.
class FreqStack:
    def __init__(self) -> None:
        self.freq: dict[int, int] = {}
        self.groups: list[list[int]] = []  # groups[f - 1]: các phần tử theo thứ tự đạt tần suất f

    def push(self, val: int) -> None:
        f = self.freq.get(val, 0) + 1
        self.freq[val] = f
        if f > len(self.groups):
            self.groups.append([])
        self.groups[f - 1].append(val)

    def pop(self) -> int:
        top = self.groups[-1]  # ngăn của tần suất lớn nhất
        val = top.pop()
        self.freq[val] -= 1
        if not top:  # tần suất lớn nhất giảm đúng 1
            self.groups.pop()
        return val


# 622. Design Circular Queue: mảng cố định k ô, nhớ đầu hàng và số phần tử.
class MyCircularQueue:
    def __init__(self, k: int) -> None:
        self.a = [0] * k
        self.k = k
        self.head = 0
        self.count = 0

    def enQueue(self, value: int) -> bool:
        if self.count == self.k:
            return False
        self.a[(self.head + self.count) % self.k] = value
        self.count += 1
        return True

    def deQueue(self) -> bool:
        if self.count == 0:
            return False
        self.head = (self.head + 1) % self.k
        self.count -= 1
        return True

    def Front(self) -> int:
        return -1 if self.count == 0 else self.a[self.head]

    def Rear(self) -> int:
        return -1 if self.count == 0 else self.a[(self.head + self.count - 1) % self.k]

    def isEmpty(self) -> bool:
        return self.count == 0

    def isFull(self) -> bool:
        return self.count == self.k


# ---------- Kiểm tra ----------
def rng(seed: int):
    x = seed & 0xFFFFFFFF

    def nxt() -> int:
        nonlocal x
        x = (x * 1103515245 + 12345) & 0xFFFFFFFF
        return x >> 1

    return nxt


def eq(got, want) -> None:
    if got != want:
        raise AssertionError(f"{got} != {want}")


def random_queue_run(seed: int) -> None:
    r = rng(seed)
    mine, model = MyQueue(), deque()
    for _ in range(20_000):
        op = r() % 4
        if op <= 1 or not model:
            x = r() % 1000
            mine.push(x)
            model.append(x)
        elif op == 2:
            eq(mine.pop(), model.popleft())
        else:
            eq(mine.peek(), model[0])
        eq(mine.empty(), not model)


def random_stack_run(seed: int) -> None:
    r = rng(seed)
    mine, model = MyStack(), []
    for _ in range(5_000):
        op = r() % 4
        if op <= 1 or not model:
            x = r() % 1000
            mine.push(x)
            model.append(x)
        elif op == 2:
            eq(mine.pop(), model.pop())
        else:
            eq(mine.top(), model[-1])
        eq(mine.empty(), not model)


# Mô hình chậm cho 895: giữ cả dãy đã push, mỗi lần pop đếm lại tần suất.
def slow_freq_pop(items: list[int]) -> int:
    count = Counter(items)
    best = max(count.values())
    for i in range(len(items) - 1, -1, -1):
        if count[items[i]] == best:  # gần đỉnh nhất trong số hòa
            return items.pop(i)
    raise AssertionError("rỗng")


def random_freq_run(seed: int) -> None:
    r = rng(seed)
    mine, items = FreqStack(), []
    for _ in range(3_000):
        if r() % 3 != 0 or not items:
            x = r() % 10
            mine.push(x)
            items.append(x)
        else:
            eq(mine.pop(), slow_freq_pop(items))


def random_circular_run(seed: int) -> None:
    r = rng(seed)
    k = 1 + r() % 8
    mine, model = MyCircularQueue(k), deque()
    for _ in range(20_000):
        op = r() % 3
        if op == 0:
            x = r() % 1001
            fits = len(model) < k
            eq(mine.enQueue(x), fits)
            if fits:
                model.append(x)
        elif op == 1:
            eq(mine.deQueue(), bool(model))
            if model:
                model.popleft()
        eq(mine.Front(), model[0] if model else -1)
        eq(mine.Rear(), model[-1] if model else -1)
        eq(mine.isEmpty(), not model)
        eq(mine.isFull(), len(model) == k)


def case_232_basic() -> None:
    q = MyQueue()
    q.push(1)
    q.push(2)
    eq(q.peek(), 1)
    eq(q.pop(), 1)
    eq(q.empty(), False)


def case_232_interleaved() -> None:
    q = MyQueue()
    for x in (1, 2, 3):
        q.push(x)
    eq(q.pop(), 1)  # dời 3 phần tử sang outbox
    q.push(4)  # nằm ở inbox, sau 2 và 3
    eq(q.pop(), 2)
    eq(q.pop(), 3)
    eq(q.pop(), 4)
    eq(q.empty(), True)


def case_232_moves() -> None:
    q = MyQueue()
    for i in range(1000):
        q.push(i)
        if i % 3 == 0:
            q.pop()
    while not q.empty():
        q.pop()
    eq(q.moves, 1000)


def case_225_basic() -> None:
    s = MyStack()
    s.push(1)
    s.push(2)
    eq(s.top(), 2)
    eq(s.pop(), 2)
    eq(s.empty(), False)


def case_225_reuse() -> None:
    s = MyStack()
    s.push(1)
    eq(s.pop(), 1)
    eq(s.empty(), True)
    for x in (3, 4, 5):
        s.push(x)
    eq(s.pop(), 5)
    eq(s.top(), 4)


def case_895_ties() -> None:
    f = FreqStack()
    for x in (2, 9, 2, 9, 3, 2):
        f.push(x)
    eq(f.pop(), 2)  # 2 xuất hiện 3 lần
    eq(f.pop(), 9)  # 2 và 9 cùng 2 lần, 9 gần đỉnh hơn
    eq(f.pop(), 2)
    eq(f.pop(), 3)  # mọi số còn 1 lần, 3 vào sau cùng


def case_895_distinct() -> None:
    f = FreqStack()
    for x in (1, 2, 3):
        f.push(x)
    eq(f.pop(), 3)
    eq(f.pop(), 2)
    eq(f.pop(), 1)


def case_622_full() -> None:
    q = MyCircularQueue(3)
    eq(q.enQueue(1), True)
    eq(q.enQueue(2), True)
    eq(q.enQueue(3), True)
    eq(q.enQueue(4), False)
    eq(q.Rear(), 3)
    eq(q.isFull(), True)
    eq(q.deQueue(), True)
    eq(q.enQueue(4), True)  # ghi vào ô 0, quay vòng
    eq(q.Rear(), 4)
    eq(q.Front(), 2)


def case_622_empty() -> None:
    q = MyCircularQueue(2)
    eq(q.Front(), -1)
    eq(q.Rear(), -1)
    eq(q.deQueue(), False)
    eq(q.isEmpty(), True)


def case_622_k1() -> None:
    q = MyCircularQueue(1)
    eq(q.enQueue(7), True)
    eq(q.isFull(), True)
    eq(q.enQueue(8), False)
    eq(q.deQueue(), True)
    eq(q.isEmpty(), True)
    eq(q.enQueue(8), True)
    eq(q.Front(), 8)
    eq(q.Rear(), 8)


cases = [
    ("232 push, peek, pop", case_232_basic),
    ("232 push xen giữa các lần pop", case_232_interleaved),
    ("232 mỗi phần tử bị dời đúng một lần", case_232_moves),
    ("225 push, top, pop", case_225_basic),
    ("225 rỗng rồi dùng lại", case_225_reuse),
    ("895 tần suất rồi tới gần đỉnh", case_895_ties),
    ("895 toàn số khác nhau thì như stack thường", case_895_distinct),
    ("622 đầy, từ chối, xoay vòng", case_622_full),
    ("622 hàng rỗng", case_622_empty),
    ("622 k = 1", case_622_k1),
]
for seed in range(1, 4):
    cases.append((f"232 ngẫu nhiên, hạt {seed}", lambda s=seed: random_queue_run(s)))
for seed in range(1, 4):
    cases.append((f"225 ngẫu nhiên, hạt {seed}", lambda s=seed: random_stack_run(s)))
for seed in range(1, 4):
    cases.append((f"895 ngẫu nhiên, hạt {seed}", lambda s=seed: random_freq_run(s)))
for seed in range(1, 4):
    cases.append((f"622 ngẫu nhiên, hạt {seed}", lambda s=seed: random_circular_run(s)))

ok = 0
for name, run in cases:
    try:
        run()
        ok += 1
    except Exception:
        print(f"sai: {name}")

# Đo: 2000 lần push rồi 2000 lần pop. Đếm số lần dời phần tử giữa hai ngăn xếp.
n = 2000
eager, lazy = EagerQueue(), MyQueue()
for i in range(n):
    eager.push(i)
    lazy.push(i)
for i in range(n):
    eq(eager.pop(), i)
    eq(lazy.pop(), i)
print(f"{n} push rồi {n} pop, dời ngay mỗi lần push: {eager.moves} lần dời")
print(f"{n} push rồi {n} pop, dời lười khi outbox rỗng: {lazy.moves} lần dời")
print(f"{ok}/{len(cases)} ca đúng")
