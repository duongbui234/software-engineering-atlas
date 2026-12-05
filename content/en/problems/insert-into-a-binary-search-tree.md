---
title: "Insert into a Binary Search Tree"
description: "Insert a new value into a binary search tree by walking one path from the root and attaching a new leaf to the first empty slot."
date: 2026-12-05
tags: [algorithms, neetcode, tree, binary-search-tree]
type: problem
level: intermediate
draft: false
lc: 701
lang: en
sources:
  - https://leetcode.com/problems/insert-into-a-binary-search-tree/
  - https://docs.python.org/3/library/sys.html#sys.getrecursionlimit
---

> [!tldr] Quick read
> - A new value always has a ready-made place as a **new leaf**: walk from the root, go left when smaller and right when larger, and attach it at the first empty slot. No existing node moves.
> - The problem accepts any valid BST, so inserting at a leaf is enough. Time is O(h), where h is the height of the tree.
> - The recursive version reassigns `root.left = insert(root.left, val)` at every level and uses O(h) stack. The loop writes exactly one pointer and uses O(1) auxiliary space.
> - h can equal n. On a skewed tree of 10⁴ nodes, the recursive Python version exceeds the 1,000-frame limit and raises `RecursionError`.

> [!info] Context
> LeetCode 701 (Medium) belongs to [[en/posts/2026-11-25-neetcode-binary-search-tree|station LINK-04: Binary Search Trees]] on the **NeetCode Linked Structures line**. The station's first three problems ([[en/problems/lowest-common-ancestor-of-a-binary-search-tree|Lowest Common Ancestor of a BST]], [[en/problems/validate-binary-search-tree|Validate Binary Search Tree]], [[en/problems/kth-smallest-element-in-a-bst|Kth Smallest Element in a BST]]) only read the tree. This problem is the first write, and [[en/problems/delete-node-in-a-bst|Delete Node in a BST]] is the second. You only need to know what a [[en/concepts/binary-search-tree|binary search tree]] is.

> [!abstract]- Quick glossary for this post (click to open)
> - **BST** (binary search tree): every value in a node's left subtree is smaller than the node, and every value in its right subtree is larger. See [[en/concepts/binary-search-tree|Binary Search Tree]].
> - A **leaf** is a node with no children.
> - An **empty slot** is a `left` or `right` field that is `null` (`None`, `nil`). Attaching a node to an empty slot means writing one pointer.
> - The **height h** is the number of nodes on the longest path from the root down to a leaf. A balanced tree has h around log n. A skewed tree, for example one built by inserting values in increasing order, has h = n.

## Picture it first: shelving a new book in a library with signposts

This is the library from [[en/posts/2026-11-25-neetcode-binary-search-tree|station 4]]: every fork has a sign with a book code, smaller codes take the left aisle and larger codes the right. A new book arrives. I carry it along the signs until I reach a dead end with no shelf yet, and put a new shelf there. No existing book has to move.

| Everyday life | Concept |
|---|---|
| Reading the sign at a fork and turning left or right | comparing `val` with `node.val` |
| A dead end with no shelf yet | a `left` or `right` slot that is empty |
| Putting a new shelf at that dead end | attaching a new leaf |
| The old shelves stay where they are | every old node stays put, the root does not change |
| A library with one long corridor | a skewed tree, h = n |

With the tree `[40, 20, 60, 10, 30, 50, 70]` and the new value 25:

```mermaid
flowchart TB
  A["at 40: 25 is smaller, go left"]
  B["at 20: 25 is larger, go right"]
  C["at 30: 25 is smaller, go left"]
  D["30.left is empty:<br/>attach leaf 25 there"]
  A --> B --> C --> D
```

## The problem: add one value, keep a BST

