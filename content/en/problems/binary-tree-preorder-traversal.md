---
title: "Binary Tree Preorder Traversal"
description: "List the nodes in node, left, right order with recursion, a stack that pushes the right child first, and Morris that records a node on its first visit."
date: 2026-12-05
tags: [algorithms, neetcode, tree, recursion]
type: problem
level: beginner
draft: false
lc: 144
lang: en
sources:
  - https://leetcode.com/problems/binary-tree-preorder-traversal/
---

> [!tldr] Quick read
> - [[en/concepts/pre-order-traversal|Pre-order]] records a node **before** both of its subtrees: node, left, right.
> - The [[en/concepts/stack|stack]] version is the simplest of the three orders: record a node as soon as it is popped, then push the **right child first, the left one second** so the left child comes out first.
> - [[en/concepts/morris-traversal|Morris]] uses exactly the same frame as [[en/problems/binary-tree-inorder-traversal|in-order]], only moving the record to the moment the thread is **laid** instead of removed.
> - All three approaches take O(n) time. Auxiliary memory: O(h) for recursion and the stack, O(1) for Morris.

> [!info] Context
> LeetCode problem 144 belongs to [[en/posts/2026-11-25-neetcode-tree-recursion|station LINK-03: Tree Recursion]] on **The NeetCode Line: Linked Structures**. Its two siblings are [[en/problems/binary-tree-inorder-traversal|Binary Tree Inorder Traversal]] and [[en/problems/binary-tree-postorder-traversal|Binary Tree Postorder Traversal]]; reading the in-order problem first makes the Morris part easier to follow. You need no prior knowledge of trees.

> [!abstract]- Quick glossary for this post (click to open)
> - **Binary tree, root, leaf, subtree**: see [[en/concepts/binary-tree|Binary Tree]].
> - **Height h**: the number of nodes on the longest path from the root down to a leaf.
> - **Stack**: last in, first out. See [[en/concepts/stack|Stack]].
> - **Predecessor, thread**: see the glossary of the [[en/problems/binary-tree-inorder-traversal|in-order problem]].

## Picture it first: exploring a cave, writing its name on the way in

The same cave exploration as in the [[en/problems/binary-tree-inorder-traversal|in-order problem]], with one rule changed: write a cave's name as soon as you step into it, then go down the left tunnel, and only after that the right tunnel.

| Everyday life | Concept |
|---|---|
| Write the name as soon as you step into the cave | visiting a node in pre-order |
| Leave a "come back for the right tunnel" card before going down the left one | push the right child onto the stack before the left child |
| Tie a rope back to the current cave, writing its name while tying | Morris records the node when laying the thread |

The example tree `[5, 3, 8, null, 4, 7]`, each node with the turn on which it is recorded:

```mermaid
flowchart TB
  A["5<br/>turn 1"]
  B["3<br/>turn 2"]
  C["8<br/>turn 4"]
  D["4<br/>turn 3"]
  E["7<br/>turn 5"]
  A -- left --> B
  A -- right --> C
  B -- right --> D
  C -- left --> E
```

The result is `[5, 3, 4, 8, 7]`. The root always comes first, and every node of the left subtree comes before every node of the right subtree.

## The problem: record the nodes in node, left, right order

