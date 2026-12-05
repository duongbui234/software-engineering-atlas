---
title: "Binary Tree Inorder Traversal"
description: "List the nodes in left, node, right order in three ways: recursion, an explicit stack, and Morris with no auxiliary memory."
date: 2026-12-05
tags: [algorithms, neetcode, tree, recursion]
type: problem
level: beginner
draft: false
lc: 94
lang: en
sources:
  - https://leetcode.com/problems/binary-tree-inorder-traversal/
---

> [!tldr] Quick read
> - [[en/concepts/in-order-traversal|In-order]] records a node **after** its whole left subtree and **before** its right subtree.
> - Recursion takes three lines, but every level of the tree is a frame on the call stack. A skewed chain of 10⁶ nodes makes Node throw `RangeError`.
> - The explicit [[en/concepts/stack|stack]] version does exactly the call stack's job: go left as far as possible, pop the top node and record it, then move right. O(h) memory.
> - [[en/concepts/morris-traversal|Morris]] drops even the stack: it temporarily links the last node of the left subtree back to the current node, walks through, then removes the link. O(1) auxiliary memory, and the tree ends up as it was.

> [!info] Context
> LeetCode problem 94 belongs to [[en/posts/2026-11-25-neetcode-tree-recursion|station LINK-03: Tree Recursion]] on **The NeetCode Line: Linked Structures**. That station uses recursion to ask both subtrees and combine the results. This problem asks something more basic: visit the nodes in one exact order, and how to drop recursion when the tree is too deep. You need no prior knowledge of trees; every term is in the quick glossary.

> [!abstract]- Quick glossary for this post (click to open)
> - **Binary tree, root, leaf, subtree**: see [[en/concepts/binary-tree|Binary Tree]] and [[en/posts/2026-11-25-neetcode-tree-recursion|station 3]].
> - **Height h**: the number of nodes on the longest path from the root down to a leaf. A balanced tree has h ≈ log₂ n, a skewed chain has h = n.
> - **Call stack**: the pile of function calls still waiting. Every level of recursion adds a frame.
> - **Stack**: last in, first out. See [[en/concepts/stack|Stack]].
> - **Predecessor** of a node: the node just before it in in-order. If the node has a left subtree, it is the **rightmost** node of that left subtree.
> - **Thread**: an empty `right` pointer temporarily pointed back up at an ancestor, so the walk can return there later.

## Picture it first: exploring a cave with forking tunnels

Each cave has at most two tunnels, left and right. The explorer must write every cave's name in a logbook, by this rule: explore the whole left tunnel first, come back and write this cave's name, then go into the right tunnel.

| Everyday life | Concept |
|---|---|
| Cave, left tunnel, right tunnel | node, `left`, `right` |
| Write the cave's name on returning from the left tunnel | visiting a node in in-order |
| A guide remembers the caves still half explored | the call stack of recursion |
| Carry your own pile of "half explored" cards | explicit stack |
| Tie a rope from the last cave of the left tunnel back to the current cave | Morris thread |
| Untie the rope when you come back along it | removing the thread, restoring the tree |

The example tree `[5, 3, 8, null, 4, 7]`, each node with the turn on which it is recorded:

```mermaid
flowchart TB
  A["5<br/>turn 3"]
  B["3<br/>turn 1"]
  C["8<br/>turn 5"]
  D["4<br/>turn 2"]
  E["7<br/>turn 4"]
  A -- left --> B
  A -- right --> C
  B -- right --> D
  C -- left --> E
```

The result is `[3, 4, 5, 7, 8]`. This tree is a search tree, so in-order gives an increasing sequence. On an arbitrary tree this order means nothing special.

## The problem: record the nodes in left, node, right order