The tree has 0 to 10⁴ nodes with pairwise distinct values in [−10⁸, 10⁸]. The new value `val` is in the same range and is guaranteed not to be in the tree yet. Return the root of the tree after the insertion. Any resulting tree is accepted as long as it is still a BST holding all the old values plus `val`. Original problem: [LeetCode 701](https://leetcode.com/problems/insert-into-a-binary-search-tree/).

At first I thought inserting into a BST was like inserting into a sorted array: find the right spot between two values and shift everything after it. A tree needs no shifting at all. There is always an empty slot waiting at the end of the search path, and attaching `val` there is enough.

## How it works

### Why a new leaf is always valid

Each turn at a node comes from comparing `val` with that node. Going left means `val` is smaller than the node, going right means it is larger. This is exactly the [[en/concepts/bounds-propagation|range (lo, hi) carried down]] that Validate Binary Search Tree uses: every empty slot in the tree corresponds to a range of values allowed by all its ancestors, and the path that follows the comparisons leads `val` to the one slot whose range contains it. Attaching `val` there breaks the rule with no ancestor. The new node has no children, so nothing below it breaks either.

Two different result trees can both be correct. The judge checks that the tree is a BST with the right set of values. Among the correct trees, only one keeps every old link intact: the tree with `val` attached at the empty slot whose range contains `val`. All the solutions pick that tree.

### Approach 1: recursion, every level returns the root of its subtree

`insert(node, val)` returns the root of the subtree after the insertion. On `null` it returns the new node. Otherwise it inserts into the subtree on the correct side, assigns the result back to `node.left` or `node.right`, and returns `node`. At every level except the last, that assignment writes back the pointer that was already there, so only the level that reaches the empty slot actually changes the tree.

Time O(h), call stack O(h).

### Approach 2: a loop that writes a single pointer

Walk down with one variable `node`. Before each step, look at the slot on the side to take: if it is empty, attach the new leaf and return the original root; if it holds a node, keep going. The empty tree is the only special case: return the new leaf as the root.

Time O(h), O(1) auxiliary space. Both approaches return the old root itself when the tree is not empty, and every old node stays where it was. The files check this by node identity.

### Height decides the cost

O(h) is only good when the tree is short. The problem does not promise a balanced tree: inserting 1, 2, …, 10⁴ in increasing order produces a chain of right children, 10⁴ tall. On that chain the loop still takes 10⁴ steps and no extra memory. The recursive version needs 10⁴ nested calls, so the Python version exceeds the [default limit of 1,000 frames](https://docs.python.org/3/library/sys.html#sys.getrecursionlimit). The sixth case of the Python file checks exactly that `RecursionError`. Read more about each language's recursion limit in [[en/concepts/recursion-depth-limit|Recursion Depth Limit]].

There is one more correct approach: read the in-order sequence into an array, insert `val` into the array, then rebuild a balanced tree. It costs O(n) per insertion. The [[en/problems/delete-node-in-a-bst|Delete Node in a BST]] page measures the same idea for deletion.

## Runnable example

[TypeScript](../code/neetcode-insert-into-a-binary-search-tree/solution.ts) · [Python](../code/neetcode-insert-into-a-binary-search-tree/solution.py) · [Go](../code/neetcode-insert-into-a-binary-search-tree/solution.go) · [Java](../code/neetcode-insert-into-a-binary-search-tree/solution.java) · [JavaScript](../code/neetcode-insert-into-a-binary-search-tree/solution.js) · [PHP](../code/neetcode-insert-into-a-binary-search-tree/solution.php) · [Rust](../code/neetcode-insert-into-a-binary-search-tree/solution.rs)

Each file runs both approaches on six cases: three small trees (one inserts below the deepest leaf), the empty tree, 300 random BSTs (generated with the MINSTD generator, identical in every language) and a skewed chain of 10⁴ nodes. After each insertion, the file checks that the tree is still a BST, that the in-order sequence equals the sorted expected set of values, that the root did not change and that every old node is still in the tree.

```ts
// Approach 1: recursion. Each level returns the root of its subtree; the level above assigns it back to left/right.
function insertRecursive(root: TreeNode | null, val: number): TreeNode {
  if (!root) return new TreeNode(val);
  if (val < root.val) root.left = insertRecursive(root.left, val);
  else root.right = insertRecursive(root.right, val);
  return root;
}

// Approach 2: loop. Walk one path from the root and attach the new leaf to the first empty slot.
function insertIntoBST(root: TreeNode | null, val: number): TreeNode {
  const leaf = new TreeNode(val);
  if (!root) return leaf;
  let node = root;
  while (true) {
    if (val < node.val) {
      if (!node.left) { node.left = leaf; return root; }
      node = node.left;
    } else {
      if (!node.right) { node.right = leaf; return root; }
      node = node.right;
    }
  }
}
```

```python
# Approach 1: recursion. Each level returns the root of its subtree; the level above assigns it back to left/right.
def insert_recursive(root, val):
    if root is None:
        return TreeNode(val)
    if val < root.val:
        root.left = insert_recursive(root.left, val)
    else:
        root.right = insert_recursive(root.right, val)
    return root


# Approach 2: loop. Walk one path from the root and attach the new leaf to the first empty slot.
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
```

```go
// Approach 1: recursion. Each level returns the root of its subtree; the level above assigns it back to Left/Right.
func insertRecursive(root *TreeNode, val int) *TreeNode {
	if root == nil {
		return &TreeNode{Val: val}
	}
	if val < root.Val {
		root.Left = insertRecursive(root.Left, val)
	} else {
		root.Right = insertRecursive(root.Right, val)
	}
	return root
}

// Approach 2: loop. Walk one path from the root and attach the new leaf to the first empty slot.
func insertIntoBST(root *TreeNode, val int) *TreeNode {
	leaf := &TreeNode{Val: val}
	if root == nil {
		return leaf
	}
	node := root
	for {
		if val < node.Val {
			if node.Left == nil {
				node.Left = leaf
				return root
			}
			node = node.Left
		} else {
			if node.Right == nil {
				node.Right = leaf
				return root
			}
			node = node.Right
		}
	}
}
```

```java
// Approach 1: recursion. Each level returns the root of its subtree; the level above assigns it back to left/right.
static TreeNode insertRecursive(TreeNode root, int val) {
    if (root == null) return new TreeNode(val);
    if (val < root.val) root.left = insertRecursive(root.left, val);
    else root.right = insertRecursive(root.right, val);
    return root;
}

// Approach 2: loop. Walk one path from the root and attach the new leaf to the first empty slot.
static TreeNode insertIntoBST(TreeNode root, int val) {
    var leaf = new TreeNode(val);
    if (root == null) return leaf;
    var node = root;
    while (true) {
        if (val < node.val) {
            if (node.left == null) { node.left = leaf; return root; }
            node = node.left;
        } else {
            if (node.right == null) { node.right = leaf; return root; }
            node = node.right;
        }
    }
}
```

```javascript
// Approach 1: recursion. Each level returns the root of its subtree; the level above assigns it back to left/right.
function insertRecursive(root, val) {
  if (!root) return new TreeNode(val);
  if (val < root.val) root.left = insertRecursive(root.left, val);
  else root.right = insertRecursive(root.right, val);
  return root;
}

// Approach 2: loop. Walk one path from the root and attach the new leaf to the first empty slot.
function insertIntoBST(root, val) {
  const leaf = new TreeNode(val);
  if (!root) return leaf;
  let node = root;
  while (true) {
    if (val < node.val) {
      if (!node.left) { node.left = leaf; return root; }
      node = node.left;
    } else {
      if (!node.right) { node.right = leaf; return root; }
      node = node.right;
    }
  }
}
```

```php
// Approach 1: recursion. Each level returns the root of its subtree; the level above assigns it back to left/right.
function insertRecursive(?TreeNode $root, int $val): TreeNode {
    if ($root === null) return new TreeNode($val);
    if ($val < $root->val) $root->left = insertRecursive($root->left, $val);
    else $root->right = insertRecursive($root->right, $val);
    return $root;
}

// Approach 2: loop. Walk one path from the root and attach the new leaf to the first empty slot.
function insertIntoBST(?TreeNode $root, int $val): TreeNode {
    $leaf = new TreeNode($val);
    if ($root === null) return $leaf;
    $node = $root;
    while (true) {
        if ($val < $node->val) {
            if ($node->left === null) { $node->left = $leaf; return $root; }
            $node = $node->left;
        } else {
            if ($node->right === null) { $node->right = $leaf; return $root; }
            $node = $node->right;
        }
    }
}
```

```rust
// Approach 1: recursion. Take the subtree out with take(), insert into it, then put it back in its slot.
fn insert_recursive(root: Tree, val: i32) -> Tree {
    let Some(node) = root else { return new_node(val) };
    {
        let mut n = node.borrow_mut();
        if val < n.val {
            let left = n.left.take();
            n.left = insert_recursive(left, val);
        } else {
            let right = n.right.take();
            n.right = insert_recursive(right, val);
        }
    }
    Some(node)
}

// Approach 2: loop. Walk one path from the root and attach the new leaf to the first empty slot.
fn insert_into_bst(root: Tree, val: i32) -> Tree {
    let Some(mut node) = root.clone() else { return new_node(val) };
    loop {
        let next = {
            let mut n = node.borrow_mut();
            let slot = if val < n.val { &mut n.left } else { &mut n.right };
            match slot {
                Some(child) => Rc::clone(child),
                None => {
                    *slot = new_node(val);
                    return root;
                }
            }
        };
        node = next;
    }
}
```

```text
6/6 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **Thinking nodes must shift as in an array.** A BST has an empty slot waiting at the end of the search path. Inserting at a leaf touches no existing node.
- **Forgetting to assign the recursive result.** Calling `insert(root.left, val)` without assigning to `root.left` means that when `root.left` is empty, the new leaf is created and then dropped, and the tree does not change.
- **Forgetting the empty tree.** A tree with 0 nodes must return the new leaf itself. The loop version needs a separate branch for this case.
- **Assigning to a local variable instead of a node field.** Walking until `node` is `null` and then writing `node = leaf` only changes the variable, not the tree. Stop at the parent and write `parent.left` or `parent.right`. This trap is the same in Go with `*TreeNode`, Java, PHP and JavaScript.
- **A Rust-specific trap.** The LeetCode node is `Option<Rc<RefCell<TreeNode>>>`. The recursive version has to `take()` the subtree out before recursing, because you cannot hold a field's `borrow_mut()` and assign that same field at the same time. The loop version has to clone the child's `Rc` and release the parent's `borrow_mut()` before stepping down.
- **A Python-specific trap.** Recursion deeper than 1,000 frames raises `RecursionError`. On this problem (up to 10⁴ nodes, no balance promised), the loop version is the safer one.

## Self-check questions

> [!question]- Why does an existing node never have to move?
> The path that follows the comparisons always ends at an empty slot whose range, set by the ancestors, contains `val`. Attaching `val` there keeps the rule at every ancestor, and the new node has no children yet.

> [!question]- When does the returned root differ from the original root?
> Only when the tree is empty. Then the new leaf is the root.

> [!question]- How many steps does inserting 10⁴ values in increasing order take?
> Insertion i walks past i − 1 nodes of a skewed chain, about n²/2 ≈ 5·10⁷ steps in total. Self-balancing trees (red-black, AVL) rotate nodes to keep h around log n.

## References

- [Insert into a Binary Search Tree (LeetCode 701)](https://leetcode.com/problems/insert-into-a-binary-search-tree/)
- [Python `sys.getrecursionlimit`](https://docs.python.org/3/library/sys.html#sys.getrecursionlimit)
