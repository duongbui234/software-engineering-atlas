---
title: "Delete Leaves With a Given Value"
description: "Xóa mọi lá mang giá trị target, kể cả những nút chỉ trở thành lá sau khi con của chúng bị xóa, bằng một lượt duyệt hậu thứ tự."
date: 2026-12-05
tags: [algorithms, neetcode, tree, recursion]
type: problem
level: intermediate
draft: false
lc: 1325
sources:
  - https://leetcode.com/problems/delete-leaves-with-a-given-value/
  - https://man7.org/linux/man-pages/man1/find.1.html
---

> [!tldr] Đọc nhanh
> - Xóa mọi lá có giá trị `target`. Nút cha trở thành lá sau khi bị xóa con, và cũng mang `target`, thì **cũng phải xóa**, lặp lại đến tận gốc.
> - Gỡ lá theo từng lượt rồi lặp lại cho đúng, nhưng một chuỗi 3 000 nút cần 3 000 lượt: 4 498 500 lần thăm nút.
> - [[concepts/post-order-traversal|Hậu thứ tự]] làm hết trong một lượt: sửa hai con trước, rồi mới hỏi "giờ mình có phải lá mang `target` không".
> - Hàm trả về nút mới cho cha gán vào: `node.left = f(node.left)`. Trả `null` nghĩa là "xóa tôi đi".

> [!info] Bối cảnh
> Bài LeetCode 1325 thuộc [[posts/2026-11-25-neetcode-tree-recursion|ga LINK-03: Đệ quy trên cây]] trên **tuyến NeetCode: Cấu trúc liên kết**. Ga này dùng hậu thứ tự để tính một con số từ các con. Ở đây hậu thứ tự dùng để **sửa cây**: mỗi lời gọi trả lên chính cây con đã sửa.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Lá**: nút không có con nào. Một nút có thể *trở thành* lá khi cả hai con bị xóa.
> - **Cây nhị phân**: mỗi nút có tối đa hai con. Xem [[concepts/binary-tree|Binary Tree]].
> - **Hậu thứ tự**: xử lý hai cây con trước, rồi mới tới nút. Xem [[concepts/post-order-traversal|Post-order Traversal]].
> - **Mảng theo tầng**: cách LeetCode ghi cây, đọc từng tầng từ trái sang phải, `null` là chỗ trống.

## Hình dung trước: dọn thư mục tạm

Mình cần xóa mọi file tên `tmp` trong một cây thư mục. Một thư mục tên `tmp` sau khi dọn xong mà trống rỗng thì cũng thành rác và phải xóa nốt. Lệnh `find -depth` của Unix làm đúng thứ tự cần thiết: nó đi vào trong một thư mục trước, rồi mới xét chính thư mục đó.

| Đời thường | Khái niệm |
|---|---|
| File hoặc thư mục | Nút |
| Thứ không chứa gì bên trong | Lá |
| Tên `tmp` | `val === target` |
| Thư mục trống sau khi dọn | Nút trở thành lá sau khi xóa con |
| Dọn bên trong trước, xét thư mục sau | [[concepts/post-order-traversal\|Hậu thứ tự]] |
| Gạch tên thư mục khỏi thư mục cha | Cha gán `node.left = null` |

```mermaid
flowchart TB
  A["Vào thư mục, dọn từng thứ bên trong"]
  B["Thư mục giờ có trống không?"]
  C["Không: giữ lại"]
  D["Có: tên có phải tmp không?"]
  E["Không: giữ lại"]
  F["Có: báo cha xóa mình"]
  A --> B
  B -- không --> C
  B -- có --> D
  D -- không --> E
  D -- có --> F
```

## Vấn đề: xóa lá theo dây chuyền

Cho gốc của một cây nhị phân có từ 1 đến 3 000 nút, giá trị nút và `target` nằm trong [1, 1 000]. Xóa mọi lá có giá trị `target`. Khi một nút cha mất hết con và cũng mang `target`, nó trở thành lá cần xóa, và việc này tiếp tục lên trên đến khi không còn lá nào như vậy. Trả về gốc của cây còn lại, hoặc cây rỗng nếu xóa hết.

