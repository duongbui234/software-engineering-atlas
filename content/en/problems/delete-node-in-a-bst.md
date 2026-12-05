---
title: "Delete Node in a BST"
description: "Delete a key from a binary search tree in O(h) with three cases, where a node with two children is replaced by its in-order successor."
date: 2026-12-05
tags: [algorithms, neetcode, tree, binary-search-tree]
type: problem
level: intermediate
draft: false
lc: 450
lang: en
sources:
  - https://leetcode.com/problems/delete-node-in-a-bst/
---

> [!tldr] Quick read
> - Find the node holding `key` as in any BST search, then handle three cases: no children, remove it; one child, that child takes its place; two children, replace it with its [[en/concepts/in-order-successor|in-order successor]], the smallest node of the right subtree.
> - The successor never has a left child, so detaching it from its old spot falls back to the no-child or one-child case.
> - Copying the successor's value into the node to delete keeps the code short but changes the value of a node that stays in the tree. Relinking the successor node itself keeps the identity of every remaining node.
> - Both are O(h). Reading into an array and rebuilding the tree is also correct but costs O(n): 100 deletions on a 10⁵-node tree take over a second, against 0.1 ms.

> [!info] Context
> LeetCode 450 (Medium) belongs to [[en/posts/2026-11-25-neetcode-binary-search-tree|station LINK-04: Binary Search Trees]] on the **NeetCode Linked Structures line**. [[en/problems/insert-into-a-binary-search-tree|Insert into a Binary Search Tree]] adds a node at a leaf without touching the old ones. Deleting is harder, because the node to delete can sit in the middle of the tree with two subtrees that need a new place to hang from. You need to know [[en/concepts/binary-search-tree|binary search trees]] and [[en/concepts/in-order-traversal|in-order traversal]].

> [!abstract]- Quick glossary for this post (click to open)
> - The **in-order successor** of a node is the node right after it in the in-order sequence, that is, the next larger value. See [[en/concepts/in-order-successor|In-order Successor]].
> - The **in-order predecessor** is the node right before it in that sequence: the largest value of the left subtree.
> - **Taking the place** of a node means making the deleted node's parent point to another node instead.
> - **Node identity** is the node object itself in memory. Two trees with the same values in the same positions can still be made of different objects.
> - **Height h**: see [[en/problems/insert-into-a-binary-search-tree|Insert into a Binary Search Tree]]. A skewed tree has h = n.

## Picture it first: removing a fork from a library with signposts

Still the library from [[en/posts/2026-11-25-neetcode-binary-search-tree|station 4]]: every fork has a sign with a code, smaller goes left, larger goes right. Now the library retires one code. If that fork is a dead end, tear it down. If only one aisle continues from it, connect that aisle straight to the old spot. If two aisles continue, the fork still needs a sign that splits both sides correctly. The best sign is the one with the smallest code in the right wing: it is larger than every code in the left wing and smaller than every other code in the right wing.

| Everyday life | Concept |
|---|---|
| The fork is a dead end | leaf node: return `null` to the parent |
| Only one aisle continues | one-child node: the child takes its place |
| Two aisles continue | two-child node |
| The sign with the smallest code in the right wing | [[en/concepts/in-order-successor\|in-order successor]] |
| Repainting the code on the old sign | copying the value (approach 2) |
| Moving that other sign itself over here | relinking the successor (approach 3) |

The cases form a ladder: at each step, stop there if the condition holds, otherwise go down to the next step.

```mermaid
flowchart TB
  A["step 1: key not found?<br/>return old root"]
  B["step 2: no left child?<br/>right child takes its place"]
  C["step 3: no right child?<br/>left child takes its place"]
  D["otherwise, two children:<br/>successor takes its place"]
  A -- "found" --> B
  B -- "has a left child" --> C
  C -- "has a right child" --> D
```

A leaf takes the "right child takes its place" branch with a `null` right child, so it needs no branch of its own.

## The problem: drop one key, keep a BST

