import sys

sys.setrecursionlimit(4_000)  # mặc định 1 000 không đủ cho chuỗi 1 000 nút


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


# BEGIN SOLUTION
def rob_brute(node):
    """Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần."""
    if node is None:
        return 0
    take = node.val
    if node.left:
        take += rob_brute(node.left.left) + rob_brute(node.left.right)
    if node.right:
        take += rob_brute(node.right.left) + rob_brute(node.right.right)
    return max(take, rob_brute(node.left) + rob_brute(node.right))


def rob_memo(root):
    """Cách 2: như cách 1, nhưng nhớ kết quả theo chính nút."""
    memo = {}

    def go(node):
        if node is None:
            return 0
        if node in memo:
            return memo[node]
        take = node.val
        if node.left:
            take += go(node.left.left) + go(node.left.right)
        if node.right:
            take += go(node.right.left) + go(node.right.right)
        memo[node] = max(take, go(node.left) + go(node.right))
        return memo[node]

    return go(root)


def rob(root):
    """Cách 3: mỗi nút trả một cặp (lấy nút này, bỏ nút này), duyệt hậu thứ tự."""

    def pair(node):
        if node is None:
            return 0, 0
        l_take, l_skip = pair(node.left)
        r_take, r_skip = pair(node.right)
        return node.val + l_skip + r_skip, max(l_take, l_skip) + max(r_take, r_skip)

    return max(pair(root))


def rob_iterative(root):
    """Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy."""
    if root is None:
        return 0
    order, stack = [], [root]
    while stack:
        node = stack.pop()
        order.append(node)  # cha luôn đứng trước con trong order
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    pairs = {None: (0, 0)}
    for node in reversed(order):
        l_take, l_skip = pairs[node.left]
        r_take, r_skip = pairs[node.right]
        pairs[node] = (node.val + l_skip + r_skip, max(l_take, l_skip) + max(r_take, r_skip))
    return max(pairs[root])
# END SOLUTION


def left_chain(n):
    """Chuỗi chỉ có con trái: 1, 2, 3, ... từ gốc xuống."""
    root = node = TreeNode(1)
    for v in range(2, n + 1):
        node.left = TreeNode(v)
        node = node.left
    return root


seed = 2024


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


fixed = [
    ([3, 2, 3, None, 3, None, 1], 7),
    ([3, 4, 5, 1, 3, None, 1], 9),
    ([7], 7),
    ([4, 1, None, 2, None, 3], 7),
    ([2, 1, 3, None, 4], 7),
]
for arr, want in fixed:
    root = build(arr)
    got = [rob_brute(root), rob_memo(root), rob(root), rob_iterative(root)]
    check(str(arr), all(x == want for x in got))

agree = True
for _ in range(300):
    length = 1 + rand(14)
    arr = [rand(21)]
    for _ in range(1, length):
        arr.append(None if rand(4) == 0 else rand(21))
    root = build(arr)
    a = rob_brute(root)
    if a != rob_memo(root) or a != rob(root) or a != rob_iterative(root):
        agree = False
check("300 cây ngẫu nhiên", agree)

# Chuỗi n nút (n chẵn): chọn n, n - 2, ..., 2, tổng = n(n + 2) / 4.
chain1k = left_chain(1_000)
check("chuỗi 1 000 nút", all(x == 250_500 for x in (rob_memo(chain1k), rob(chain1k), rob_iterative(chain1k))))
# Chuỗi 10 000 nút: bản tự giữ ngăn xếp không phụ thuộc giới hạn đệ quy.
check("chuỗi 10 000 nút", rob_iterative(left_chain(10_000)) == 25_005_000)

print(f"{ok}/{total} ca đúng")