Ví dụ cây theo tầng `[1, 2, 3, 2, null, 2, 4]` với `target = 2` còn `[1, null, 3, null, 4]`: hai lá 2 bị xóa, nút 2 bên trái gốc mất con nên cũng bị xóa. Mình từng nghĩ chỉ cần một lượt "xóa các lá đang có". Lượt đó chỉ thấy lá **ban đầu**. Nút 2 bên trái gốc lúc đầu chưa phải lá, nên bị bỏ sót.

## Cơ chế

### Cách 1: gỡ từng lớp lá rồi lặp lại

Mỗi lượt đi qua cây và gỡ những lá đang mang `target`. Một nút kiểm tra hai con của nó **trước** khi đi xuống, nên những nút vừa thành lá trong lượt này phải chờ lượt sau. Lặp đến khi một lượt không gỡ được gì. Nếu chính gốc thành lá mang `target`, trả cây rỗng.

Cách này đúng, nhưng số lượt bằng độ dài dây chuyền xóa. Trên chuỗi k nút cùng mang `target`, mỗi lượt chỉ gỡ được một nút ở đáy, nên tổng là O(k²). Bản TypeScript đếm 4 498 500 lần thăm nút với chuỗi 3 000 nút.

### Cách 2: hậu thứ tự, một lượt

Hàm `f(node)` trả về cây con của `node` sau khi đã xóa xong:
- nút rỗng trả rỗng;
- gán `node.left = f(node.left)` và `node.right = f(node.right)`;
- sau hai dòng đó, nếu `node` không còn con và mang `target`, trả rỗng; ngược lại trả `node`.

Vì hai con đã được sửa trước, câu hỏi "mình có phải lá không" luôn được hỏi trên cây đã dọn bên dưới. Dây chuyền xóa đi lên tự nhiên theo thứ tự trả về của các lời gọi. Mỗi nút được thăm một lần: thời gian O(n), bộ nhớ O(h) cho ngăn xếp gọi hàm, với h là chiều cao cây. Với chuỗi 3 000 nút, cách này thăm 6 001 lần (tính cả các nút rỗng).

Thứ tự các bước trên cây ví dụ:

```mermaid
flowchart TB
  S1["Thăm lá 2 dưới nút 2 bên trái<br/>là lá, bằng 2: xóa"]
  S2["Thăm nút 2 bên trái gốc<br/>giờ là lá, bằng 2: xóa"]
  S3["Thăm lá 2 dưới nút 3<br/>là lá, bằng 2: xóa"]
  S4["Thăm lá 4: khác 2, giữ"]
  S5["Thăm nút 3: còn con 4, giữ"]
  S6["Thăm gốc 1: còn con 3, giữ"]
  R["Kết quả: 1, null, 3, null, 4"]
  S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> R
```

### Cách 3: hậu thứ tự với ngăn xếp tự giữ

Liệt kê nút bằng một [[concepts/stack|ngăn xếp]] theo kiểu tiền thứ tự, nên cha luôn đứng trước con. Đi ngược danh sách đó thì mỗi con được xét trước cha. Một tập `gone` ghi những nút đã bị xóa. Khi tới một nút, cắt các con nằm trong `gone`, rồi kiểm tra nút đó có thành lá mang `target` không. Thời gian O(n), bộ nhớ O(n). Đề giới hạn 3 000 nút nên đệ quy vẫn qua, nhưng cách này không phụ thuộc vào [[concepts/recursion-depth-limit|giới hạn đệ quy]].

| Cách | Thời gian | Bộ nhớ phụ | Ghi chú |
|---|---|---|---|
| Gỡ từng lớp | O(n · k), k là số lượt | O(h) | Chuỗi cùng giá trị: O(n²) |
| Hậu thứ tự đệ quy | O(n) | O(h) | Lời giải gọn nhất |
| Hậu thứ tự tự giữ ngăn xếp | O(n) | O(n) | Không phụ thuộc độ sâu |

## Ví dụ chạy được

[TypeScript](../code/neetcode-delete-leaves-with-a-given-value/solution.ts) · [Python](../code/neetcode-delete-leaves-with-a-given-value/solution.py) · [Go](../code/neetcode-delete-leaves-with-a-given-value/solution.go) · [Java](../code/neetcode-delete-leaves-with-a-given-value/solution.java) · [JavaScript](../code/neetcode-delete-leaves-with-a-given-value/solution.js) · [PHP](../code/neetcode-delete-leaves-with-a-given-value/solution.php) · [Rust](../code/neetcode-delete-leaves-with-a-given-value/solution.rs)