The tree has 0 to 10⁴ nodes with pairwise distinct values in [−10⁵, 10⁵]. You get a `key` in the same range, which may not be in the tree. Delete the node holding `key` if there is one and return the root of the new tree. The root may change, for example when the root itself is deleted. The follow-up asks: can you do it in O(h)? Original problem: [LeetCode 450](https://leetcode.com/problems/delete-node-in-a-bst/).

I used to think that for a node with two children you could just lift the left subtree up, then hang the whole right subtree off the rightmost node of the left subtree. The result is still a BST, because every value on the right is larger than every value on the left. But the height can grow to the sum of both subtrees' heights, and after many deletions the tree stretches into a chain. Replacing with the successor only changes one path and does not increase the height.

## How it works

### Approach 1: read into an array, rebuild the tree

Traverse in-order into an increasing sequence, drop `key`, then build a balanced tree from what remains: the middle element becomes the root and the two halves become the subtrees. The result is correct and even balanced, but every deletion costs O(n) time and O(n) space, and every node is a new one.

### Where the successor is

When the node to delete has two children, its successor is in the right subtree: from the right child, go left until there is no further left child. That node has no left child. If it had one, that child would be smaller than it yet still larger than the node to delete, so it would sit between the two nodes in the in-order sequence, contradicting "right after". Putting the successor in the deleted node's place keeps the rule: it is larger than every node of the left subtree (because it lies to the right of the deleted node) and smaller than every remaining node of the right subtree (because it is the smallest there). Using the in-order predecessor, the largest node of the left subtree, also works for the mirror-image reason.

An example with the tree `[50, 30, 70, 20, 40, 60, 80]` plus 55 and 65 as the two children of 60, deleting the root 50:

```mermaid
flowchart TB
  A["delete 50: two children"]
  B["successor: over to 70,<br/>then all the way left: 60, 55"]
  C["detach 55: 60.left takes<br/>55's right child (empty)"]
  D["55 takes 30 on the left,<br/>70 on the right"]
  E["55 is the new root"]
  A --> B --> C --> D --> E
```

### Approach 2: recursion, copy the successor's value

This is the most common version. `delete(node, key)` returns the new root of the subtree. If `key` is smaller, delete on the left and assign back to `node.left`; if larger, do the same on the right. At the matching node: with no left child, return the right child; with no right child, return the left child. With both, find the successor, copy its value into `node`, then call `delete(node.right, that value)`. That second call reaches a node with no left child, so it ends in an easy case.

Time O(h): one path down to the node to delete, plus one more path to the successor. Call stack O(h).

The hidden cost: the node holding `key` stays in the tree with a changed value, while the node that actually leaves the tree is the successor. On LeetCode that is fine. In a system where nodes carry other data, or where something else holds a reference to a node, that value change easily causes bugs.

### Approach 3: a loop that relinks the successor itself

Walk down with a loop, remembering the parent `parent`. If `key` is not found, return the old root. If it is, work out the node that takes its place:

| Case | Replacement |
|---|---|
| no left child | the right child (possibly `null`) |
| no right child | the left child |
| two children, the successor is the right child itself | the right child, which also takes the deleted node's left subtree |
| two children, the successor is deeper | the successor: its parent takes its right child, then it takes both subtrees of the deleted node |

Finally point `parent.left` or `parent.right` to the replacement. With no `parent`, the deleted node was the root and the replacement is the new root. Time O(h), O(1) auxiliary space, and no node changes value. The files check this: after the deletion, every old node object except the one holding `key` is still in the tree.

### Measurement: O(n) against O(h)

The TypeScript version builds a 10⁵-node BST by inserting values in random order (height in the tens), then deletes 100 random keys with approach 1 and approach 3:

```text
delete 100 keys on a 10^5-node tree, rebuild: 1355.4 ms
delete 100 keys on a 10^5-node tree, relink nodes: 0.1 ms
```

That is about four orders of magnitude, and the absolute numbers vary by machine. Approach 1 traverses and reallocates 10⁵ nodes for each deletion, while approach 3 walks a few dozen steps. On a skewed tree (h = n), approach 3 becomes O(n) too, and the recursive version can even overflow the stack. The last case of the files runs approach 3 on a chain of 10⁴ nodes.

## Runnable example

[TypeScript](../code/neetcode-delete-node-in-a-bst/solution.ts) · [Python](../code/neetcode-delete-node-in-a-bst/solution.py) · [Go](../code/neetcode-delete-node-in-a-bst/solution.go) · [Java](../code/neetcode-delete-node-in-a-bst/solution.java) · [JavaScript](../code/neetcode-delete-node-in-a-bst/solution.js) · [PHP](../code/neetcode-delete-node-in-a-bst/solution.php) · [Rust](../code/neetcode-delete-node-in-a-bst/solution.rs)

Each file runs all three approaches on nine cases: deleting a two-child node in the middle of the tree, a key that is not in the tree, the empty tree, a one-node tree, deleting the root when its successor is the right child itself (that right child has its own child), deleting the root when the successor is deeper, deleting a leaf, 300 random BSTs (3 in 4 deletions use a key that exists) and a skewed chain of 10⁴ nodes. After each deletion, the file checks that the tree is still a BST and that its in-order sequence equals the old one without `key`. For approach 3, the file also checks the identity of the remaining nodes.

```ts
// Approach 1: read the in-order sequence, drop key, rebuild a balanced tree. O(n) time and space.
function deleteByRebuild(root: TreeNode | null, key: number): TreeNode | null {
  const vals = inorderNodes(root).map((n) => n.val).filter((v) => v !== key);
  const build = (lo: number, hi: number): TreeNode | null => {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    return new TreeNode(vals[mid], build(lo, mid - 1), build(mid + 1, hi));
  };
  return build(0, vals.length - 1);
}

// Approach 2: recursion. For a node with two children, copy in the successor's value (smallest on the right),
// then delete the successor from the right subtree. O(h) time, O(h) stack.
function deleteRecursive(root: TreeNode | null, key: number): TreeNode | null {
  if (!root) return null;
  if (key < root.val) { root.left = deleteRecursive(root.left, key); return root; }
  if (key > root.val) { root.right = deleteRecursive(root.right, key); return root; }
  if (!root.left) return root.right;
  if (!root.right) return root.left;
  let succ = root.right;
  while (succ.left) succ = succ.left;
  root.val = succ.val;
  root.right = deleteRecursive(root.right, succ.val);
  return root;
}

// Approach 3: loop, no value copy: detach the successor from its spot and put it where the deleted node was.
// O(h) time, O(1) auxiliary space.
function deleteNode(root: TreeNode | null, key: number): TreeNode | null {
  let parent: TreeNode | null = null;
  let node = root;
  while (node && node.val !== key) {
    parent = node;
    node = key < node.val ? node.left : node.right;
  }
  if (!node) return root; // key is not in the tree
  let replacement: TreeNode | null;
  if (!node.left) replacement = node.right;
  else if (!node.right) replacement = node.left;
  else {
    let succParent = node;
    let succ = node.right;
    while (succ.left) { succParent = succ; succ = succ.left; }
    if (succParent !== node) {
      succParent.left = succ.right; // succ has no left child; its right child takes its place
      succ.right = node.right;
    }
    succ.left = node.left;
    replacement = succ;
  }
  if (!parent) return replacement;
  if (parent.left === node) parent.left = replacement;
  else parent.right = replacement;
  return root;
}
```

```python
# Approach 1: read the in-order sequence, drop key, rebuild a balanced tree. O(n) time and space.
def delete_by_rebuild(root, key):
    vals = [n.val for n in inorder_nodes(root) if n.val != key]

    def build(lo, hi):
        if lo > hi:
            return None
        mid = (lo + hi) // 2
        return TreeNode(vals[mid], build(lo, mid - 1), build(mid + 1, hi))

    return build(0, len(vals) - 1)


# Approach 2: recursion. For a node with two children, copy in the successor's value (smallest on the right),
# then delete the successor from the right subtree. O(h) time, O(h) stack.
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


# Approach 3: loop, no value copy: detach the successor from its spot and put it where the deleted node was.
# O(h) time, O(1) auxiliary space.
def delete_node(root, key):
    parent, node = None, root
    while node is not None and node.val != key:
        parent = node
        node = node.left if key < node.val else node.right
    if node is None:
        return root  # key is not in the tree
    if node.left is None:
        replacement = node.right
    elif node.right is None:
        replacement = node.left
    else:
        succ_parent, succ = node, node.right
        while succ.left is not None:
            succ_parent, succ = succ, succ.left
        if succ_parent is not node:
            succ_parent.left = succ.right  # succ has no left child; its right child takes its place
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
```

```go
// Approach 1: read the in-order sequence, drop key, rebuild a balanced tree. O(n) time and space.
func deleteByRebuild(root *TreeNode, key int) *TreeNode {
	vals := []int{}
	for _, n := range inorderNodes(root) {
		if n.Val != key {
			vals = append(vals, n.Val)
		}
	}
	var build func(lo, hi int) *TreeNode
	build = func(lo, hi int) *TreeNode {
		if lo > hi {
			return nil
		}
		mid := (lo + hi) / 2
		return &TreeNode{vals[mid], build(lo, mid-1), build(mid+1, hi)}
	}
	return build(0, len(vals)-1)
}

// Approach 2: recursion. For a node with two children, copy in the successor's value (smallest on the right),
// then delete the successor from the right subtree. O(h) time, O(h) stack.
func deleteRecursive(root *TreeNode, key int) *TreeNode {
	if root == nil {
		return nil
	}
	if key < root.Val {
		root.Left = deleteRecursive(root.Left, key)
		return root
	}
	if key > root.Val {
		root.Right = deleteRecursive(root.Right, key)
		return root
	}
	if root.Left == nil {
		return root.Right
	}
	if root.Right == nil {
		return root.Left
	}
	succ := root.Right
	for succ.Left != nil {
		succ = succ.Left
	}
	root.Val = succ.Val
	root.Right = deleteRecursive(root.Right, succ.Val)
	return root
}

// Approach 3: loop, no value copy: detach the successor from its spot and put it where the deleted node was.
// O(h) time, O(1) auxiliary space.
func deleteNode(root *TreeNode, key int) *TreeNode {
	var parent *TreeNode
	node := root
	for node != nil && node.Val != key {
		parent = node
		if key < node.Val {
			node = node.Left
		} else {
			node = node.Right
		}
	}
	if node == nil {
		return root // key is not in the tree
	}
	var replacement *TreeNode
	switch {
	case node.Left == nil:
		replacement = node.Right
	case node.Right == nil:
		replacement = node.Left
	default:
		succParent, succ := node, node.Right
		for succ.Left != nil {
			succParent, succ = succ, succ.Left
		}
		if succParent != node {
			succParent.Left = succ.Right // succ has no left child; its right child takes its place
			succ.Right = node.Right
		}
		succ.Left = node.Left
		replacement = succ
	}
	if parent == nil {
		return replacement
	}
	if parent.Left == node {
		parent.Left = replacement
	} else {
		parent.Right = replacement
	}
	return root
}
```

```java
// Approach 1: read the in-order sequence, drop key, rebuild a balanced tree. O(n) time and space.
static TreeNode deleteByRebuild(TreeNode root, int key) {
    var vals = new ArrayList<Integer>();
    for (var n : inorderNodes(root)) if (n.val != key) vals.add(n.val);
    return build(vals, 0, vals.size() - 1);
}

static TreeNode build(List<Integer> vals, int lo, int hi) {
    if (lo > hi) return null;
    int mid = (lo + hi) >>> 1;
    return new TreeNode(vals.get(mid), build(vals, lo, mid - 1), build(vals, mid + 1, hi));
}

// Approach 2: recursion. For a node with two children, copy in the successor's value (smallest on the right),
// then delete the successor from the right subtree. O(h) time, O(h) stack.
static TreeNode deleteRecursive(TreeNode root, int key) {
    if (root == null) return null;
    if (key < root.val) { root.left = deleteRecursive(root.left, key); return root; }
    if (key > root.val) { root.right = deleteRecursive(root.right, key); return root; }
    if (root.left == null) return root.right;
    if (root.right == null) return root.left;
    var succ = root.right;
    while (succ.left != null) succ = succ.left;
    root.val = succ.val;
    root.right = deleteRecursive(root.right, succ.val);
    return root;
}

// Approach 3: loop, no value copy: detach the successor from its spot and put it where the deleted node was.
// O(h) time, O(1) auxiliary space.
static TreeNode deleteNode(TreeNode root, int key) {
    TreeNode parent = null, node = root;
    while (node != null && node.val != key) {
        parent = node;
        node = key < node.val ? node.left : node.right;
    }
    if (node == null) return root; // key is not in the tree
    TreeNode replacement;
    if (node.left == null) replacement = node.right;
    else if (node.right == null) replacement = node.left;
    else {
        var succParent = node;
        var succ = node.right;
        while (succ.left != null) { succParent = succ; succ = succ.left; }
        if (succParent != node) {
            succParent.left = succ.right; // succ has no left child; its right child takes its place
            succ.right = node.right;
        }
        succ.left = node.left;
        replacement = succ;
    }
    if (parent == null) return replacement;
    if (parent.left == node) parent.left = replacement;
    else parent.right = replacement;
    return root;
}
```

```javascript
// Approach 1: read the in-order sequence, drop key, rebuild a balanced tree. O(n) time and space.
function deleteByRebuild(root, key) {
  const vals = inorderNodes(root).map((n) => n.val).filter((v) => v !== key);
  const build = (lo, hi) => {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    return new TreeNode(vals[mid], build(lo, mid - 1), build(mid + 1, hi));
  };
  return build(0, vals.length - 1);
}

// Approach 2: recursion. For a node with two children, copy in the successor's value (smallest on the right),
// then delete the successor from the right subtree. O(h) time, O(h) stack.
function deleteRecursive(root, key) {
  if (!root) return null;
  if (key < root.val) { root.left = deleteRecursive(root.left, key); return root; }
  if (key > root.val) { root.right = deleteRecursive(root.right, key); return root; }
  if (!root.left) return root.right;
  if (!root.right) return root.left;
  let succ = root.right;
  while (succ.left) succ = succ.left;
  root.val = succ.val;
  root.right = deleteRecursive(root.right, succ.val);
  return root;
}

// Approach 3: loop, no value copy: detach the successor from its spot and put it where the deleted node was.
// O(h) time, O(1) auxiliary space.
function deleteNode(root, key) {
  let parent = null;
  let node = root;
  while (node && node.val !== key) {
    parent = node;
    node = key < node.val ? node.left : node.right;
  }
  if (!node) return root; // key is not in the tree
  let replacement;
  if (!node.left) replacement = node.right;
  else if (!node.right) replacement = node.left;
  else {
    let succParent = node;
    let succ = node.right;
    while (succ.left) { succParent = succ; succ = succ.left; }
    if (succParent !== node) {
      succParent.left = succ.right; // succ has no left child; its right child takes its place
      succ.right = node.right;
    }
    succ.left = node.left;
    replacement = succ;
  }
  if (!parent) return replacement;
  if (parent.left === node) parent.left = replacement;
  else parent.right = replacement;
  return root;
}
```

```php
// Approach 1: read the in-order sequence, drop key, rebuild a balanced tree. O(n) time and space.
function deleteByRebuild(?TreeNode $root, int $key): ?TreeNode {
    $vals = [];
    foreach (inorderNodes($root) as $n) if ($n->val !== $key) $vals[] = $n->val;
    $build = function (int $lo, int $hi) use (&$build, $vals): ?TreeNode {
        if ($lo > $hi) return null;
        $mid = intdiv($lo + $hi, 2);
        return new TreeNode($vals[$mid], $build($lo, $mid - 1), $build($mid + 1, $hi));
    };
    return $build(0, count($vals) - 1);
}

// Approach 2: recursion. For a node with two children, copy in the successor's value (smallest on the right),
// then delete the successor from the right subtree. O(h) time, O(h) stack.
function deleteRecursive(?TreeNode $root, int $key): ?TreeNode {
    if ($root === null) return null;
    if ($key < $root->val) { $root->left = deleteRecursive($root->left, $key); return $root; }
    if ($key > $root->val) { $root->right = deleteRecursive($root->right, $key); return $root; }
    if ($root->left === null) return $root->right;
    if ($root->right === null) return $root->left;
    $succ = $root->right;
    while ($succ->left !== null) $succ = $succ->left;
    $root->val = $succ->val;
    $root->right = deleteRecursive($root->right, $succ->val);
    return $root;
}

// Approach 3: loop, no value copy: detach the successor from its spot and put it where the deleted node was.
// O(h) time, O(1) auxiliary space.
function deleteNode(?TreeNode $root, int $key): ?TreeNode {
    $parent = null;
    $node = $root;
    while ($node !== null && $node->val !== $key) {
        $parent = $node;
        $node = $key < $node->val ? $node->left : $node->right;
    }
    if ($node === null) return $root; // key is not in the tree
    if ($node->left === null) $replacement = $node->right;
    elseif ($node->right === null) $replacement = $node->left;
    else {
        $succParent = $node;
        $succ = $node->right;
        while ($succ->left !== null) { $succParent = $succ; $succ = $succ->left; }
        if ($succParent !== $node) {
            $succParent->left = $succ->right; // succ has no left child; its right child takes its place
            $succ->right = $node->right;
        }
        $succ->left = $node->left;
        $replacement = $succ;
    }
    if ($parent === null) return $replacement;
    if ($parent->left === $node) $parent->left = $replacement;
    else $parent->right = $replacement;
    return $root;
}
```

```rust
// Approach 1: read the in-order sequence, drop key, rebuild a balanced tree. O(n) time and space.
fn delete_by_rebuild(root: Tree, key: i32) -> Tree {
    fn build(vals: &[i32]) -> Tree {
        if vals.is_empty() {
            return None;
        }
        let mid = (vals.len() - 1) / 2;
        let node = new_node(vals[mid]);
        if let Some(n) = &node {
            let mut n = n.borrow_mut();
            n.left = build(&vals[..mid]);
            n.right = build(&vals[mid + 1..]);
        }
        node
    }
    let vals: Vec<i32> = values(&root).into_iter().filter(|&v| v != key).collect();
    build(&vals)
}

// Approach 2: recursion. For a node with two children, copy in the successor's value (smallest on the right),
// then delete the successor from the right subtree. O(h) time, O(h) stack.
fn delete_recursive(root: Tree, key: i32) -> Tree {
    let node = root?;
    {
        let mut n = node.borrow_mut();
        if key < n.val {
            let left = n.left.take();
            n.left = delete_recursive(left, key);
        } else if key > n.val {
            let right = n.right.take();
            n.right = delete_recursive(right, key);
        } else {
            if n.left.is_none() {
                return n.right.take();
            }
            if n.right.is_none() {
                return n.left.take();
            }
            let mut succ = Rc::clone(n.right.as_ref().unwrap());
            loop {
                let next = succ.borrow().left.clone();
                match next {
                    Some(l) => succ = l,
                    None => break,
                }
            }
            let succ_val = succ.borrow().val;
            n.val = succ_val;
            let right = n.right.take();
            n.right = delete_recursive(right, succ_val);
        }
    }
    Some(node)
}

// Approach 3: loop, no value copy: detach the successor from its spot and put it where the deleted node was.
// O(h) time, O(1) auxiliary space.
fn delete_node(root: Tree, key: i32) -> Tree {
    let mut parent: Tree = None;
    let mut cur = root.clone();
    while let Some(node) = cur.clone() {
        let v = node.borrow().val;
        if v == key {
            break;
        }
        cur = if key < v { node.borrow().left.clone() } else { node.borrow().right.clone() };
        parent = Some(node);
    }
    let Some(node) = cur else { return root }; // key is not in the tree
    let (left, right) = {
        let mut n = node.borrow_mut();
        (n.left.take(), n.right.take())
    };
    let replacement = match (left, right) {
        (None, right) => right,
        (left, None) => left,
        (Some(left), Some(right)) => {
            let mut succ_parent: Tree = None;
            let mut succ = Rc::clone(&right);
            loop {
                let next = succ.borrow().left.clone();
                match next {
                    Some(l) => {
                        succ_parent = Some(succ);
                        succ = l;
                    }
                    None => break,
                }
            }
            if let Some(sp) = succ_parent {
                // succ has no left child; its right child takes its place
                let succ_right = succ.borrow_mut().right.take();
                sp.borrow_mut().left = succ_right;
                succ.borrow_mut().right = Some(right);
            }
            succ.borrow_mut().left = Some(left);
            Some(succ)
        }
    };
    let Some(p) = parent else { return replacement };
    let mut p = p.borrow_mut();
    if p.left.as_ref().is_some_and(|x| Rc::ptr_eq(x, &node)) {
        p.left = replacement;
    } else {
        p.right = replacement;
    }
    drop(p);
    root
}
```

```text
9/9 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)* The TypeScript and JavaScript versions also print the two measurement lines above.

## Misconceptions and common traps

- **Lifting one subtree and hanging the other at its end.** The result is still a BST, but the tree grows taller after each deletion.
- **Forgetting the case where the successor is the right child.** Then there is no "successor's parent" below the deleted node. If you still assign `succParent.left = succ.right` with `succParent` being the deleted node, its left subtree gets overwritten. Approach 3 only relinks the successor's parent when that parent differs from the deleted node.
- **Forgetting that the root can change.** Deleting the root must return the replacement, not the old root. Calling the function without using its return value loses the new subtree.
- **Thinking that copying the value is harmless.** The node holding `key` does not leave the tree; its value changes. Any code holding a reference to that node will see a different value. The successor is the node that actually leaves.
- **A Rust-specific trap.** With `Rc<RefCell<TreeNode>>`, you must not hold a `borrow()` of a node while taking `borrow_mut()` of the same node. The code first clones the child's `Rc` into a variable, releases the borrow, and only then steps down or relinks. When checking "is the parent's left child the deleted node", use `Rc::ptr_eq`, not a value comparison.
- **A trap in Go, Java, PHP and JavaScript.** Writing `node = replacement` only changes a local variable. You have to write to `parent.Left`/`parent.left` or `$parent->left`.
- **A Python-specific trap.** The recursive version on a skewed chain deeper than 1,000 frames raises `RecursionError`. Approach 3 does not have this problem.

## Self-check questions

> [!question]- Why does the successor of a two-child node have no left child?
> That left child would be smaller than the successor yet still larger than the node to delete, so it would sit between the two nodes in the in-order sequence. The successor would no longer be the node "right after".

> [!question]- Is using the predecessor instead of the successor correct?
> Yes. The largest node of the left subtree is larger than every other node on the left and smaller than every node on the right. It has no right child, so detaching it is easy too.

> [!question]- When do approach 2 and approach 3 produce different trees?
> By the value at each position, the two trees are the same. They differ in objects: approach 2 keeps the node object that held `key` (with a new value) and drops the successor's object, while approach 3 drops exactly the node object that held `key`.

## References

- [Delete Node in a BST (LeetCode 450)](https://leetcode.com/problems/delete-node-in-a-bst/)
