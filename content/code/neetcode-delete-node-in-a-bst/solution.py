# LC 450 Delete Node in a BST: dựng lại từ trung thứ tự, đệ quy chép giá trị nút kế tiếp,
# và vòng lặp nối lại chính nút kế tiếp (giữ danh tính nút).
# Chạy: python3 solution.py


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


# Cách 1: đọc trung thứ tự ra dãy tăng, bỏ key, dựng lại cây cân bằng. O(n) thời gian và bộ nhớ.
def delete_by_rebuild(root, key):
    vals = [n.val for n in inorder_nodes(root) if n.val != key]

    def build(lo, hi):
        if lo > hi:
            return None
        mid = (lo + hi) // 2
        return TreeNode(vals[mid], build(lo, mid - 1), build(mid + 1, hi))

    return build(0, len(vals) - 1)


# Cách 2: đệ quy. Nút có hai con thì chép giá trị nút kế tiếp (nhỏ nhất bên phải) vào,
# rồi xóa nút kế tiếp khỏi cây con phải. O(h) thời gian, O(h) ngăn xếp.
def delete_recursive(root, key):
    if root is None:
        return None
    if key < root.val:
        root.left = delete_recursive(root.left, key)
        return root
    if key > root.val:
        root.right = delete_recursive(root.right, key)
        return root
    if root.left is None:
        return root.right
    if root.right is None:
        return root.left
    succ = root.right
    while succ.left is not None:
        succ = succ.left
    root.val = succ.val
    root.right = delete_recursive(root.right, succ.val)
    return root


# Cách 3: vòng lặp, không chép giá trị: gỡ nút kế tiếp khỏi chỗ cũ và đặt nó vào chỗ nút bị xóa.
# O(h) thời gian, O(1) bộ nhớ phụ.
def delete_node(root, key):
    parent, node = None, root
    while node is not None and node.val != key:
        parent = node
        node = node.left if key < node.val else node.right
    if node is None:
        return root  # key không có trong cây
    if node.left is None:
        replacement = node.right
    elif node.right is None:
        replacement = node.left
    else:
        succ_parent, succ = node, node.right
        while succ.left is not None:
            succ_parent, succ = succ, succ.left
        if succ_parent is not node:
            succ_parent.left = succ.right  # succ không có con trái; con phải của nó lên thế chỗ
            succ.right = node.right
        succ.left = node.left
        replacement = succ
    if parent is None:
        return replacement
    if parent.left is node:
        parent.left = replacement
    else:
        parent.right = replacement
    return root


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


def insert(root, val):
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


# Chạy cả ba cách trên bản sao riêng. Với cách 3 còn kiểm: các nút còn lại đúng là nút cũ trừ nút có key.
def all_ways(make, key):
    expected = [n.val for n in inorder_nodes(make()) if n.val != key]

    def same(root):
        return is_bst(root) and [n.val for n in inorder_nodes(root)] == expected

    if not same(delete_by_rebuild(make(), key)):
        return False
    if not same(delete_recursive(make(), key)):
        return False
    root = make()
    before = [n for n in inorder_nodes(root) if n.val != key]
    after = delete_node(root, key)
    left = {id(n) for n in inorder_nodes(after)}
    return same(after) and all(id(n) in left for n in before)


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
        # 3/4 số lần xóa một khóa có thật, còn lại một khóa ngẫu nhiên (thường không có).
        key = vals[rand(len(vals))] if vals and rand(4) else rand(201) - 100

        def make():
            r = None
            for v in vals:
                r = insert(r, v)
            return r

        if not all_ways(make, key):
            return False
    return True


# Chuỗi lệch 10^4 nút: xóa nút giữa bằng vòng lặp, không tốn ngăn xếp gọi hàm.
def chain_case():
    n = 10_000
    root = tail = TreeNode(1)
    for v in range(2, n + 1):
        tail.right = TreeNode(v)
        tail = tail.right
    out = delete_node(root, 5_000)
    vals = [x.val for x in inorder_nodes(out)]
    return out is root and len(vals) == n - 1 and 5_000 not in vals and is_bst(out)


sample = [5, 3, 6, 2, 4, None, 7]
results = [
    all_ways(lambda: from_level(sample), 3),
    all_ways(lambda: from_level(sample), 0),
    all_ways(lambda: from_level([]), 0),
    all_ways(lambda: from_level([5]), 5),
    all_ways(lambda: from_level([5, 3, 8, None, None, None, 9]), 5),  # nút kế tiếp là con phải
    all_ways(lambda: from_level([50, 30, 70, 20, 40, 60, 80, None, None, None, None, 55, 65]), 50),  # nút kế tiếp nằm sâu
    all_ways(lambda: from_level([50, 30, 70, 20, 40, 60, 80]), 20),  # xóa lá
    random_case(),
    chain_case(),
]
print(f"{sum(results)}/{len(results)} ca đúng")