Mỗi file chạy 8 ca. Năm ca cố định kiểm cả ba cách: ví dụ trên, xóa một nhánh mà giữ nhánh kia, dây chuyền xóa ba tầng, xóa sạch cả cây, và gốc mang `target` nhưng không phải lá. Ca thứ sáu kiểm rằng nút được giữ vẫn là chính đối tượng cũ. Ca thứ bảy đối chiếu ba cách trên 300 cây ngẫu nhiên có giá trị 1 đến 3 để dây chuyền xóa xảy ra thường xuyên. Ca cuối xóa sạch một chuỗi 3 000 nút, đúng giới hạn của đề.

```ts
// Cách 1: mỗi lượt chỉ gỡ những lá đang có giá trị target, lặp đến khi không gỡ được gì.
function removeByPasses(root: TreeNode | null, target: number): TreeNode | null {
  const pass = (node: TreeNode): number => {
    visits++
    let removed = 0
    if (node.left && isLeaf(node.left) && node.left.val === target) {
      node.left = null
      removed++
    }
    if (node.right && isLeaf(node.right) && node.right.val === target) {
      node.right = null
      removed++
    }
    if (node.left) removed += pass(node.left)
    if (node.right) removed += pass(node.right)
    return removed
  }
  while (root) {
    if (isLeaf(root) && root.val === target) return null
    if (pass(root) === 0) break
  }
  return root
}

// Cách 2: hậu thứ tự. Sửa hai con trước, rồi mới hỏi nút này có thành lá không.
function removeLeafNodes(node: TreeNode | null, target: number): TreeNode | null {
  visits++
  if (!node) return null
  node.left = removeLeafNodes(node.left, target)
  node.right = removeLeafNodes(node.right, target)
  return isLeaf(node) && node.val === target ? null : node
}

// Cách 3: cùng hậu thứ tự, nhưng tự giữ ngăn xếp thay cho đệ quy.
function removeIterative(root: TreeNode | null, target: number): TreeNode | null {
  if (!root) return null
  const order: TreeNode[] = []
  const stack = [root]
  while (stack.length > 0) {
    const node = stack.pop()!
    order.push(node) // cha luôn đứng trước con trong order
    if (node.left) stack.push(node.left)
    if (node.right) stack.push(node.right)
  }
  const gone = new Set<TreeNode>()
  for (let i = order.length - 1; i >= 0; i--) {
    const node = order[i]
    if (node.left && gone.has(node.left)) node.left = null
    if (node.right && gone.has(node.right)) node.right = null
    if (isLeaf(node) && node.val === target) gone.add(node)
  }
  return gone.has(root) ? null : root
}
```

```python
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
```

```go
// Cách 1: mỗi lượt chỉ gỡ những lá đang có giá trị target, lặp đến khi không gỡ được gì.
func removeByPasses(root *TreeNode, target int) *TreeNode {
	var pass func(*TreeNode) int
	pass = func(node *TreeNode) int {
		removed := 0
		if node.Left != nil && isLeaf(node.Left) && node.Left.Val == target {
			node.Left = nil
			removed++
		}
		if node.Right != nil && isLeaf(node.Right) && node.Right.Val == target {
			node.Right = nil
			removed++
		}
		if node.Left != nil {
			removed += pass(node.Left)
		}
		if node.Right != nil {
			removed += pass(node.Right)
		}
		return removed
	}
	for root != nil {
		if isLeaf(root) && root.Val == target {
			return nil
		}
		if pass(root) == 0 {
			break
		}
	}
	return root
}

// Cách 2: hậu thứ tự. Sửa hai con trước, rồi mới hỏi nút này có thành lá không.
func removeLeafNodes(node *TreeNode, target int) *TreeNode {
	if node == nil {
		return nil
	}
	node.Left = removeLeafNodes(node.Left, target)
	node.Right = removeLeafNodes(node.Right, target)
	if isLeaf(node) && node.Val == target {
		return nil
	}
	return node
}

// Cách 3: cùng hậu thứ tự, nhưng tự giữ ngăn xếp thay cho đệ quy.
func removeIterative(root *TreeNode, target int) *TreeNode {
	if root == nil {
		return nil
	}
	order := []*TreeNode{}
	stack := []*TreeNode{root}
	for len(stack) > 0 {
		node := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		order = append(order, node) // cha luôn đứng trước con trong order
		if node.Left != nil {
			stack = append(stack, node.Left)
		}
		if node.Right != nil {
			stack = append(stack, node.Right)
		}
	}
	gone := map[*TreeNode]bool{}
	for i := len(order) - 1; i >= 0; i-- {
		node := order[i]
		if gone[node.Left] {
			node.Left = nil
		}
		if gone[node.Right] {
			node.Right = nil
		}
		if isLeaf(node) && node.Val == target {
			gone[node] = true
		}
	}
	if gone[root] {
		return nil
	}
	return root
}
```

