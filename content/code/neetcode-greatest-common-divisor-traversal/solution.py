# LeetCode 2709: Greatest Common Divisor Traversal.
# Chạy: python3 solution.py
from math import gcd


class DisjointSet:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n
        self.groups = n

    def find(self, x):
        root = x
        while self.parent[root] != root:
            root = self.parent[root]
        while self.parent[x] != root:
            self.parent[x], x = root, self.parent[x]
        return root

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.size[ra] += self.size[rb]
        self.groups -= 1


# Cách 1: thử mọi cặp chỉ số, nối khi GCD > 1. O(n² log V).
def can_traverse_by_pairs(nums):
    n = len(nums)
    dsu = DisjointSet(n)
    for i in range(n):
        for j in range(i + 1, n):
            if gcd(nums[i], nums[j]) > 1:
                dsu.union(i, j)
    return dsu.groups == 1


# Cách 2: sàng ước nguyên tố nhỏ nhất, nối chỉ số với chỉ số đầu tiên
# đã mang cùng thừa số nguyên tố.
def can_traverse_all_pairs(nums):
    n = len(nums)
    if n == 1:
        return True
    max_v = max(nums)
    spf = [0] * (max_v + 1)
    for i in range(2, max_v + 1):
        if spf[i] == 0:
            for j in range(i, max_v + 1, i):
                if spf[j] == 0:
                    spf[j] = i
    owner = [-1] * (max_v + 1)
    dsu = DisjointSet(n)
    for i, v in enumerate(nums):
        if v == 1:
            return False
        while v > 1:
            p = spf[v]
            if owner[p] == -1:
                owner[p] = i
            else:
                dsu.union(owner[p], i)
            while v % p == 0:
                v //= p
    return dsu.groups == 1


def lcg(seed):
    x = seed
    while True:
        x = (x * 48271) % 2147483647
        yield x


FIXED = [
    ([15, 7, 21, 25], True),
    ([10, 7, 21], False),
    ([9], True),
    ([1, 1], False),
    ([4, 1, 8], False),
    ([6, 35], False),
    ([5, 10, 7, 14], True),
]


def random_agree():
    gen = lcg(2709)
    for _ in range(300):
        n = 1 + next(gen) % 60
        nums = [1 + next(gen) % 60 for _ in range(n)]
        if can_traverse_all_pairs(nums) != can_traverse_by_pairs(nums):
            return False
    return True


evens = [2 + (i % 49999) * 2 for i in range(100000)]
cases = [
    (str(nums), lambda nums=nums, want=want: can_traverse_all_pairs(nums) == want
     and can_traverse_by_pairs(nums) == want)
    for nums, want in FIXED
]
cases.append(("300 mảng ngẫu nhiên, hai cách khớp nhau", random_agree))
cases.append(("10⁵ số chẵn → true", lambda: can_traverse_all_pairs(evens) is True))
cases.append(("10⁵ số chẵn và 99991 → false",
              lambda: can_traverse_all_pairs(evens[1:] + [99991]) is False))

ok = 0
for name, run in cases:
    if run():
        ok += 1
    else:
        print("sai:", name)
print(f"{ok}/{len(cases)} ca đúng")
