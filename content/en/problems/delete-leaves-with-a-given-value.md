---
title: "Delete Leaves With a Given Value"
description: "Delete every leaf holding target, including nodes that only become leaves after their children are deleted, in a single post-order pass."
date: 2026-12-05
tags: [algorithms, neetcode, tree, recursion]
type: problem
level: intermediate
draft: false
lc: 1325
lang: en
sources:
  - https://leetcode.com/problems/delete-leaves-with-a-given-value/
  - https://man7.org/linux/man-pages/man1/find.1.html
---

> [!tldr] Quick read
> - Delete every leaf whose value is `target`. A parent that becomes a leaf after losing its children, and also holds `target`, **must be deleted too**, all the way up to the root.
> - Removing leaves layer by layer and repeating gets it right, but a 3,000-node chain needs 3,000 passes: 4,498,500 node visits.
> - [[en/concepts/post-order-traversal|Post-order]] does it all in one pass: fix both children first, then ask "am I now a leaf holding `target`?".
> - The function returns the new subtree for the parent to assign: `node.left = f(node.left)`. Returning `null` means "delete me".

> [!info] Context
> LeetCode 1325 belongs to [[en/posts/2026-11-25-neetcode-tree-recursion|station LINK-03: Tree Recursion]] on the **NeetCode Linked Structures line**. That station uses post-order to compute a number from the children. Here post-order is used to **edit the tree**: each call returns its subtree after the edit.

> [!abstract]- Quick glossary for this post (click to open)
> - **Leaf**: a node with no children. A node can *become* a leaf once both its children are deleted.
> - **Binary tree**: each node has at most two children. See [[en/concepts/binary-tree|Binary Tree]].
> - **Post-order**: handle both subtrees first, then the node. See [[en/concepts/post-order-traversal|Post-order Traversal]].
> - **Level-order array**: LeetCode's way of writing a tree, level by level from left to right, with `null` for an empty slot.

## Picture it first: cleaning out temp folders

I need to delete every file named `tmp` in a directory tree. A folder named `tmp` that ends up empty after cleaning has become junk too and must go as well. The Unix `find -depth` command walks in exactly the order this needs: it goes inside a directory first and only then considers the directory itself.

| Everyday life | Concept |
|---|---|
| A file or a folder | Node |
| Something with nothing inside | Leaf |
| Named `tmp` | `val === target` |
| A folder left empty after cleaning | A node that becomes a leaf after its children are deleted |
| Clean the inside first, judge the folder afterwards | [[en/concepts/post-order-traversal\|Post-order]] |
| Strike the folder from its parent folder | The parent assigns `node.left = null` |

```mermaid
flowchart TB
  A["Enter the folder, clean<br/>each item inside"]
  B["Is the folder empty now?"]
  C["No: keep it"]
  D["Yes: is it named tmp?"]
  E["No: keep it"]
  F["Yes: tell the parent<br/>to delete me"]
  A --> B
  B -- no --> C
  B -- yes --> D
  D -- no --> E
  D -- yes --> F
```

## The problem: deleting leaves in a chain reaction

Given the root of a binary tree with 1 to 3,000 nodes, where node values and `target` lie in [1, 1,000], delete every leaf whose value is `target`. When a parent loses all its children and also holds `target`, it becomes a leaf to delete, and this keeps going upward until no such leaf is left. Return the root of the remaining tree, or an empty tree if everything was deleted.

For example, the level-order tree `[1, 2, 3, 2, null, 2, 4]` with `target = 2` leaves `[1, null, 3, null, 4]`: the two leaves with value 2 are deleted, and the 2 on the root's left loses its child, so it goes too. I used to think one pass of "delete the current leaves" was enough. That pass only sees the **original** leaves. The 2 on the root's left was not a leaf at first, so it was missed.

## How it works

### Approach 1: peel one layer of leaves and repeat

Each pass walks the tree and removes the leaves that currently hold `target`. A node checks its two children **before** walking down, so nodes that become leaves during this pass wait for the next one. Repeat until a pass removes nothing. If the root itself becomes a leaf holding `target`, return an empty tree.

This is correct, but the number of passes equals the length of the deletion chain. On a chain of k nodes all holding `target`, each pass removes only the bottom node, for O(k²) in total. The TypeScript version counted 4,498,500 node visits on a 3,000-node chain.

### Approach 2: post-order, one pass

The function `f(node)` returns `node`'s subtree after all deletions:
- an empty node returns empty;
- assign `node.left = f(node.left)` and `node.right = f(node.right)`;
- after those two lines, if `node` has no children left and holds `target`, return empty; otherwise return `node`.

Because both children are fixed first, the question "am I a leaf?" is always asked about a tree that is already cleaned below. The deletion chain climbs naturally as the calls return. Each node is visited once: O(n) time and O(h) memory for the call stack, where h is the tree height. On the 3,000-node chain this approach makes 6,001 visits (counting empty nodes).

The order of steps on the example tree:

```mermaid
flowchart TB
  S1["Visit the leaf 2 under the left 2<br/>leaf, equals 2: delete"]
  S2["Visit the 2 left of the root<br/>now a leaf, equals 2: delete"]
  S3["Visit the leaf 2 under node 3<br/>leaf, equals 2: delete"]
  S4["Visit leaf 4: not 2, keep"]
  S5["Visit node 3: still has 4, keep"]
  S6["Visit root 1: still has 3, keep"]
  R["Result: 1, null, 3, null, 4"]
  S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> R
```

### Approach 3: post-order with an explicit stack

List the nodes with a [[en/concepts/stack|stack]] in pre-order fashion, so each parent comes before its children. Walking that list backwards handles each child before its parent. A set `gone` records the deleted nodes. At each node, cut the children that are in `gone`, then check whether the node has become a leaf holding `target`. O(n) time, O(n) memory. The problem caps the tree at 3,000 nodes, so recursion still passes, but this approach does not depend on the [[en/concepts/recursion-depth-limit|recursion limit]].

| Approach | Time | Extra memory | Note |
|---|---|---|---|
| Peel layer by layer | O(n · k), k passes | O(h) | A chain of equal values: O(n²) |
| Recursive post-order | O(n) | O(h) | The neatest solution |
| Post-order with an explicit stack | O(n) | O(n) | Independent of depth |

## Runnable example

[TypeScript](../code/neetcode-delete-leaves-with-a-given-value/solution.ts) · [Python](../code/neetcode-delete-leaves-with-a-given-value/solution.py) · [Go](../code/neetcode-delete-leaves-with-a-given-value/solution.go) · [Java](../code/neetcode-delete-leaves-with-a-given-value/solution.java) · [JavaScript](../code/neetcode-delete-leaves-with-a-given-value/solution.js) · [PHP](../code/neetcode-delete-leaves-with-a-given-value/solution.php) · [Rust](../code/neetcode-delete-leaves-with-a-given-value/solution.rs)

Each file runs 8 cases. Five fixed cases check all three approaches: the example above, deleting one branch while keeping the other, a three-level deletion chain, deleting the whole tree, and a root that holds `target` but is not a leaf. The sixth case checks that a kept node is still the very same object. The seventh cross-checks the three approaches on 300 random trees with values 1 to 3, so deletion chains happen often. The last case clears a 3,000-node chain, the problem's limit.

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
8/8 cases passed
removeByPasses: 4498500 visits, 99.3 ms
removeLeafNodes: 6001 visits, 0.8 ms
```

*(Output labels translated; the files themselves print Vietnamese.)*

Python, Go, Java, PHP and Rust print only the first line. The two measurement lines come only from the TypeScript and JavaScript versions, run on a 3,000-node chain that all holds `target`. The output above is from TypeScript.

## Misconceptions and common traps

- **One pass of leaf deletion is enough.** One pass only sees the original leaves. The case `[1, 2, null, 2, null, 2]` with `target = 2` needs three passes before only `[1]` is left.
- **Checking "is a leaf" before recursing.** Asking whether `node` is a leaf before fixing its children gives exactly one pass of approach 1. The question has to come **after** both child calls.
- **Forgetting to reassign the child.** Calling `f(node.left)` without storing the result in `node.left` leaves the deleted node hanging on the tree. The parent is the only place that can cut the link to a child.
- **Forgetting that the root can be deleted.** When the whole tree goes, the function must return empty. Returning the old `root` leaves a deleted node behind.
- **Python and recursion depth.** A 3,000-node chain exceeds the default limit of 1,000 levels, so the Python file raises the limit to 10,000.
- **A clashing function name in PHP.** `serialize` is a PHP built-in, so the PHP version names its tree reader `levelOrder`.
- **Rust and ownership.** The recursive version uses `take()` to move a child out of the node, fixes it, then assigns it back. The layer-by-layer version holds `borrow_mut()` on the parent while only reading the child, because the child is a different `RefCell`.

## Self-check questions

> [!question]- Why does post-order handle the deletion chain in one pass?
> By the time a node's turn comes, both subtrees are already cleaned. If they were deleted entirely, the node is already a leaf when asked, so it is deleted at once and tells its parent by returning empty.

> [!question]- What if the root holds `target` but still has a child that is not deleted?
> The root stays. Only leaves are deleted, and the root still has a child. The case `[1, 2, 3]` with `target = 1` checks exactly this.

> [!question]- How many passes does approach 1 need on an arbitrary tree?
> The length of the longest deletion chain, plus one final pass that finds nothing to remove, unless the root itself is deleted. On a chain of k nodes all holding `target`, each pass removes exactly the bottom node.

## References

- [Delete Leaves With a Given Value (LeetCode 1325)](https://leetcode.com/problems/delete-leaves-with-a-given-value/)
- [`find(1)`, the `-depth` option](https://man7.org/linux/man-pages/man1/find.1.html)