```java
// Cách 1: mỗi lượt chỉ gỡ những lá đang có giá trị target, lặp đến khi không gỡ được gì.
static TreeNode removeByPasses(TreeNode root, int target) {
    while (root != null) {
        if (isLeaf(root) && root.val == target) return null;
        if (pass(root, target) == 0) break;
    }
    return root;
}

static int pass(TreeNode node, int target) {
    int removed = 0;
    if (node.left != null && isLeaf(node.left) && node.left.val == target) {
        node.left = null;
        removed++;
    }
    if (node.right != null && isLeaf(node.right) && node.right.val == target) {
        node.right = null;
        removed++;
    }
    if (node.left != null) removed += pass(node.left, target);
    if (node.right != null) removed += pass(node.right, target);
    return removed;
}

// Cách 2: hậu thứ tự. Sửa hai con trước, rồi mới hỏi nút này có thành lá không.
static TreeNode removeLeafNodes(TreeNode node, int target) {
    if (node == null) return null;
    node.left = removeLeafNodes(node.left, target);
    node.right = removeLeafNodes(node.right, target);
    return isLeaf(node) && node.val == target ? null : node;
}

// Cách 3: cùng hậu thứ tự, nhưng tự giữ ngăn xếp thay cho đệ quy.
static TreeNode removeIterative(TreeNode root, int target) {
    if (root == null) return null;
    var order = new ArrayList<TreeNode>();
    var stack = new ArrayDeque<TreeNode>();
    stack.push(root);
    while (!stack.isEmpty()) {
        var node = stack.pop();
        order.add(node); // cha luôn đứng trước con trong order
        if (node.left != null) stack.push(node.left);
        if (node.right != null) stack.push(node.right);
    }
    Set<TreeNode> gone = Collections.newSetFromMap(new IdentityHashMap<>());
    for (int i = order.size() - 1; i >= 0; i--) {
        var node = order.get(i);
        if (node.left != null && gone.contains(node.left)) node.left = null;
        if (node.right != null && gone.contains(node.right)) node.right = null;
        if (isLeaf(node) && node.val == target) gone.add(node);
    }
    return gone.contains(root) ? null : root;
}
```

```javascript
// Cách 1: mỗi lượt chỉ gỡ những lá đang có giá trị target, lặp đến khi không gỡ được gì.
function removeByPasses(root, target) {
  const pass = (node) => {
    visits++
    let removed = 0
    if (node.left && isLeaf(node.left) && node.left.val === target) {
      node.left = null
      removed++
    }
    if (node.right && isLeaf(node.right) && node.right.val === target) {
      node.right = null
      removed++
    }
    if (node.left) removed += pass(node.left)
    if (node.right) removed += pass(node.right)
    return removed
  }
  while (root) {
    if (isLeaf(root) && root.val === target) return null
    if (pass(root) === 0) break
  }
  return root
}

// Cách 2: hậu thứ tự. Sửa hai con trước, rồi mới hỏi nút này có thành lá không.
function removeLeafNodes(node, target) {
  visits++
  if (!node) return null
  node.left = removeLeafNodes(node.left, target)
  node.right = removeLeafNodes(node.right, target)
  return isLeaf(node) && node.val === target ? null : node
}

// Cách 3: cùng hậu thứ tự, nhưng tự giữ ngăn xếp thay cho đệ quy.
function removeIterative(root, target) {
  if (!root) return null
  const order = []
  const stack = [root]
  while (stack.length > 0) {
    const node = stack.pop()
    order.push(node) // cha luôn đứng trước con trong order
    if (node.left) stack.push(node.left)
    if (node.right) stack.push(node.right)
  }
  const gone = new Set()
  for (let i = order.length - 1; i >= 0; i--) {
    const node = order[i]
    if (node.left && gone.has(node.left)) node.left = null
    if (node.right && gone.has(node.right)) node.right = null
    if (isLeaf(node) && node.val === target) gone.add(node)
  }
  return gone.has(root) ? null : root
}
```

