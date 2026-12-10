# LeetCode 232: Implement Queue using Stacks. Chạy: python3 solution.py

# BEGIN SOLUTION
# Đề chỉ cho dùng năm thao tác của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, đếm, hỏi rỗng.
# list làm ngăn xếp tốt: append và pop() ở cuối đều O(1). Các lớp dưới chỉ dùng
# append, pop() không tham số, s[-1] (xem đỉnh) và len(s); không dùng pop(0) hay s[0].


def pour(src, dst):
    """Đổ hết src sang dst: thứ tự bị lật ngược. Trả về số phần tử đã dời."""
    k = 0
    while src:
        dst.append(src.pop())
        k += 1
    return k


# Cách 1: đổ qua rồi đổ về ở mỗi lần lấy. push O(1), pop và peek O(n).
class PourBackEveryTime:
    def __init__(self):
        self.s1, self.s2 = [], []  # s1: phần tử mới nhất ở đỉnh
        self.moved = 0  # số lần lấy một phần tử khỏi ngăn này rồi đẩy sang ngăn kia, để đo

    def push(self, x: int) -> None:
        self.s1.append(x)

    def pop(self) -> int:
        self.moved += pour(self.s1, self.s2)  # giờ phần tử cũ nhất ở đỉnh s2
        x = self.s2.pop()
        self.moved += pour(self.s2, self.s1)  # đổ về như cũ
        return x

    def peek(self) -> int:
        self.moved += pour(self.s1, self.s2)
        x = self.s2[-1]
        self.moved += pour(self.s2, self.s1)
        return x

    def empty(self) -> bool:
        return len(self.s1) == 0


# Cách 2: luôn giữ s1 theo thứ tự hàng đợi (đỉnh là phần tử cũ nhất). push O(n), pop và peek O(1).
class PushCostly:
    def __init__(self):
        self.s1, self.s2 = [], []
        self.moved = 0

    def push(self, x: int) -> None:
        self.moved += pour(self.s1, self.s2)
        self.s1.append(x)  # phần tử mới nằm đáy
        self.moved += pour(self.s2, self.s1)

    def pop(self) -> int:
        return self.s1.pop()

    def peek(self) -> int:
        return self.s1[-1]

    def empty(self) -> bool:
        return len(self.s1) == 0


# Cách 3: hai ngăn lười. Mọi push vào inbox; chỉ khi outbox rỗng mới đổ cả inbox sang.
# Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): O(1) khấu hao.
class LazyTwoStacks:
    def __init__(self):
        self.inbox, self.outbox = [], []
        self.moved = 0

    def push(self, x: int) -> None:
        self.inbox.append(x)

    def _refill(self) -> None:
        if not self.outbox:  # outbox còn hàng thì không được đổ thêm, sẽ sai thứ tự
            self.moved += pour(self.inbox, self.outbox)

    def pop(self) -> int:
        self._refill()
        return self.outbox.pop()

    def peek(self) -> int:
        self._refill()
        return self.outbox[-1]

    def empty(self) -> bool:
        return not self.inbox and not self.outbox
# END SOLUTION


MAKERS = [PourBackEveryTime, PushCostly, LazyTwoStacks]


def expected(ops):
    """Chạy dãy thao tác trên hàng đợi mẫu (list cộng chỉ số đầu) để lấy đáp án."""
    ref, head, out = [], 0, []
    for name, x in ops:
        if name == "push":
            ref.append(x)
            out.append(None)
        elif name == "pop":
            out.append(ref[head])
            head += 1
        elif name == "peek":
            out.append(ref[head])
        else:
            out.append(head == len(ref))
    return out


def run(q, ops):
    out = []
    for name, x in ops:
        if name == "push":
            q.push(x)
            out.append(None)
        else:
            out.append(getattr(q, name)())
    return out


seed = 232


def rand(m):
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


def random_ops(length):
    """Dãy ngẫu nhiên hợp lệ: pop và peek chỉ gọi khi hàng có phần tử, x trong [1, 9] như đề."""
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
            ops.append(("peek", 0))
        else:
            ops.append(("empty", 0))
    return ops


cases = [
    [("push", 1), ("push", 2), ("peek", 0), ("pop", 0), ("empty", 0), ("pop", 0), ("empty", 0)],
    # đổ sang outbox giữa chừng, rồi đẩy thêm: phần tử mới phải chờ sau các phần tử đã ở outbox
    [("push", 3), ("push", 1), ("pop", 0), ("push", 4), ("push", 1), ("peek", 0), ("pop", 0),
     ("pop", 0), ("push", 5), ("pop", 0), ("pop", 0), ("empty", 0)],
    [("push", 7), ("pop", 0), ("empty", 0), ("push", 8), ("push", 9), ("pop", 0), ("peek", 0), ("push", 6), ("peek", 0)],
]
cases += [random_ops(2000) for _ in range(5)]

ok = sum(all(run(make(), ops) == expected(ops) for make in MAKERS) for ops in cases)
print(f"{ok}/{len(cases)} ca đúng")
