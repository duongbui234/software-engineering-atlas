# LC 144 Binary Tree Preorder Traversal: đệ quy, ngăn xếp tự quản lý, Morris.
# Chạy: python3 solution.py
from collections import deque


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


# Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
def preorder_recursive(root):
    out = []

    def walk(node):
        if node is None:
            return
        out.append(node.val)
        walk(node.left)
        walk(node.right)

    walk(root)
    return out


# Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
def preorder_stack(root):
    out, stack = [], [root] if root is not None else []
    while stack:
        node = stack.pop()
        out.append(node.val)
        if node.right is not None:
            stack.append(node.right)
        if node.left is not None:
            stack.append(node.left)
    return out


# Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
def preorder_morris(root):
    out, cur = [], root
    while cur is not None:
        if cur.left is None:
            out.append(cur.val)
            cur = cur.right
            continue
        pred = cur.left
        while pred.right is not None and pred.right is not cur:
            pred = pred.right
        if pred.right is None:
            out.append(cur.val)  # lần đầu tới: thăm, bắc cầu về rồi đi trái
            pred.right = cur
            cur = cur.left
        else:
            pred.right = None  # lần hai: chỉ gỡ cầu và sang phải
            cur = cur.right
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
    (lambda: build([5, 3, 8, None, 4, 7]), [5, 3, 4, 8, 7]),
    (lambda: build([]), []),
    (lambda: build([1]), [1]),
    (lambda: build([2, 1, 3]), [2, 1, 3]),
    (lambda: build([0, -100, 100, -100, None, None, 0]), [0, -100, -100, 100, 0]),
    (lambda: chain(100, True), list(range(1, 101))),
    (lambda: chain(100, False), list(range(1, 101))),
]

ok = 0
for make, want in cases:
    root = make()
    before = shape(root)
    got = [preorder_recursive(root), preorder_stack(root), preorder_morris(root)]
    if all(g == want for g in got) and shape(root) == before:
        ok += 1
    else:
        print("sai:", want, got)
print(f"{ok}/{len(cases)} ca đúng")