```php
// Cách 1: mỗi lượt chỉ gỡ những lá đang có giá trị target, lặp đến khi không gỡ được gì.
function onePass(TreeNode $node, int $target): int {
    $removed = 0;
    if ($node->left && isLeaf($node->left) && $node->left->val === $target) {
        $node->left = null;
        $removed++;
    }
    if ($node->right && isLeaf($node->right) && $node->right->val === $target) {
        $node->right = null;
        $removed++;
    }
    if ($node->left) $removed += onePass($node->left, $target);
    if ($node->right) $removed += onePass($node->right, $target);
    return $removed;
}

function removeByPasses(?TreeNode $root, int $target): ?TreeNode {
    while ($root) {
        if (isLeaf($root) && $root->val === $target) return null;
        if (onePass($root, $target) === 0) break;
    }
    return $root;
}

// Cách 2: hậu thứ tự. Sửa hai con trước, rồi mới hỏi nút này có thành lá không.
function removeLeafNodes(?TreeNode $node, int $target): ?TreeNode {
    if ($node === null) return null;
    $node->left = removeLeafNodes($node->left, $target);
    $node->right = removeLeafNodes($node->right, $target);
    return isLeaf($node) && $node->val === $target ? null : $node;
}

// Cách 3: cùng hậu thứ tự, nhưng tự giữ ngăn xếp thay cho đệ quy.
function removeIterative(?TreeNode $root, int $target): ?TreeNode {
    if ($root === null) return null;
    $order = [];
    $stack = [$root];
    while ($stack) {
        $node = array_pop($stack);
        $order[] = $node; // cha luôn đứng trước con trong order
        if ($node->left) $stack[] = $node->left;
        if ($node->right) $stack[] = $node->right;
    }
    $gone = []; // khóa là spl_object_id của nút đã gỡ
    for ($i = count($order) - 1; $i >= 0; $i--) {
        $node = $order[$i];
        if ($node->left && isset($gone[spl_object_id($node->left)])) $node->left = null;
        if ($node->right && isset($gone[spl_object_id($node->right)])) $node->right = null;
        if (isLeaf($node) && $node->val === $target) $gone[spl_object_id($node)] = true;
    }
    return isset($gone[spl_object_id($root)]) ? null : $root;
}
```

```rust
fn is_target_leaf(node: &Node, target: i32) -> bool {
    node.as_ref().is_some_and(|n| {
        let n = n.borrow();
        n.left.is_none() && n.right.is_none() && n.val == target
    })
}

// Cách 1: mỗi lượt chỉ gỡ những lá đang có giá trị target, lặp đến khi không gỡ được gì.
fn remove_by_passes(root: Node, target: i32) -> Node {
    fn one_pass(node: &Rc<RefCell<TreeNode>>, target: i32) -> usize {
        let mut n = node.borrow_mut();
        let mut removed = 0;
        if is_target_leaf(&n.left, target) {
            n.left = None;
            removed += 1;
        }
        if is_target_leaf(&n.right, target) {
            n.right = None;
            removed += 1;
        }
        for child in [&n.left, &n.right].into_iter().flatten() {
            removed += one_pass(child, target);
        }
        removed
    }
    let root_rc = root.clone()?;
    loop {
        if is_target_leaf(&root, target) {
            return None;
        }
        if one_pass(&root_rc, target) == 0 {
            return root;
        }
    }
}

// Cách 2: hậu thứ tự. Sửa hai con trước, rồi mới hỏi nút này có thành lá không.
fn remove_leaf_nodes(root: Node, target: i32) -> Node {
    let node = root?;
    {
        let mut n = node.borrow_mut();
        n.left = remove_leaf_nodes(n.left.take(), target);
        n.right = remove_leaf_nodes(n.right.take(), target);
    }
    let node = Some(node);
    if is_target_leaf(&node, target) { None } else { node }
}

// Cách 3: cùng hậu thứ tự, nhưng tự giữ ngăn xếp thay cho đệ quy.
fn remove_iterative(root: Node, target: i32) -> Node {
    let root_rc = root.clone()?;
    let mut order = Vec::new();
    let mut stack = vec![root_rc.clone()];
    while let Some(node) = stack.pop() {
        let n = node.borrow();
        stack.extend(n.left.clone());
        stack.extend(n.right.clone());
        drop(n);
        order.push(node); // cha luôn đứng trước con trong order
    }
    let mut gone: HashSet<*const RefCell<TreeNode>> = HashSet::new();
    let is_gone = |gone: &HashSet<_>, child: &Node| child.as_ref().is_some_and(|c| gone.contains(&Rc::as_ptr(c)));
    for node in order.iter().rev() {
        let mut n = node.borrow_mut();
        if is_gone(&gone, &n.left) {
            n.left = None;
        }
        if is_gone(&gone, &n.right) {
            n.right = None;
        }
        if n.left.is_none() && n.right.is_none() && n.val == target {
            gone.insert(Rc::as_ptr(node));
        }
    }
    if gone.contains(&Rc::as_ptr(&root_rc)) { None } else { root }
}
```

