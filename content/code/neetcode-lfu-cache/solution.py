# BEGIN SOLUTION
# Cách 1: mỗi key nhớ tần suất và lần dùng cuối; đầy thì quét tìm nạn nhân.
class ScanLFU:
    def __init__(self, capacity):
        self.capacity = capacity
        self.entries = {}  # key -> [value, freq, tick]
        self.clock = 0

    def get(self, key):
        e = self.entries.get(key)
        if e is None:
            return -1
        self.clock += 1
        e[1] += 1
        e[2] = self.clock
        return e[0]

    def put(self, key, value):
        self.clock += 1
        e = self.entries.get(key)
        if e is not None:
            e[0] = value
            e[1] += 1
            e[2] = self.clock
            return
        if len(self.entries) == self.capacity:
            victim = min(self.entries, key=lambda k: (self.entries[k][1], self.entries[k][2]))
            del self.entries[victim]
        self.entries[key] = [value, 1, self.clock]


# Cách 2: mỗi tần suất một danh sách hai chiều (mới dùng ở đầu), cộng min_freq.
class Node:
    __slots__ = ("key", "value", "freq", "prev", "next")

    def __init__(self, key, value):
        self.key, self.value, self.freq = key, value, 1
        self.prev = self.next = self


class Bucket:
    def __init__(self):
        self.head = Node(0, 0)  # nút canh: head.next mới nhất, head.prev cũ nhất
        self.size = 0

    def push_front(self, node):
        node.next, node.prev = self.head.next, self.head
        self.head.next.prev = node
        self.head.next = node
        self.size += 1

    def remove(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev
        self.size -= 1


class LFUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.nodes = {}
        self.buckets = {}
        self.min_freq = 0

    def _touch(self, node):
        source = self.buckets[node.freq]
        source.remove(node)
        if source.size == 0:
            del self.buckets[node.freq]
            if self.min_freq == node.freq:
                self.min_freq += 1
        node.freq += 1
        self.buckets.setdefault(node.freq, Bucket()).push_front(node)

    def get(self, key):
        node = self.nodes.get(key)
        if node is None:
            return -1
        self._touch(node)
        return node.value

    def put(self, key, value):
        node = self.nodes.get(key)
        if node is not None:
            node.value = value
            self._touch(node)
            return
        if len(self.nodes) == self.capacity:
            bucket = self.buckets[self.min_freq]
            victim = bucket.head.prev
            bucket.remove(victim)
            if bucket.size == 0:
                del self.buckets[self.min_freq]
            del self.nodes[victim.key]
        fresh = Node(key, value)
        self.nodes[key] = fresh
        self.buckets.setdefault(1, Bucket()).push_front(fresh)
        self.min_freq = 1
# END SOLUTION


# Mỗi thao tác: (0, key, value) là put, (1, key, kỳ vọng) là get.
cases = [
    (3, [(0, 1, 10), (0, 2, 20), (0, 3, 30), (1, 1, 10), (1, 2, 20), (0, 4, 40), (1, 3, -1),
         (0, 2, 25), (0, 5, 50), (1, 4, -1), (1, 2, 25), (1, 5, 50), (1, 1, 10)]),
    (1, [(0, 1, 1), (0, 2, 2), (1, 1, -1), (1, 2, 2), (0, 3, 3), (1, 2, -1), (1, 3, 3)]),
    (2, [(0, 1, 1), (0, 2, 2), (1, 2, 2), (1, 1, 1), (0, 3, 3), (1, 2, -1), (1, 1, 1), (1, 3, 3)]),
    (2, [(0, 1, 1), (0, 2, 2), (0, 1, 100), (0, 2, 200), (1, 1, 100), (1, 2, 200)]),
    (2, [(0, 1, 1), (1, 1, 1), (1, 1, 1), (0, 2, 2), (1, 2, 2), (0, 3, 3), (0, 4, 4),
         (1, 3, -1), (1, 4, 4), (1, 1, 1), (1, 2, -1)]),
]

ok = 0
for cap, ops in cases:
    caches = [ScanLFU(cap), LFUCache(cap)]
    good = True
    for kind, key, x in ops:
        for c in caches:
            if kind == 0:
                c.put(key, x)
            elif c.get(key) != x:
                good = False
    ok += good

# Ca ngẫu nhiên: hai cách phải trả cùng kết quả (MINSTD, seed 42).
seed = 42


def nxt():
    global seed
    seed = seed * 48271 % 2147483647
    return seed


same = True
for cap in range(1, 5):
    a, b = ScanLFU(cap), LFUCache(cap)
    for _ in range(500):
        key = nxt() % 8
        r = nxt()
        if r % 2 == 0:
            if a.get(key) != b.get(key):
                same = False
        else:
            a.put(key, r % 1000)
            b.put(key, r % 1000)
ok += same
print(f"{ok}/{len(cases) + 1} ca đúng")
