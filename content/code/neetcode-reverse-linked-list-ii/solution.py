class ListNode:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt


# BEGIN SOLUTION
def reverse_with_array(head, left, right):
    nodes = []
    node = head
    while node is not None:
        nodes.append(node)
        node = node.next
    a, b = left - 1, right - 1
    while a < b:
        nodes[a], nodes[b] = nodes[b], nodes[a]
        a, b = a + 1, b - 1
    for i, node in enumerate(nodes):
        node.next = nodes[i + 1] if i + 1 < len(nodes) else None
    return nodes[0]


def reverse_between(head, left, right):
    dummy = ListNode(0, head)
    before = dummy
    for _ in range(left - 1):
        before = before.next
    tail = before.next
    for _ in range(right - left):
        moved = tail.next
        tail.next = moved.next
        moved.next = before.next
        before.next = moved
    return dummy.next
# END SOLUTION


cases = [
    ([9, 2, 7, 5, 8], 2, 4, [9, 5, 7, 2, 8]),
    ([4, -2, 9, 6], 1, 3, [9, -2, 4, 6]),
    ([6, 3, 8, 2], 3, 4, [6, 3, 2, 8]),
    ([5, 5, -4], 1, 3, [-4, 5, 5]),
    ([-6], 1, 1, [-6]),
    (list(range(-250, 250)), 2, 499, [-250, *range(248, -250, -1), 249]),
]
for values, left, right, expected in cases:
    for solve in (reverse_with_array, reverse_between):
        nodes = [ListNode(value) for value in values]
        for node, nxt in zip(nodes, nodes[1:]):
            node.next = nxt
        order = nodes[:left - 1] + nodes[left - 1:right][::-1] + nodes[right:]
        node = solve(nodes[0], left, right)
        for original, value in zip(order, expected):
            assert node is original and node.val == value
            node = node.next
        assert node is None
print(f"{len(cases)}/{len(cases)} ca đúng")