```text
8/8 ca đúng
removeByPasses: 4498500 lần thăm, 99.3 ms
removeLeafNodes: 6001 lần thăm, 0.8 ms
```

Python, Go, Java, PHP và Rust chỉ in dòng đầu. Hai dòng đo chỉ có ở bản TypeScript và JavaScript, chạy trên chuỗi 3 000 nút cùng mang `target`. Kết quả trên là của bản TypeScript.

## Hiểu lầm và bẫy hay gặp

- **Một lượt xóa lá là đủ.** Một lượt chỉ thấy lá ban đầu. Ca `[1, 2, null, 2, null, 2]` với `target = 2` cần ba lượt mới còn `[1]`.
- **Kiểm tra "là lá" trước khi đệ quy.** Nếu hỏi `node` có phải lá trước khi sửa hai con, kết quả giống hệt một lượt của cách 1. Câu hỏi phải nằm **sau** hai lời gọi con.
- **Quên gán lại con.** Gọi `f(node.left)` mà không gán kết quả vào `node.left` thì nút bị xóa vẫn còn treo trên cây. Cha là nơi duy nhất có thể cắt liên kết tới con.
- **Quên trường hợp gốc bị xóa.** Khi cả cây bị xóa, hàm phải trả rỗng. Trả `root` cũ sẽ để lại một nút đã bị xóa.
- **Python và độ sâu đệ quy.** Chuỗi 3 000 nút vượt giới hạn mặc định 1 000 tầng, nên file Python nâng giới hạn lên 10 000.
- **Tên hàm trùng trong PHP.** `serialize` là hàm có sẵn của PHP, nên bản PHP đặt tên hàm đọc cây là `levelOrder`.
- **Rust và quyền sở hữu.** Bản đệ quy dùng `take()` để lấy con ra khỏi nút, sửa xong rồi gán lại. Bản gỡ từng lớp giữ `borrow_mut()` trên cha trong lúc chỉ đọc con, vì con là một `RefCell` khác.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao hậu thứ tự xử lý được dây chuyền xóa trong một lượt?
> Khi tới lượt một nút, hai cây con đã được dọn xong. Nếu chúng bị xóa hết, nút đã là lá ngay lúc được hỏi, nên nó bị xóa luôn và báo lên cha bằng giá trị trả về rỗng.

> [!question]- Nếu gốc mang `target` nhưng còn một con không bị xóa thì sao?
> Gốc được giữ lại. Chỉ lá mới bị xóa, và gốc vẫn còn con. Ca `[1, 2, 3]` với `target = 1` kiểm đúng điều này.

> [!question]- Cách 1 tốn bao nhiêu lượt trên một cây bất kỳ?
> Bằng độ dài dây chuyền xóa dài nhất, cộng một lượt cuối để thấy không còn gì để gỡ, trừ khi chính gốc bị xóa. Trên chuỗi k nút cùng mang `target`, mỗi lượt gỡ đúng một nút ở đáy.

## Tham khảo

- [Delete Leaves With a Given Value (LeetCode 1325)](https://leetcode.com/problems/delete-leaves-with-a-given-value/)
- [`find(1)`, tùy chọn `-depth`](https://man7.org/linux/man-pages/man1/find.1.html)
