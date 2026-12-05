---
title: "Binary Tree Postorder Traversal"
description: "List the nodes in left, right, node order with recursion, one stack plus the last recorded node, and mirrored Morris followed by a reversal."
date: 2026-12-05
tags: [algorithms, neetcode, tree, recursion]
type: problem
level: beginner
draft: false
lc: 145
lang: en
sources:
  - https://leetcode.com/problems/binary-tree-postorder-traversal/
---

> [!tldr] Quick read
> - [[en/concepts/post-order-traversal|Post-order]] records a node **after** both of its subtrees: left, right, node. It is the order of the whole [[en/posts/2026-11-25-neetcode-tree-recursion|station LINK-03]]: the children report their results first, then the parent combines them.
> - The [[en/concepts/stack|stack]] version is the hardest of the three orders: a node shows up on top of the stack twice, and is recorded only the second time. The variable `prev` (the node just recorded) tells which time it is.
> - A neater trick: walk node, right, left, then reverse the sequence. Left, right, node is exactly node, right, left written backwards.
> - [[en/concepts/morris-traversal|Morris]] applies that trick: run Morris pre-order on the mirrored tree (swap the roles of `left` and `right`), then reverse the result. O(1) auxiliary memory besides the result list.

> [!info] Context
> LeetCode problem 145 belongs to [[en/posts/2026-11-25-neetcode-tree-recursion|station LINK-03: Tree Recursion]] on **The NeetCode Line: Linked Structures**. It goes with [[en/problems/binary-tree-inorder-traversal|in-order (94)]] and [[en/problems/binary-tree-preorder-traversal|pre-order (144)]]; the Morris part builds on those two. You need no prior knowledge of trees.

> [!abstract]- Quick glossary for this post (click to open)
> - **Binary tree, root, leaf, subtree**: see [[en/concepts/binary-tree|Binary Tree]].
> - **Height h**: the number of nodes on the longest path from the root down to a leaf.
> - **Stack, top of the stack**: last in, first out; the top is the element pushed last. See [[en/concepts/stack|Stack]].
> - **Mirrored tree**: the same tree with left and right swapped at every node. Here the real tree is not changed; the code just reads `right` where it would read `left`, and the other way round.
> - **Thread**: see the [[en/problems/binary-tree-inorder-traversal|in-order problem]].

## Picture it first: exploring a cave, writing its name when leaving for the last time

The same cave exploration as in the [[en/problems/binary-tree-inorder-traversal|in-order problem]]. New rule: write a cave's name only after exploring **both** tunnels, when leaving that cave for the last time.

| Everyday life | Concept |
|---|---|
| Write the name when leaving the cave for the last time | visiting a node in post-order |
| Back in a cave, you must remember which tunnel you just came out of | the variable `prev` |
| Just came out of the right tunnel (or there is none): write the name, leave | record the top of the stack, then pop it |
| Keep a backwards diary: write on entering, go right first, finally read the book from the bottom up | walk node, right, left, then reverse the sequence |

The example tree `[5, 3, 8, null, 4, 7]`, each node with the turn on which it is recorded:

```mermaid
flowchart TB
  A["5<br/>turn 5"]
  B["3<br/>turn 2"]
  C["8<br/>turn 4"]
  D["4<br/>turn 1"]
  E["7<br/>turn 3"]
  A -- left --> B
  A -- right --> C
  B -- right --> D
  C -- left --> E
```

The result is `[4, 3, 7, 8, 5]`. The root always comes last, and every node comes after its entire subtree.

## The problem: record the nodes in left, right, node order

