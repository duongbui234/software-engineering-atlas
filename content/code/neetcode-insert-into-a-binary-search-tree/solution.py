# LC 701 Insert into a Binary Search Tree: chèn đệ quy và chèn bằng vòng lặp.
# Chạy: python3 solution.py


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


# Cách 1: đệ quy. Mỗi tầng trả về gốc cây con của nó, tầng trên gán lại vào left/right.
def insert_recursive(root, val):
    if root is None:
        return TreeNode(val)
    if val < root.val:
        root.left = insert_recursive(root.left, val)
    else:
        root.right = insert_recursive(root.right, val)
    return root


# Cách 2: vòng lặp. Đi một đường từ gốc, gắn lá mới vào ô trống đầu tiên gặp.
def insert_into_bst(root, val):
    leaf = TreeNode(val)
    if root is None:
        return leaf
    node = root
    while True:
        if val < node.val:
            if node.left is None:
                node.left = leaf
                return root
            node = node.left
        else:
            if node.right is None:
                node.right = leaf
                return root
            node = node.right


# ---------- kiểm tra ----------

def from_level(arr):
    if not arr or arr[0] is None:
        return None
    root = TreeNode(arr[0])
    queue = [root]
    i = 1
    q = 0
    while q < len(queue) and i < len(arr):
        node = queue[q]
        q += 1
        if arr[i] is not None:
            node.left = TreeNode(arr[i])
            queue.append(node.left)
        i += 1
        if i < len(arr) and arr[i] is not None:
            node.right = TreeNode(arr[i])
            queue.append(node.right)
        i += 1
    return root


def inorder_nodes(root):
    out, stack, node = [], [], root
    while node is not None or stack:
        while node is not None:
            stack.append(node)
            node = node.left
        node = stack.pop()
        out.append(node)
        node = node.right
    return out


# BST hợp lệ: mọi nút nằm trong khoảng mở do tổ tiên đặt ra (ngăn xếp, chạy được mọi độ sâu).
def is_bst(root):
    stack = [(root, float("-inf"), float("inf"))]
    while stack:
        node, lo, hi = stack.pop()
        if node is None:
            continue
        if not lo < node.val < hi:
            return False
        stack.append((node.left, lo, node.val))
        stack.append((node.right, node.val, hi))
    return True


# Sau khi chèn: cây vẫn là BST, trung thứ tự đúng dãy mong đợi, và mọi nút cũ vẫn còn.
def ok(root, expected, old_nodes):
    nodes = inorder_nodes(root)
    kept = {id(n) for n in nodes}
    return (is_bst(root) and [n.val for n in nodes] == expected
            and all(id(n) in kept for n in old_nodes))


def both_ways(arr, val):
    expected = sorted([v for v in arr if v is not None] + [val])
    for insert in (insert_recursive, insert_into_bst):
        root = from_level(arr)
        old = inorder_nodes(root)
        out = insert(root, val)
        if not ok(out, expected, old):
            return False
        if root is not None and out is not root:
            return False
    return True


# Bộ sinh số MINSTD, giống các bản ngôn ngữ khác.
seed = 12345


def rand(n):
    global seed
    seed = seed * 48271 % 2147483647
    return seed % n


def random_case():
    for _ in range(300):
        size = rand(40)
        vals = []
        while len(vals) < size:
            v = rand(201) - 100
            if v not in vals:
                vals.append(v)
        val = rand(201) - 100
        while val in vals:
            val = rand(201) - 100
        for insert in (insert_recursive, insert_into_bst):
            root = None
            for v in vals:
                root = insert_into_bst(root, v)
            old = inorder_nodes(root)
            if not ok(insert(root, val), sorted(vals + [val]), old):
                return False
    return True


def chain(n):
    root = tail = TreeNode(1)
    for v in range(2, n + 1):
        tail.right = TreeNode(v)
        tail = tail.right
    return root, tail


# Chuỗi lệch 10^4 nút: bản vòng lặp chạy được; bản đệ quy vượt giới hạn 1 000 tầng của Python.
def chain_case():
    n = 10_000
    root, tail = chain(n)
    out = insert_into_bst(root, n + 1)
    if not (out is root and tail.right.val == n + 1 and is_bst(out)):
        return False
    root, _ = chain(n)
    try:
        insert_recursive(root, n + 1)
        return False
    except RecursionError:
        return True


results = [
    both_ways([4, 2, 7, 1, 3], 5),
    both_ways([], 5),
    both_ways([40, 20, 60, 10, 30, 50, 70], 25),
    both_ways([8, None, 12, None, 15], -3),
    random_case(),
    chain_case(),
]
print(f"{sum(results)}/{len(results)} ca đúng")
