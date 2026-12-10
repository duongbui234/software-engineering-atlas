# LeetCode 225: Implement Stack using Queues. Chạy: python3 solution.py
import time
from collections import deque

# BEGIN SOLUTION
# Đề chỉ cho dùng năm thao tác của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, đếm, hỏi rỗng.
# deque làm được nhiều hơn thế (lấy ở cuối, đánh chỉ số); các lớp dưới chỉ dùng
# append (thêm vào cuối), popleft (lấy đầu), q[0] (xem đầu) và len(q).


# Cách 1: hai hàng đợi, đẩy tốn O(n). q1 luôn xếp theo thứ tự ngăn xếp: đầu hàng là đỉnh.
class PushCostlyTwoQueues:
    def __init__(self):
        self.q1, self.q2 = deque(), deque()
        self.moved = 0  # số lần lấy một phần tử ra rồi xếp lại vào hàng, để đo

    def push(self, x: int) -> None:
        self.q2.append(x)  # phần tử mới đứng đầu q2
        while self.q1:  # xếp mọi phần tử cũ vào sau nó
            self.q2.append(self.q1.popleft())
            self.moved += 1
        self.q1, self.q2 = self.q2, self.q1

    def pop(self) -> int:
        return self.q1.popleft()

    def top(self) -> int:
        return self.q1[0]

    def empty(self) -> bool:
        return len(self.q1) == 0


# Cách 2: hai hàng đợi, lấy tốn O(n). push O(1); pop dời n − 1 phần tử sang q2, phần tử còn lại là đỉnh.
class PopCostlyTwoQueues:
    def __init__(self):
        self.q1, self.q2 = deque(), deque()
        self.top_value = 0  # nhớ phần tử vào sau cùng để top() là O(1)
        self.moved = 0

    def push(self, x: int) -> None:
        self.q1.append(x)
        self.top_value = x

    def pop(self) -> int:
        while len(self.q1) > 1:
            self.top_value = self.q1.popleft()  # phần tử dời sau cùng sẽ là đỉnh mới
            self.q2.append(self.top_value)
            self.moved += 1
        x = self.q1.popleft()
        self.q1, self.q2 = self.q2, self.q1
        return x

    def top(self) -> int:
        return self.top_value

    def empty(self) -> bool:
        return len(self.q1) == 0


# Cách 3: một hàng đợi, xoay khi đẩy. Thêm x vào cuối rồi xoay len − 1 phần tử đứng trước nó ra sau.
class RotateOnPush:
    def __init__(self):
        self.q = deque()
        self.moved = 0

    def push(self, x: int) -> None:
        self.q.append(x)
        for _ in range(len(self.q) - 1):
            self.q.append(self.q.popleft())
            self.moved += 1

    def pop(self) -> int:
        return self.q.popleft()

    def top(self) -> int:
        return self.q[0]

    def empty(self) -> bool:
        return len(self.q) == 0


# Cách 4: một hàng đợi, xoay khi lấy. push O(1); pop xoay len − 1 phần tử ra sau rồi lấy đầu hàng.
class RotateOnPop:
    def __init__(self):
        self.q = deque()
        self.top_value = 0
        self.moved = 0

    def push(self, x: int) -> None:
        self.q.append(x)
        self.top_value = x

    def pop(self) -> int:
        for _ in range(len(self.q) - 1):
            self.top_value = self.q.popleft()
            self.q.append(self.top_value)
            self.moved += 1
        return self.q.popleft()

    def top(self) -> int:
        return self.top_value

    def empty(self) -> bool:
        return len(self.q) == 0
# END SOLUTION


MAKERS = [PushCostlyTwoQueues, PopCostlyTwoQueues, RotateOnPush, RotateOnPop]


def expected(ops):
    """Chạy dãy thao tác trên ngăn xếp mẫu (list) để lấy đáp án."""
    ref, out = [], []
    for name, x in ops:
        if name == "push":
            ref.append(x)
            out.append(None)
        elif name == "pop":
            out.append(ref.pop())
        elif name == "top":
            out.append(ref[-1])
        else:
            out.append(len(ref) == 0)
    return out


def run(s, ops):
    out = []
    for name, x in ops:
        if name == "push":
            s.push(x)
            out.append(None)
        else:
            out.append(getattr(s, name)())
    return out


seed = 225


def rand(m):
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


def random_ops(length):
    """Dãy ngẫu nhiên hợp lệ: pop và top chỉ gọi khi ngăn xếp có phần tử, x trong [1, 9] như đề."""
    ops, size = [], 0
    for _ in range(length):
        r = rand(10)
        if size == 0 or r < 4:
            ops.append(("push", 1 + rand(9)))
            size += 1
        elif r < 7:
            ops.append(("pop", 0))
            size -= 1
        elif r < 9:
            ops.append(("top", 0))
        else:
            ops.append(("empty", 0))
    return ops


cases = [
    [("push", 1), ("push", 2), ("top", 0), ("pop", 0), ("empty", 0), ("pop", 0), ("empty", 0)],
    [("push", 3), ("push", 1), ("push", 4), ("push", 1), ("push", 5), ("top", 0), ("pop", 0), ("pop", 0),
     ("top", 0), ("pop", 0), ("pop", 0), ("pop", 0), ("empty", 0)],
    [("push", 7), ("pop", 0), ("empty", 0), ("push", 8), ("push", 9), ("pop", 0), ("top", 0), ("push", 6), ("top", 0)],
]
cases += [random_ops(2000) for _ in range(5)]

ok = sum(all(run(make(), ops) == expected(ops) for make in MAKERS) for ops in cases)

# Bẫy list.pop(0): lấy hết m phần tử khỏi đầu một list, so với deque.popleft().
for m in (10_000, 100_000):
    arr = list(range(m))
    t0 = time.perf_counter()
    while arr:
        arr.pop(0)
    list_ms = (time.perf_counter() - t0) * 1000
    dq = deque(range(m))
    t0 = time.perf_counter()
    while dq:
        dq.popleft()
    print(f"lấy hết {m} phần tử: list.pop(0) {list_ms:.1f} ms, deque.popleft() {(time.perf_counter() - t0) * 1000:.1f} ms")

print(f"{ok}/{len(cases)} ca đúng")