Given the root of a binary tree with 0 to 100 nodes, values in [−100, 100], return the list of values in pre-order; an empty tree gives an empty list. The original problem suggests doing it without recursion. [See the problem on LeetCode](https://leetcode.com/problems/binary-tree-preorder-traversal/).

Pre-order is the natural order when a parent must **hand** something down to its children (depth, a range of values, a path), and it is the order used to [[en/concepts/tree-serialization|serialize a tree]] at station 6.

## How it works

### Recursion: O(n) time, O(h) call stack

Record `node.val`, call `walk(node.left)`, call `walk(node.right)`. Same as in-order, with the record line moved to the top.

### Stack: push right first, left second

Because a node is recorded as soon as it is reached, the stack only needs to remember **the subtrees still to walk**:

```mermaid
flowchart TB
  S["stack = [root]"]
  P["pop the top node<br/>record its value"]
  R["has a right child: push it"]
  L["has a left child: push it<br/>(it sits above the right one)"]
  E["repeat from the pop step<br/>until the stack is empty"]
  S --> P --> R --> L --> E
```

A stack comes out in the reverse order of going in, so pushing right first makes left come out first. The whole left subtree is walked while the right child waits underneath. Every node is pushed and popped exactly once: O(n). The stack holds the waiting right children along the path down, plus one left child, so at most about h + 1 nodes.

On the example tree: pop 5, push 8 then 3. Pop 3, push 4. Pop 4. Pop 8, push 7. Pop 7. Recorded sequence: 5, 3, 4, 8, 7.

### Morris: O(1) auxiliary memory

The frame is exactly that of [[en/problems/binary-tree-inorder-traversal|in-order]]: a node with no left child is recorded and we move right; a node with a left child looks for `pred` (the rightmost node of the left subtree). Exactly one thing differs:

| When | In-order | Pre-order |
|---|---|---|
| `pred.right` is empty: lay the thread, go left | not recorded yet | **record the node** |
| `pred.right` points back at the node: unlink, go right | **record the node** | only unlink |

The first visit to a node is just before entering its left subtree, exactly when pre-order needs to record it. After the loop, every thread has been removed and the tree is as before.

| Approach | Time | Auxiliary memory | Modifies the tree? |
|---|---|---|---|
| Recursion | O(n) | O(h) call stack | no |
| Stack | O(n) | O(h) on the heap | no |
| Morris | O(n) | O(1) | temporarily, all removed at the end |

On a skewed chain of 10⁶ nodes, the recursive version in Node throws `RangeError`, while both loop versions finish; the concrete in-order numbers are on [[en/problems/binary-tree-inorder-traversal|problem 94]], and the three orders run the same frame, so the comparison is the same.

## Runnable example

[TypeScript](../code/neetcode-binary-tree-preorder-traversal/solution.ts) · [Python](../code/neetcode-binary-tree-preorder-traversal/solution.py) · [Go](../code/neetcode-binary-tree-preorder-traversal/solution.go) · [Java](../code/neetcode-binary-tree-preorder-traversal/solution.java) · [JavaScript](../code/neetcode-binary-tree-preorder-traversal/solution.js) · [PHP](../code/neetcode-binary-tree-preorder-traversal/solution.php) · [Rust](../code/neetcode-binary-tree-preorder-traversal/solution.rs)

Each file runs all three approaches on seven cases: the example tree, an empty tree, one node, a three-node tree, a tree with negative and duplicate values, and a left chain and a right chain of 100 nodes. A case passes only when all three approaches give the right sequence and the tree's shape after the run is identical to its shape before. The code comments are in Vietnamese: "Cách 1/2/3" is approach 1/2/3, "lần đầu tới" is the first visit, "gỡ cầu" is removing the thread.

```ts
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function preorderRecursive(root: TreeNode | null): number[] {
  const out: number[] = []
  const walk = (node: TreeNode | null): void => {
    if (!node) return
    out.push(node.val)
    walk(node.left)
    walk(node.right)
  }
  walk(root)
  return out
}

// Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
function preorderStack(root: TreeNode | null): number[] {
  const out: number[] = []
  const stack = root ? [root] : []
  while (stack.length > 0) {
    const node = stack.pop()!
    out.push(node.val)
    if (node.right) stack.push(node.right)
    if (node.left) stack.push(node.left)
  }
  return out
}

// Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
function preorderMorris(root: TreeNode | null): number[] {
  const out: number[] = []
  let cur = root
  while (cur) {
    if (!cur.left) {
      out.push(cur.val)
      cur = cur.right
      continue
    }
    let pred = cur.left
    while (pred.right && pred.right !== cur) pred = pred.right
    if (!pred.right) {
      out.push(cur.val) // lần đầu tới: thăm, bắc cầu về rồi đi trái
      pred.right = cur
      cur = cur.left
    } else {
      pred.right = null // lần hai: chỉ gỡ cầu và sang phải
      cur = cur.right
    }
  }
  return out
}
```

```python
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
```

```go
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
func preorderRecursive(root *TreeNode) []int {
	out := []int{}
	var walk func(*TreeNode)
	walk = func(node *TreeNode) {
		if node == nil {
			return
		}
		out = append(out, node.Val)
		walk(node.Left)
		walk(node.Right)
	}
	walk(root)
	return out
}

// Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
func preorderStack(root *TreeNode) []int {
	out := []int{}
	if root == nil {
		return out
	}
	stack := []*TreeNode{root}
	for len(stack) > 0 {
		node := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		out = append(out, node.Val)
		if node.Right != nil {
			stack = append(stack, node.Right)
		}
		if node.Left != nil {
			stack = append(stack, node.Left)
		}
	}
	return out
}

// Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
func preorderMorris(root *TreeNode) []int {
	out := []int{}
	cur := root
	for cur != nil {
		if cur.Left == nil {
			out = append(out, cur.Val)
			cur = cur.Right
			continue
		}
		pred := cur.Left
		for pred.Right != nil && pred.Right != cur {
			pred = pred.Right
		}
		if pred.Right == nil {
			out = append(out, cur.Val) // lần đầu tới: thăm, bắc cầu về rồi đi trái
			pred.Right = cur
			cur = cur.Left
		} else {
			pred.Right = nil // lần hai: chỉ gỡ cầu và sang phải
			cur = cur.Right
		}
	}
	return out
}

// none đánh dấu chỗ trống trong mảng theo tầng (nằm ngoài [-100, 100]).
const none = 1 << 30
```

```java
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
static List<Integer> preorderRecursive(TreeNode root) {
    var out = new ArrayList<Integer>();
    walk(root, out);
    return out;
}

static void walk(TreeNode node, List<Integer> out) {
    if (node == null) return;
    out.add(node.val);
    walk(node.left, out);
    walk(node.right, out);
}

// Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
static List<Integer> preorderStack(TreeNode root) {
    var out = new ArrayList<Integer>();
    var stack = new ArrayDeque<TreeNode>(); // ArrayDeque không nhận null
    if (root != null) stack.push(root);
    while (!stack.isEmpty()) {
        var node = stack.pop();
        out.add(node.val);
        if (node.right != null) stack.push(node.right);
        if (node.left != null) stack.push(node.left);
    }
    return out;
}

// Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
static List<Integer> preorderMorris(TreeNode root) {
    var out = new ArrayList<Integer>();
    var cur = root;
    while (cur != null) {
        if (cur.left == null) {
            out.add(cur.val);
            cur = cur.right;
            continue;
        }
        var pred = cur.left;
        while (pred.right != null && pred.right != cur) pred = pred.right;
        if (pred.right == null) {
            out.add(cur.val); // lần đầu tới: thăm, bắc cầu về rồi đi trái
            pred.right = cur;
            cur = cur.left;
        } else {
            pred.right = null; // lần hai: chỉ gỡ cầu và sang phải
            cur = cur.right;
        }
    }
    return out;
}
```

```javascript
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function preorderRecursive(root) {
  const out = []
  const walk = (node) => {
    if (!node) return
    out.push(node.val)
    walk(node.left)
    walk(node.right)
  }
  walk(root)
  return out
}

// Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
function preorderStack(root) {
  const out = []
  const stack = root ? [root] : []
  while (stack.length > 0) {
    const node = stack.pop()
    out.push(node.val)
    if (node.right) stack.push(node.right)
    if (node.left) stack.push(node.left)
  }
  return out
}

// Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
function preorderMorris(root) {
  const out = []
  let cur = root
  while (cur) {
    if (!cur.left) {
      out.push(cur.val)
      cur = cur.right
      continue
    }
    let pred = cur.left
    while (pred.right && pred.right !== cur) pred = pred.right
    if (!pred.right) {
      out.push(cur.val) // lần đầu tới: thăm, bắc cầu về rồi đi trái
      pred.right = cur
      cur = cur.left
    } else {
      pred.right = null // lần hai: chỉ gỡ cầu và sang phải
      cur = cur.right
    }
  }
  return out
}
```

```php
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function preorderRecursive(?TreeNode $root): array {
    $out = [];
    $walk = function (?TreeNode $node) use (&$walk, &$out): void {
        if ($node === null) return;
        $out[] = $node->val;
        $walk($node->left);
        $walk($node->right);
    };
    $walk($root);
    return $out;
}

// Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
function preorderStack(?TreeNode $root): array {
    $out = [];
    $stack = $root === null ? [] : [$root];
    while ($stack) {
        $node = array_pop($stack);
        $out[] = $node->val;
        if ($node->right !== null) $stack[] = $node->right;
        if ($node->left !== null) $stack[] = $node->left;
    }
    return $out;
}

// Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
function preorderMorris(?TreeNode $root): array {
    $out = [];
    $cur = $root;
    while ($cur !== null) {
        if ($cur->left === null) {
            $out[] = $cur->val;
            $cur = $cur->right;
            continue;
        }
        $pred = $cur->left;
        while ($pred->right !== null && $pred->right !== $cur) $pred = $pred->right;
        if ($pred->right === null) {
            $out[] = $cur->val; // lần đầu tới: thăm, bắc cầu về rồi đi trái
            $pred->right = $cur;
            $cur = $cur->left;
        } else {
            $pred->right = null; // lần hai: chỉ gỡ cầu và sang phải
            $cur = $cur->right;
        }
    }
    return $out;
}
```

```rust
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
fn preorder_recursive(root: Tree) -> Vec<i32> {
    fn walk(node: &Tree, out: &mut Vec<i32>) {
        let Some(rc) = node else { return };
        let n = rc.borrow();
        out.push(n.val);
        walk(&n.left, out);
        walk(&n.right, out);
    }
    let mut out = Vec::new();
    walk(&root, &mut out);
    out
}

// Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
fn preorder_stack(root: Tree) -> Vec<i32> {
    let mut out = Vec::new();
    let mut stack: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();
    while let Some(node) = stack.pop() {
        let n = node.borrow();
        out.push(n.val);
        stack.extend(n.right.clone());
        stack.extend(n.left.clone());
    }
    out
}

// Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
fn preorder_morris(root: Tree) -> Vec<i32> {
    let mut out = Vec::new();
    let mut cur = root;
    while let Some(node) = cur {
        let left = node.borrow().left.clone();
        match left {
            None => {
                out.push(node.borrow().val);
                cur = node.borrow().right.clone();
            }
            Some(start) => {
                let mut pred = start;
                loop {
                    let next = pred.borrow().right.clone();
                    match next {
                        Some(n) if !Rc::ptr_eq(&n, &node) => pred = n,
                        _ => break,
                    }
                }
                if pred.borrow().right.is_none() {
                    out.push(node.borrow().val); // lần đầu tới: thăm, bắc cầu về rồi đi trái
                    pred.borrow_mut().right = Some(Rc::clone(&node));
                    cur = node.borrow().left.clone();
                } else {
                    pred.borrow_mut().right = None; // lần hai: chỉ gỡ cầu và sang phải
                    cur = node.borrow().right.clone();
                }
            }
        }
    }
    out
}
```

```text
7/7 ca đúng
```

All seven languages print `7/7 ca đúng` (7/7 cases correct).

## Misconceptions and common traps

- **Pushing left before right.** That gives node, right, left: the wrong order with every element present. The case `[2, 1, 3]` catches it (`[2, 3, 1]` instead of `[2, 1, 3]`).
- **Pushing `null` onto the stack.** Some languages tolerate it if you check on popping, but Java's `ArrayDeque.push(null)` throws `NullPointerException`. Check before pushing.
- **Forgetting the empty tree.** Starting from `[root]` when `root` is empty reads `null.val` on the first pop.
- **Morris records on both visits.** Every node with a left child then appears twice. Pre-order records only when laying the thread (or when there is no left child).
- **Traps specific to each language:**
  - Python: `stack.pop()` takes the last element in O(1). Writing `stack.pop(0)` by mistake takes the first element: the list becomes a queue, the result becomes a level-order traversal (right to left, since the right child is pushed first), and every pop costs O(n).
  - Go: take the last element, then cut `stack = stack[:len(stack)-1]`; forgetting the cut loops forever.
  - Rust: `stack.extend(n.right.clone())` works because `Option` is an iterator of 0 or 1 elements, so no `if let` is needed.
  - PHP: `array_pop` on an empty array returns `null` rather than raising an error; the `while ($stack)` loop stops at the right time because an empty array is falsy.

## Self-check questions

> [!question]- Why does the pre-order stack version not need a `cur` variable like the in-order one?
> Pre-order records a node as soon as it is popped, so there is no "gone left, not yet recorded" state to remember. The stack only needs to hold the subtrees not yet walked.

> [!question]- If you push left first and right second, what sequence do you get? What is it good for?
> Node, right, left. Reversing that sequence gives left, right, node: exactly post-order. Problem [[en/problems/binary-tree-postorder-traversal|145]] uses this idea for its Morris version.

> [!question]- Where does Morris pre-order differ from Morris in-order?
> Only in where it records: when laying the thread instead of when removing it. The path through the tree is identical.

## References

- [Binary Tree Preorder Traversal (LeetCode 144)](https://leetcode.com/problems/binary-tree-preorder-traversal/)
- Joseph M. Morris, "Traversing binary trees simply and cheaply", *Information Processing Letters* 9(5), 1979