Given the root of a binary tree with 0 to 100 nodes, each value in [−100, 100], return the list of values in in-order. An empty tree gives an empty list. The original problem suggests writing a non-recursive version. [See the problem on LeetCode](https://leetcode.com/problems/binary-tree-inorder-traversal/).

With 100 nodes, any approach is fast. The real question is: when the tree is millions of levels deep, which version still runs, and how much memory does it use.

## How it works

### Recursion: O(n) time, O(h) call stack

`walk(node)` calls `walk(node.left)`, records `node.val`, then calls `walk(node.right)`. Every node is called exactly once, plus once for each empty spot, so time is O(n). At its deepest, the call stack holds h frames at once.

### Explicit stack: O(n) time, O(h) memory

The call stack of the recursion remembers the nodes that are "gone left, not yet recorded". The loop version keeps exactly those nodes in an array:

| Step | What happens |
|---|---|
| go left | push `cur` onto the stack, `cur = cur.left`, repeat until `cur` is empty |
| record | pop the top node and record its value |
| go right | `cur = node.right`, back to the go-left step |

The outer loop stops when both `cur` and the stack are empty. Every node is pushed and popped exactly once. The stack never holds two nodes on two different branches of the same ancestor, so its maximum size is h. That memory lives on the heap, so a chain of 10⁶ nodes still runs.

### Morris: O(n) time, O(1) auxiliary memory

The stack exists to return to the parent after the left subtree is done. The last node recorded in the left subtree is the **predecessor** of the current node: the rightmost node of the left subtree, and its `right` pointer is always empty. Morris (1979) borrows that very pointer as the way back:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  S["cur has a left child?"]
  N["no: record cur<br/>go right"]
  P["yes: find pred<br/>rightmost on the left"]
  Q["pred.right empty?"]
  T["empty: link to cur<br/>go left"]
  U["points to cur: unlink<br/>record cur, go right"]
  S --> N
  S --> P --> Q
  Q --> T
  Q --> U
```

On the first visit to a node with a left child, Morris lays the thread and goes left. When the left subtree is finished, the step `cur = cur.right` at `pred` follows the thread back to that node. On that second visit, the search for `pred` meets the thread again, learns that the left subtree is done, so it removes the thread, records the node and moves right.

On the example tree: at 5, `pred` is 4, link `4.right = 5` and go down to 3. Node 3 has no left child, so it is recorded; move to 4, record 4. `4.right` is now the thread, so `cur` returns to 5. This time the search for `pred` meets the thread, removes it, records 5, moves to 8. At 8, `pred` is 7: link, go down to 7, record 7, follow the link back to 8, unlink, record 8.

Finding `pred` walks the right edges of the left subtree again. Each such edge is walked only a fixed number of times: when laying the thread, when removing it, and once in the real walk. The total is still O(n). The price is that the tree **is modified while the walk runs**. Another thread reading the tree at the same time sees a cycle; exiting midway (through `return` or an exception) leaves threads in the tree.

### Measuring on a large tree

The file [bench.ts](../code/neetcode-binary-tree-inorder-traversal/bench.ts) builds two trees of 10⁶ nodes: a random tree with a fixed seed (height 47) and a left-skewed chain (height 10⁶). Each approach runs once to warm up, then the median of 5 runs is taken (the program prints in Vietnamese: "ngẫu nhiên" is random, "chuỗi lệch" is skewed chain, "cao" is height, "đệ quy" is recursion, "ngăn xếp" is stack, "trung vị 5 lần" is median of 5 runs):

```text
ngẫu nhiên: 10⁶ nút, cao 47
  đệ quy: 102.5 ms (trung vị 5 lần)
  ngăn xếp: 92.6 ms (trung vị 5 lần)
  Morris: 89.5 ms (trung vị 5 lần)
chuỗi lệch: 10⁶ nút, cao 1000000
  đệ quy: RangeError
  ngăn xếp: 34.5 ms (trung vị 5 lần)
  Morris: 25.1 ms (trung vị 5 lần)
```

On the shallow tree, the three approaches are nearly even. On the skewed chain, recursion exceeds Node's call stack limit, while both loop versions finish. Morris is not much faster; its strength is memory, not speed. These numbers come from one machine and one run, so read them only as a comparison.

| Approach | Time | Auxiliary memory | Modifies the tree? |
|---|---|---|---|
| Recursion | O(n) | O(h) call stack | no |
| Explicit stack | O(n) | O(h) on the heap | no |
| Morris | O(n) | O(1) | temporarily, all removed at the end |

## Runnable example

[TypeScript](../code/neetcode-binary-tree-inorder-traversal/solution.ts) · [Python](../code/neetcode-binary-tree-inorder-traversal/solution.py) · [Go](../code/neetcode-binary-tree-inorder-traversal/solution.go) · [Java](../code/neetcode-binary-tree-inorder-traversal/solution.java) · [JavaScript](../code/neetcode-binary-tree-inorder-traversal/solution.js) · [PHP](../code/neetcode-binary-tree-inorder-traversal/solution.php) · [Rust](../code/neetcode-binary-tree-inorder-traversal/solution.rs)

Each file runs all three approaches on seven cases: the example tree, an empty tree, one node, a three-node tree, a tree with negative and duplicate values, and a left chain and a right chain of 100 nodes. A case passes only when all three approaches give the expected sequence **and** the tree's shape (empty spots included) after the run is identical to its shape before, meaning Morris removed every thread. The code comments are in Vietnamese: "Cách 1/2/3" is approach 1/2/3, "đệ quy" is recursion, "ngăn xếp tự quản lý" is explicit stack, "bắc cầu" and "gỡ cầu" are laying and removing the thread.

```ts
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function inorderRecursive(root: TreeNode | null): number[] {
  const out: number[] = []
  const walk = (node: TreeNode | null): void => {
    if (!node) return
    walk(node.left)
    out.push(node.val)
    walk(node.right)
  }
  walk(root)
  return out
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
function inorderStack(root: TreeNode | null): number[] {
  const out: number[] = []
  const stack: TreeNode[] = []
  let cur = root
  while (cur || stack.length > 0) {
    while (cur) {
      stack.push(cur)
      cur = cur.left
    }
    const node = stack.pop()!
    out.push(node.val)
    cur = node.right
  }
  return out
}

// Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
function inorderMorris(root: TreeNode | null): number[] {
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
      pred.right = cur // lần đầu tới: bắc cầu về rồi đi trái
      cur = cur.left
    } else {
      pred.right = null // lần hai: gỡ cầu, thăm nút, sang phải
      out.push(cur.val)
      cur = cur.right
    }
  }
  return out
}
```

```python
# Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
def inorder_recursive(root):
    out = []

    def walk(node):
        if node is None:
            return
        walk(node.left)
        out.append(node.val)
        walk(node.right)

    walk(root)
    return out


# Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
def inorder_stack(root):
    out, stack, cur = [], [], root
    while cur is not None or stack:
        while cur is not None:
            stack.append(cur)
            cur = cur.left
        node = stack.pop()
        out.append(node.val)
        cur = node.right
    return out


# Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
def inorder_morris(root):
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
            pred.right = cur  # lần đầu tới: bắc cầu về rồi đi trái
            cur = cur.left
        else:
            pred.right = None  # lần hai: gỡ cầu, thăm nút, sang phải
            out.append(cur.val)
            cur = cur.right
    return out
```

```go
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
func inorderRecursive(root *TreeNode) []int {
	out := []int{}
	var walk func(*TreeNode)
	walk = func(node *TreeNode) {
		if node == nil {
			return
		}
		walk(node.Left)
		out = append(out, node.Val)
		walk(node.Right)
	}
	walk(root)
	return out
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
func inorderStack(root *TreeNode) []int {
	out := []int{}
	stack := []*TreeNode{}
	cur := root
	for cur != nil || len(stack) > 0 {
		for cur != nil {
			stack = append(stack, cur)
			cur = cur.Left
		}
		node := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		out = append(out, node.Val)
		cur = node.Right
	}
	return out
}

// Cách 3: Morris. Mượn con trỏ Right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
func inorderMorris(root *TreeNode) []int {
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
			pred.Right = cur // lần đầu tới: bắc cầu về rồi đi trái
			cur = cur.Left
		} else {
			pred.Right = nil // lần hai: gỡ cầu, thăm nút, sang phải
			out = append(out, cur.Val)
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
static List<Integer> inorderRecursive(TreeNode root) {
    var out = new ArrayList<Integer>();
    walk(root, out);
    return out;
}

static void walk(TreeNode node, List<Integer> out) {
    if (node == null) return;
    walk(node.left, out);
    out.add(node.val);
    walk(node.right, out);
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
static List<Integer> inorderStack(TreeNode root) {
    var out = new ArrayList<Integer>();
    var stack = new ArrayDeque<TreeNode>();
    var cur = root;
    while (cur != null || !stack.isEmpty()) {
        while (cur != null) {
            stack.push(cur);
            cur = cur.left;
        }
        var node = stack.pop();
        out.add(node.val);
        cur = node.right;
    }
    return out;
}

// Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
static List<Integer> inorderMorris(TreeNode root) {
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
            pred.right = cur; // lần đầu tới: bắc cầu về rồi đi trái
            cur = cur.left;
        } else {
            pred.right = null; // lần hai: gỡ cầu, thăm nút, sang phải
            out.add(cur.val);
            cur = cur.right;
        }
    }
    return out;
}
```

```javascript
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function inorderRecursive(root) {
  const out = []
  const walk = (node) => {
    if (!node) return
    walk(node.left)
    out.push(node.val)
    walk(node.right)
  }
  walk(root)
  return out
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
function inorderStack(root) {
  const out = []
  const stack = []
  let cur = root
  while (cur || stack.length > 0) {
    while (cur) {
      stack.push(cur)
      cur = cur.left
    }
    const node = stack.pop()
    out.push(node.val)
    cur = node.right
  }
  return out
}

// Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
function inorderMorris(root) {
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
      pred.right = cur // lần đầu tới: bắc cầu về rồi đi trái
      cur = cur.left
    } else {
      pred.right = null // lần hai: gỡ cầu, thăm nút, sang phải
      out.push(cur.val)
      cur = cur.right
    }
  }
  return out
}
```

```php
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function inorderRecursive(?TreeNode $root): array {
    $out = [];
    $walk = function (?TreeNode $node) use (&$walk, &$out): void {
        if ($node === null) return;
        $walk($node->left);
        $out[] = $node->val;
        $walk($node->right);
    };
    $walk($root);
    return $out;
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
function inorderStack(?TreeNode $root): array {
    $out = [];
    $stack = [];
    $cur = $root;
    while ($cur !== null || $stack) {
        while ($cur !== null) {
            $stack[] = $cur;
            $cur = $cur->left;
        }
        $node = array_pop($stack);
        $out[] = $node->val;
        $cur = $node->right;
    }
    return $out;
}

// Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
function inorderMorris(?TreeNode $root): array {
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
            $pred->right = $cur; // lần đầu tới: bắc cầu về rồi đi trái
            $cur = $cur->left;
        } else {
            $pred->right = null; // lần hai: gỡ cầu, thăm nút, sang phải
            $out[] = $cur->val;
            $cur = $cur->right;
        }
    }
    return $out;
}
```

```rust
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
fn inorder_recursive(root: Tree) -> Vec<i32> {
    fn walk(node: &Tree, out: &mut Vec<i32>) {
        let Some(rc) = node else { return };
        let n = rc.borrow();
        walk(&n.left, out);
        out.push(n.val);
        walk(&n.right, out);
    }
    let mut out = Vec::new();
    walk(&root, &mut out);
    out
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
fn inorder_stack(root: Tree) -> Vec<i32> {
    let (mut out, mut stack) = (Vec::new(), Vec::new());
    let mut cur = root;
    while cur.is_some() || !stack.is_empty() {
        while let Some(node) = cur {
            cur = node.borrow().left.clone();
            stack.push(node);
        }
        let node = stack.pop().unwrap();
        out.push(node.borrow().val);
        cur = node.borrow().right.clone();
    }
    out
}

// Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
fn inorder_morris(root: Tree) -> Vec<i32> {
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
                    // lần đầu tới: bắc cầu về rồi đi trái
                    pred.borrow_mut().right = Some(Rc::clone(&node));
                    cur = node.borrow().left.clone();
                } else {
                    pred.borrow_mut().right = None;
                    out.push(node.borrow().val); // lần hai: gỡ cầu, thăm nút, sang phải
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

- **"In-order always gives an increasing sequence."** Only on a search tree. The case `[0, -100, 100, -100, null, null, 0]` gives `[-100, -100, 0, 100, 0]`.
- **Recording a node when it is pushed.** That is pre-order. In-order records a node when it is **popped**.
- **An outer loop condition missing one half.** `while (stack.length > 0)` stops right at the start because the stack is still empty, and stops early just after popping the root while the right subtree has not been walked. It must be `cur || stack.length > 0`.
- **Morris forgets to unlink, or exits midway.** A tree that still has threads loops forever on the next walk. Morris must run to the end before returning the result.
- **Morris searches for `pred` without the condition `pred.right !== cur`.** The search follows the thread it just laid and goes round in a loop forever.
- **Traps specific to each language:**
  - Python: the default recursion limit is 1,000, so the recursive version fails on a chain of about 1,000 nodes (see [[en/concepts/recursion-depth-limit|Recursion Depth Limit]]). The loop version does not.
  - Java: `ArrayDeque` works as a stack through `push`/`pop`, but it does not accept `null`. Push `cur` only when it is not `null`.
  - Go: a recursive nested function must be declared as `var walk func(*TreeNode)` before it is assigned, because `walk := func…` cannot call itself.
  - PHP: a recursive closure needs `use (&$walk, &$out)`; without the `&`, `$walk` inside is `null` and `$out` is a copy.
  - Rust: with `Rc<RefCell<TreeNode>>`, a Morris thread is a temporary `Rc` cycle. Removing every thread means no memory leaks. Take `borrow()` within one statement and drop it right away, so the next `borrow_mut()` does not panic.

## Self-check questions

> [!question]- Why does the loop version's stack never hold more than h nodes?
> Every node on the stack lies on one path from the root downward: they are the nodes that went left but are not yet recorded. Such a path has at most h nodes.

> [!question]- In Morris, how do you know whether this is the first or the second visit to a node?
> Find `pred`. If `pred.right` is empty, this is the first visit: lay the thread and go left. If `pred.right` points back at this very node, the left subtree is done: remove the thread, record the node, move right.

> [!question]- When should you avoid Morris even though it saves memory?
> When another thread reads the tree concurrently, when the tree is read-only (immutable, or in read-only memory), or when you need to stop midway. The O(h) stack is safer there.

## References

- [Binary Tree Inorder Traversal (LeetCode 94)](https://leetcode.com/problems/binary-tree-inorder-traversal/)
- Joseph M. Morris, "Traversing binary trees simply and cheaply", *Information Processing Letters* 9(5), 1979: in-order traversal without a stack
- [[en/problems/validate-binary-search-tree|Validate Binary Search Tree]]: uses Morris to check a search tree, and the trap of exiting midway
