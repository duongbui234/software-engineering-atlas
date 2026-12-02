class ListNode:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt


# BEGIN SOLUTION
def gcd_by_trial(a, b):
    divisor = min(a, b)
    while a % divisor != 0 or b % divisor != 0:
        divisor -= 1
    return divisor


def gcd_euclid(a, b):
    while b != 0:
        a, b = b, a % b
    return a


def insert_gcds(head, gcd=gcd_euclid):
    current = head
    while current.next is not None:
        right = current.next
        current.next = ListNode(gcd(current.val, right.val), right)
        current = right
    return head
# END SOLUTION


large = [610, 987] * 2500
cases = [
    ([20, 12, 9], [20, 4, 12, 3, 9]),
    ([15, 35, 11], [15, 5, 35, 1, 11]),
    ([8, 8, 8], [8, 8, 8, 8, 8]),
    ([1, 1000], [1, 1, 1000]),
    ([23], [23]),
    (large, [610, 1, 987, 1] * 2499 + [610, 1, 987]),
]
for values, expected in cases:
    for gcd in (gcd_by_trial, gcd_euclid):
        originals = [ListNode(val) for val in values]
        for node, right in zip(originals, originals[1:]):
            node.next = right
        node = insert_gcds(originals[0], gcd)
        for i, value in enumerate(expected):
            assert node.val == value
            if i % 2 == 0:
                assert node is originals[i // 2]
            node = node.next
        assert node is None
print(f"{len(cases)}/{len(cases)} ca đúng")
