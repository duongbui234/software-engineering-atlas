import sys

sys.setrecursionlimit(10_000)  # mặc định 1 000 không đủ cho chuỗi 3 000 nút


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def build(arr):
    """Dựng cây từ mảng theo tầng kiểu LeetCode: None là chỗ trống."""
    if not arr or arr[0] is None:
        return None
    root = TreeNode(arr[0])
    queue = [root]
    i, head = 1, 0
    while head < len(queue) and i < len(arr):
        node = queue[head]
        head += 1
        if arr[i] is not None:
            node.left = TreeNode(arr[i])
            queue.append(node.left)
        i += 1
        if i < len(arr) and arr[i] is not None:
            node.right = TreeNode(arr[i])
            queue.append(node.right)
        i += 1
    return root


def serialize(root):
    """Đọc cây ra mảng theo tầng, bỏ các None ở cuối."""
    out, queue = [], [root]
    for node in queue:
        out.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out


def is_leaf(node):
    return node.left is None and node.right is None


# BEGIN SOLUTION
def remove_by_passes(root, target):
    """Cách 1: mỗi lượt chỉ gỡ những lá đang có giá trị target, lặp đến khi không gỡ được gì."""

    def one_pass(node):
        removed = 0
        if node.left and is_leaf(node.left) and node.left.val == target:
            node.left = None
            removed += 1
        if node.right and is_leaf(node.right) and node.right.val == target:
            node.right = None
            removed += 1
        if node.left:
            removed += one_pass(node.left)
        if node.right:
            removed += one_pass(node.right)
        return removed

    while root:
        if is_leaf(root) and root.val == target:
            return None
        if one_pass(root) == 0:
            break
    return root


def remove_leaf_nodes(node, target):
    """Cách 2: hậu thứ tự. Sửa hai con trước, rồi mới hỏi nút này có thành lá không."""
    if node is None:
        return None
    node.left = remove_leaf_nodes(node.left, target)
    node.right = remove_leaf_nodes(node.right, target)
    return None if is_leaf(node) and node.val == target else node


def remove_iterative(root, target):
    """Cách 3: cùng hậu thứ tự, nhưng tự giữ ngăn xếp thay cho đệ quy."""
    if root is None:
        return None
    order, stack = [], [root]
    while stack:
        node = stack.pop()
        order.append(node)  # cha luôn đứng trước con trong order
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    gone = set()
    for node in reversed(order):
        if node.left in gone:
            node.left = None
        if node.right in gone:
            node.right = None
        if is_leaf(node) and node.val == target:
            gone.add(node)
    return None if root in gone else root
# END SOLUTION


def left_chain(n, val):
    """Chuỗi chỉ có con trái, mọi nút cùng giá trị."""
    root = node = TreeNode(val)
    for _ in range(n - 1):
        node.left = TreeNode(val)
        node = node.left
    return root


seed = 1325


def rand(m):
    global seed
    seed = seed * 48271 % 2147483647
    return seed % m


ok = total = 0


def check(name, cond):
    global ok, total
    total += 1
    if cond:
        ok += 1
    else:
        print("SAI:", name)


solvers = [remove_by_passes, remove_leaf_nodes, remove_iterative]
fixed = [
    ([1, 2, 3, 2, None, 2, 4], 2, [1, None, 3, None, 4]),
    ([1, 3, 3, 3, 2], 3, [1, 3, None, None, 2]),
    ([1, 2, None, 2, None, 2], 2, [1]),
    ([1, 1, 1], 1, []),
    ([1, 2, 3], 1, [1, 2, 3]),
]
for arr, target, want in fixed:
    check(str(arr), all(serialize(solve(build(arr), target)) == want for solve in solvers))

# Nút được giữ lại vẫn là chính nút cũ, không phải bản sao.
keep = build([5, 2, 7])
kept_right = keep.right
check("giữ danh tính nút", remove_leaf_nodes(keep, 2) is keep and keep.right is kept_right and keep.left is None)

agree = True
for _ in range(300):
    length = 1 + rand(14)
    arr = [1 + rand(3)]
    for _ in range(1, length):
        arr.append(None if rand(4) == 0 else 1 + rand(3))
    target = 1 + rand(3)
    outs = [serialize(solve(build(arr), target)) for solve in solvers]
    if outs[0] != outs[1] or outs[0] != outs[2]:
        agree = False
check("300 cây ngẫu nhiên", agree)

# Chuỗi 3 000 nút (giới hạn của đề) toàn giá trị target: xóa sạch.
check(
    "chuỗi 3 000 nút",
    remove_leaf_nodes(left_chain(3_000, 5), 5) is None and remove_iterative(left_chain(3_000, 5), 5) is None,
)

print(f"{ok}/{total} ca đúng")