Given the root of a binary tree with 0 to 100 nodes, values in [−100, 100], return the list of values in post-order; an empty tree gives an empty list. The original problem suggests doing it without recursion. [See the problem on LeetCode](https://leetcode.com/problems/binary-tree-postorder-traversal/).

Post-order is the order for freeing a tree (delete the children before the parent), computing heights, or anything where a node needs the finished results of its children.

## How it works

### Recursion: O(n) time, O(h) call stack

Call `walk(node.left)`, call `walk(node.right)`, then record `node.val`.

### One stack and `prev`

The loop version goes left as far as possible, like in-order. The difference: when it looks at the node on top of the stack, it cannot record it yet, because its right subtree may not have been walked. A node with a right child reaches the top of the stack **twice**: the first time after its left subtree is done, the second time after its right subtree is done. `prev`, the node just recorded, tells the two apart:

```mermaid
flowchart TB
  A["go left as far as possible<br/>pushing each node"]
  B["look at the node top<br/>on top, not popped"]
  C["does top have a right child<br/>other than prev?"]
  D["yes: cur = top.right<br/>back to going left"]
  E["no: record top<br/>prev = top, pop it"]
  A --> B --> C
  C --> D
  C --> E
```

Why comparing with `prev` is enough: the right subtree of `top` ends by recording `top.right` itself (the root of a subtree is recorded last). So right after the right subtree is done, `prev` is exactly `top.right`. On the first look, no node of the right subtree has been recorded yet, so `prev` differs from `top.right`.

On the example tree: push 5, 3. Top 3 has a right child 4 not yet walked, so walk 4: push 4. Top 4 has no children, record 4 (`prev = 4`). Top 3, its right child is `prev`: record 3. Top 5, its right child 8 differs from `prev`: walk 8, push 8, 7. Record 7. Top 8 has no right child: record 8. Top 5, its right child is `prev`: record 5.

Every node is pushed and popped once, and looked at on top at most twice: O(n) time, O(h) memory.

### The reversal trick: node, right, left, then flip

Pre-order that goes right first (node, right, left), read backwards, is left, right, node. The stack version of [[en/problems/binary-tree-preorder-traversal|pre-order]] only needs its push order swapped (left first, right second) and the result reversed. The two-stack version in many books is the same idea, with the second stack doing the reversal. It is easy to write, but the sequence is right only once the whole tree has been walked: it cannot emit nodes one by one in post-order during the walk.

### Mirrored Morris: O(1) auxiliary memory

Apply that trick to [[en/problems/binary-tree-preorder-traversal|Morris pre-order]], with the roles of `left` and `right` swapped:

| Morris pre-order | Mirrored Morris |
|---|---|
| no **left** child: record, move **right** | no **right** child: record, move **left** |
| `pred` = **rightmost** node of the **left** subtree | `pred` = **leftmost** node of the **right** subtree |
| lay the thread on `pred.right` | lay the thread on `pred.left` |

The sequence obtained is node, right, left. Reversing it in place gives left, right, node. Besides the result list, only a few variables are needed. There is another Morris post-order that does not reverse the whole sequence: every time it removes a thread, it temporarily reverses the right edge of the left subtree, records it, and reverses it back. That version emits nodes in the right order during the walk, but it is longer and much easier to get wrong.

| Approach | Time | Auxiliary memory | Modifies the tree? |
|---|---|---|---|
| Recursion | O(n) | O(h) call stack | no |
| One stack and `prev` | O(n) | O(h) on the heap | no |
| Node, right, left, then reverse | O(n) | O(h) | no |
| Mirrored Morris, then reverse | O(n) | O(1) besides the result | temporarily, all removed at the end |

## Runnable example

[TypeScript](../code/neetcode-binary-tree-postorder-traversal/solution.ts) · [Python](../code/neetcode-binary-tree-postorder-traversal/solution.py) · [Go](../code/neetcode-binary-tree-postorder-traversal/solution.go) · [Java](../code/neetcode-binary-tree-postorder-traversal/solution.java) · [JavaScript](../code/neetcode-binary-tree-postorder-traversal/solution.js) · [PHP](../code/neetcode-binary-tree-postorder-traversal/solution.php) · [Rust](../code/neetcode-binary-tree-postorder-traversal/solution.rs)

Each file runs recursion, the stack with `prev` and mirrored Morris on seven cases: the example tree, an empty tree, one node, a three-node tree, a tree with negative and duplicate values, and a left chain and a right chain of 100 nodes. A case passes only when all three approaches give the right sequence and the tree's shape after the run is identical to its shape before. The code comments are in Vietnamese: "Cách 1/2/3" is approach 1/2/3, "nút vừa thăm" is the node just visited, "soi gương" is mirrored.

```ts
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function postorderRecursive(root: TreeNode | null): number[] {
  const out: number[] = []
  const walk = (node: TreeNode | null): void => {
    if (!node) return
    walk(node.left)
    walk(node.right)
    out.push(node.val)
  }
  walk(root)
  return out
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
function postorderStack(root: TreeNode | null): number[] {
  const out: number[] = []
  const stack: TreeNode[] = []
  let cur = root
  let prev: TreeNode | null = null
  while (cur || stack.length > 0) {
    while (cur) {
      stack.push(cur)
      cur = cur.left
    }
    const top = stack[stack.length - 1]
    if (top.right && top.right !== prev) {
      cur = top.right // cây con phải chưa đi: đi nó trước
    } else {
      out.push(top.val)
      prev = stack.pop()!
    }
  }
  return out
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
function postorderMorris(root: TreeNode | null): number[] {
  const out: number[] = []
  let cur = root
  while (cur) {
    if (!cur.right) {
      out.push(cur.val)
      cur = cur.left
      continue
    }
    let pred = cur.right
    while (pred.left && pred.left !== cur) pred = pred.left
    if (!pred.left) {
      out.push(cur.val)
      pred.left = cur
      cur = cur.right
    } else {
      pred.left = null
      cur = cur.left
    }
  }
  return out.reverse()
}
```

```python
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
```

```go
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
func postorderRecursive(root *TreeNode) []int {
	out := []int{}
	var walk func(*TreeNode)
	walk = func(node *TreeNode) {
		if node == nil {
			return
		}
		walk(node.Left)
		walk(node.Right)
		out = append(out, node.Val)
	}
	walk(root)
	return out
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
func postorderStack(root *TreeNode) []int {
	out := []int{}
	stack := []*TreeNode{}
	cur := root
	var prev *TreeNode
	for cur != nil || len(stack) > 0 {
		for cur != nil {
			stack = append(stack, cur)
			cur = cur.Left
		}
		top := stack[len(stack)-1]
		if top.Right != nil && top.Right != prev {
			cur = top.Right // cây con phải chưa đi: đi nó trước
		} else {
			out = append(out, top.Val)
			prev = top
			stack = stack[:len(stack)-1]
		}
	}
	return out
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ Left, rồi đảo kết quả.
func postorderMorris(root *TreeNode) []int {
	out := []int{}
	cur := root
	for cur != nil {
		if cur.Right == nil {
			out = append(out, cur.Val)
			cur = cur.Left
			continue
		}
		pred := cur.Right
		for pred.Left != nil && pred.Left != cur {
			pred = pred.Left
		}
		if pred.Left == nil {
			out = append(out, cur.Val)
			pred.Left = cur
			cur = cur.Right
		} else {
			pred.Left = nil
			cur = cur.Left
		}
	}
	slices.Reverse(out)
	return out
}

// none đánh dấu chỗ trống trong mảng theo tầng (nằm ngoài [-100, 100]).
const none = 1 << 30
```

```java
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
static List<Integer> postorderRecursive(TreeNode root) {
    var out = new ArrayList<Integer>();
    walk(root, out);
    return out;
}

static void walk(TreeNode node, List<Integer> out) {
    if (node == null) return;
    walk(node.left, out);
    walk(node.right, out);
    out.add(node.val);
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
static List<Integer> postorderStack(TreeNode root) {
    var out = new ArrayList<Integer>();
    var stack = new ArrayDeque<TreeNode>();
    TreeNode cur = root, prev = null;
    while (cur != null || !stack.isEmpty()) {
        while (cur != null) {
            stack.push(cur);
            cur = cur.left;
        }
        var top = stack.peek();
        if (top.right != null && top.right != prev) {
            cur = top.right; // cây con phải chưa đi: đi nó trước
        } else {
            out.add(top.val);
            prev = stack.pop();
        }
    }
    return out;
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
static List<Integer> postorderMorris(TreeNode root) {
    var out = new ArrayList<Integer>();
    var cur = root;
    while (cur != null) {
        if (cur.right == null) {
            out.add(cur.val);
            cur = cur.left;
            continue;
        }
        var pred = cur.right;
        while (pred.left != null && pred.left != cur) pred = pred.left;
        if (pred.left == null) {
            out.add(cur.val);
            pred.left = cur;
            cur = cur.right;
        } else {
            pred.left = null;
            cur = cur.left;
        }
    }
    Collections.reverse(out);
    return out;
}
```

```javascript
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function postorderRecursive(root) {
  const out = []
  const walk = (node) => {
    if (!node) return
    walk(node.left)
    walk(node.right)
    out.push(node.val)
  }
  walk(root)
  return out
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
function postorderStack(root) {
  const out = []
  const stack = []
  let cur = root
  let prev = null
  while (cur || stack.length > 0) {
    while (cur) {
      stack.push(cur)
      cur = cur.left
    }
    const top = stack[stack.length - 1]
    if (top.right && top.right !== prev) {
      cur = top.right // cây con phải chưa đi: đi nó trước
    } else {
      out.push(top.val)
      prev = stack.pop()
    }
  }
  return out
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
function postorderMorris(root) {
  const out = []
  let cur = root
  while (cur) {
    if (!cur.right) {
      out.push(cur.val)
      cur = cur.left
      continue
    }
    let pred = cur.right
    while (pred.left && pred.left !== cur) pred = pred.left
    if (!pred.left) {
      out.push(cur.val)
      pred.left = cur
      cur = cur.right
    } else {
      pred.left = null
      cur = cur.left
    }
  }
  return out.reverse()
}
```

```php
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function postorderRecursive(?TreeNode $root): array {
    $out = [];
    $walk = function (?TreeNode $node) use (&$walk, &$out): void {
        if ($node === null) return;
        $walk($node->left);
        $walk($node->right);
        $out[] = $node->val;
    };
    $walk($root);
    return $out;
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
function postorderStack(?TreeNode $root): array {
    $out = [];
    $stack = [];
    $cur = $root;
    $prev = null;
    while ($cur !== null || $stack) {
        while ($cur !== null) {
            $stack[] = $cur;
            $cur = $cur->left;
        }
        $top = end($stack);
        if ($top->right !== null && $top->right !== $prev) {
            $cur = $top->right; // cây con phải chưa đi: đi nó trước
        } else {
            $out[] = $top->val;
            $prev = array_pop($stack);
        }
    }
    return $out;
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
function postorderMorris(?TreeNode $root): array {
    $out = [];
    $cur = $root;
    while ($cur !== null) {
        if ($cur->right === null) {
            $out[] = $cur->val;
            $cur = $cur->left;
            continue;
        }
        $pred = $cur->right;
        while ($pred->left !== null && $pred->left !== $cur) $pred = $pred->left;
        if ($pred->left === null) {
            $out[] = $cur->val;
            $pred->left = $cur;
            $cur = $cur->right;
        } else {
            $pred->left = null;
            $cur = $cur->left;
        }
    }
    return array_reverse($out);
}
```

```rust
// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
fn postorder_recursive(root: Tree) -> Vec<i32> {
    fn walk(node: &Tree, out: &mut Vec<i32>) {
        let Some(rc) = node else { return };
        let n = rc.borrow();
        walk(&n.left, out);
        walk(&n.right, out);
        out.push(n.val);
    }
    let mut out = Vec::new();
    walk(&root, &mut out);
    out
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
fn postorder_stack(root: Tree) -> Vec<i32> {
    let (mut out, mut stack) = (Vec::new(), Vec::<Rc<RefCell<TreeNode>>>::new());
    let mut cur = root;
    let mut prev: Tree = None;
    while cur.is_some() || !stack.is_empty() {
        while let Some(node) = cur {
            cur = node.borrow().left.clone();
            stack.push(node);
        }
        let top = Rc::clone(stack.last().unwrap());
        let right = top.borrow().right.clone();
        match right {
            // cây con phải chưa đi: đi nó trước
            Some(r) if !prev.as_ref().is_some_and(|p| Rc::ptr_eq(p, &r)) => cur = Some(r),
            _ => {
                out.push(top.borrow().val);
                prev = stack.pop();
            }
        }
    }
    out
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
fn postorder_morris(root: Tree) -> Vec<i32> {
    let mut out = Vec::new();
    let mut cur = root;
    while let Some(node) = cur {
        let right = node.borrow().right.clone();
        match right {
            None => {
                out.push(node.borrow().val);
                cur = node.borrow().left.clone();
            }
            Some(start) => {
                let mut pred = start;
                loop {
                    let next = pred.borrow().left.clone();
                    match next {
                        Some(n) if !Rc::ptr_eq(&n, &node) => pred = n,
                        _ => break,
                    }
                }
                if pred.borrow().left.is_none() {
                    out.push(node.borrow().val);
                    pred.borrow_mut().left = Some(Rc::clone(&node));
                    cur = node.borrow().right.clone();
                } else {
                    pred.borrow_mut().left = None;
                    cur = node.borrow().left.clone();
                }
            }
        }
    }
    out.reverse();
    out
}
```

```text
7/7 ca đúng
```

All seven languages print `7/7 ca đúng` (7/7 cases correct).

## Misconceptions and common traps

- **Recording a node the first time it reaches the top**, like the in-order version. The case `[2, 1, 3]` catches it: it gives `[1, 2, 3]` instead of `[1, 3, 2]`.
- **Comparing `prev` by value instead of by node.** With the tree `[1, 2, 2]`, after recording the left child 2, the comparison `prev.val === top.right.val` sees 2 equal to 2, so it records 1 and skips the whole right subtree. Compare node identity (`===`, `is`, `==` on pointers, `Rc::ptr_eq`).
- **Popping the node before checking its right subtree.** The parent is lost: nothing is left to record once the right subtree is done. Only look at the top (`peek`, `stack[-1]`, `end($stack)`) until you are sure to record it.
- **Thinking that reversing node, left, right gives post-order.** Reversing that gives right, left, node. You must reverse **node, right, left**.
- **Traps specific to each language:**
  - Java: `ArrayDeque.peek()` returns `null` when empty rather than throwing; the outer loop condition guarantees the stack is not empty at `peek`.
  - PHP: `end($stack)` returns the last element and moves the array's internal pointer; harmless here because `current`/`next` are not used. On an empty array `end` returns `false`, not `null`.
  - Go: `slices.Reverse(out)` (Go 1.21+) reverses in place; older versions swap the two ends by hand.
  - Rust: compare `prev` with `Rc::ptr_eq`. LeetCode's `TreeNode` has `#[derive(PartialEq)]`, so `==` on `Rc<RefCell<TreeNode>>` compares whole subtrees by value rather than identity, and walks right into the value-comparison trap above.

## Self-check questions

> [!question]- Right after the right subtree of `top` is done, why is `prev` always `top.right`?
> In post-order, the root of a subtree is recorded last within that subtree. The root of `top`'s right subtree is `top.right`.

> [!question]- Does the "node, right, left, then reverse" version let you stop early once you find the node you are looking for?
> No. The first node of the post-order is known only after the whole sequence is reversed. The one-stack version with `prev` emits the right order during the walk, so it can stop early.

> [!question]- Which pointer of the tree does mirrored Morris modify, and when does it restore it?
> The `left` pointer of the leftmost node in the right subtree. It is pointed at the current node on the first visit, and set back to empty when the walk returns along the thread.

## References

- [Binary Tree Postorder Traversal (LeetCode 145)](https://leetcode.com/problems/binary-tree-postorder-traversal/)
- Joseph M. Morris, "Traversing binary trees simply and cheaply", *Information Processing Letters* 9(5), 1979
