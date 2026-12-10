# LeetCode 895: Maximum Frequency Stack. Chạy: python3 solution.py
# BEGIN SOLUTION
# Mỗi lớp có push(val) và pop() như đề: pop lấy ra giá trị xuất hiện nhiều nhất,
# hòa thì lấy giá trị được đẩy vào gần đây nhất.
import heapq
from collections import defaultdict


class ScanFreqStack:
    """Cách 1: giữ nguyên ngăn xếp và bảng đếm, pop quét từ đỉnh xuống. O(n) mỗi pop."""

    def __init__(self):
        self.items = []
        self.count = defaultdict(int)

    def push(self, val: int) -> None:
        self.items.append(val)
        self.count[val] += 1

    def pop(self) -> int:
        max_f = max(self.count.values())
        # phần tử gần đỉnh nhất có tần suất max_f chính là đáp án
        i = len(self.items) - 1
        while self.count[self.items[i]] != max_f:
            i -= 1
        val = self.items.pop(i)  # dời mọi phần tử phía sau: O(n)
        self.count[val] -= 1
        if self.count[val] == 0:
            del self.count[val]
        return val


class HeapFreqStack:
    """Cách 2: heap theo (tần suất lúc đẩy, thứ tự đẩy). O(log n) mỗi thao tác.
    heapq là heap nhỏ nhất, nên lưu số âm để phần tử lớn nhất nằm ở đỉnh."""

    def __init__(self):
        self.heap = []
        self.count = defaultdict(int)
        self.seq = 0

    def push(self, val: int) -> None:
        self.count[val] += 1
        heapq.heappush(self.heap, (-self.count[val], -self.seq, val))
        self.seq += 1

    def pop(self) -> int:
        neg_f, _, val = heapq.heappop(self.heap)
        self.count[val] = -neg_f - 1  # bản sao ở tần suất thấp hơn vẫn nằm trong heap
        return val


class FreqStack:
    """Cách 3: một ngăn xếp cho mỗi tần suất. O(1) mỗi thao tác.
    Giá trị có tần suất f nằm trong cả f ngăn xếp 1, 2, …, f."""

    def __init__(self):
        self.freq = defaultdict(int)
        self.group = [[]]  # group[f]: các giá trị lúc chạm tần suất f, theo thứ tự đẩy

    def push(self, val: int) -> None:
        self.freq[val] += 1
        f = self.freq[val]
        if f == len(self.group):
            self.group.append([])
        self.group[f].append(val)

    def pop(self) -> int:
        val = self.group[-1].pop()  # ngăn cuối là ngăn của tần suất lớn nhất
        self.freq[val] -= 1
        # val vẫn còn một bản ở ngăn ngay dưới, nên chỉ cần bỏ ngăn cuối khi nó rỗng
        if not self.group[-1]:
            self.group.pop()
        return val
# END SOLUTION


MAKERS = [("quét", ScanFreqStack), ("heap", HeapFreqStack), ("ngăn theo tần suất", FreqStack)]


def reference(ops):
    """Đáp án mẫu: đếm lại từ đầu mỗi lần pop, viết thẳng theo định nghĩa."""
    items, out = [], []
    for op in ops:
        if op is not None:
            items.append(op)
            continue
        cnt = defaultdict(int)
        for v in items:
            cnt[v] += 1
        best = -1
        for i in range(len(items) - 1, -1, -1):
            if best < 0 or cnt[items[i]] > cnt[items[best]]:
                best = i
        out.append(items.pop(best))
    return out


def run(make, ops):
    s, out = make(), []
    for op in ops:
        if op is None:
            out.append(s.pop())
        else:
            s.push(op)
    return out


P = None  # một lần pop
HAND = [
    ([4, 7, 4, 9, 7, 4, P, P, P, P, P, P], [4, 7, 4, 9, 7, 4]),
    ([1, 1, P, 2, P, P], [1, 2, 1]),
    ([5, 5, 5, P, P, P], [5, 5, 5]),
    ([0, 1_000_000_000, 0, P, P, P], [0, 1_000_000_000, 0]),
]

seed = 895


def rnd(n):
    global seed
    seed = (seed * 1103515245 + 12345) & 0xFFFFFFFF
    return (seed >> 8) % n


ok = total = 0
for ops, want in HAND:
    total += 1
    if all(run(mk, ops) == want for _, mk in MAKERS):
        ok += 1
    else:
        print("sai ở ca viết tay", total)
for t in range(10):
    ops, size = [], 0
    for _ in range(2000):
        if size > 0 and rnd(10) < 4:
            ops.append(P)
            size -= 1
        else:
            ops.append(rnd(6))
            size += 1
    want = reference(ops)
    total += 1
    if all(run(mk, ops) == want for _, mk in MAKERS):
        ok += 1
    else:
        print("sai ở ca ngẫu nhiên", t)

print(f"{ok}/{total} ca đúng")
