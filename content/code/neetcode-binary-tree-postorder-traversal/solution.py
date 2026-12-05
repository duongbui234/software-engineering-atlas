# LC 145 Binary Tree Postorder Traversal: đệ quy, ngăn xếp tự quản lý, Morris.
# Chạy: python3 solution.py
from collections import deque


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


# Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
def postorder_recursive(root):
    out = []

    def walk(node):
        if node is None:
            return
        walk(node.left)
        walk(node.right)
        out.append(node.val)

    walk(root)
    return out


# Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
def postorder_stack(root):
    out, stack, cur, prev = [], [], root, None
    while cur is not None or stack:
        while cur is not None:
            stack.append(cur)
            cur = cur.left
        top = stack[-1]
        if top.right is not None and top.right is not prev:
            cur = top.right  # cây con phải chưa đi: đi nó trước
        else:
            out.append(top.val)
            prev = stack.pop()
    return out


# Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
def postorder_morris(root):
    out, cur = [], root
    while cur is not None:
        if cur.right is None:
            out.append(cur.val)
            cur = cur.left
            continue
        pred = cur.right
        while pred.left is not None and pred.left is not cur:
            pred = pred.left
        if pred.left is None:
            out.append(cur.val)
            pred.left = cur
            cur = cur.right
        else:
            pred.left = None
            cur = cur.left
    out.reverse()
    return out


def build(level):
    """Dựng cây từ mảng theo tầng kiểu LeetCode (None là chỗ trống)."""
    if not level or level[0] is None:
        return None
    root = TreeNode(level[0])
    queue, i = deque([root]), 1
    while i < len(level):
        node = queue.popleft()
        if level[i] is not None:
            node.left = TreeNode(level[i])
            queue.append(node.left)
        i += 1
        if i < len(level) and level[i] is not None:
            node.right = TreeNode(level[i])
            queue.append(node.right)
        i += 1
    return root


def chain(n, left):
    """Cây lệch n nút, giá trị 1..n từ gốc xuống."""
    root = None
    for v in range(n, 0, -1):
        root = TreeNode(v, root, None) if left else TreeNode(v, None, root)
    return root


def shape(node):
    """Hình cây (có # cho chỗ trống) để kiểm Morris đã trả cây về như cũ."""
    return f"{node.val}({shape(node.left)},{shape(node.right)})" if node else "#"


cases = [
    (lambda: build([5, 3, 8, None, 4, 7]), [4, 3, 7, 8, 5]),
    (lambda: build([]), []),
    (lambda: build([1]), [1]),
    (lambda: build([2, 1, 3]), [1, 3, 2]),
    (lambda: build([0, -100, 100, -100, None, None, 0]), [-100, -100, 0, 100, 0]),
    (lambda: chain(100, True), list(range(100, 0, -1))),
    (lambda: chain(100, False), list(range(100, 0, -1))),
]

ok = 0
for make, want in cases:
    root = make()
    before = shape(root)
    got = [postorder_recursive(root), postorder_stack(root), postorder_morris(root)]
    if all(g == want for g in got) and shape(root) == before:
        ok += 1
    else:
        print("sai:", want, got)
print(f"{ok}/{len(cases)} ca đúng")
