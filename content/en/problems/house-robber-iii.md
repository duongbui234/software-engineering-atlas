---
title: "House Robber III"
description: "Pick non-adjacent nodes in a binary tree for the largest sum by having each node return a pair: the best total with this node taken and with it skipped."
date: 2026-12-05
tags: [algorithms, neetcode, tree, dynamic-programming]
type: problem
level: intermediate
draft: false
lc: 337
lang: en
sources:
  - https://leetcode.com/problems/house-robber-iii/
  - https://docs.python.org/3/library/sys.html#sys.setrecursionlimit
---

> [!tldr] Quick read
> - Pick a set of nodes in a binary tree so that **no parent is picked together with its child**, maximizing the total value.
> - Trying both choices directly at every node recomputes subtrees again and again. On a 30-node chain that approach makes 7,049,153 calls.
> - Have each node return **a pair**: the best total of its subtree if this node is taken, and if it is skipped. The parent combines its children's pairs in O(1), so the whole tree costs O(n).
> - When a node is skipped, its children are free: take the `max` of each child pair; the child does not have to be taken.

> [!info] Context
> LeetCode 337 belongs to [[en/posts/2026-11-25-neetcode-tree-recursion|station LINK-03: Tree Recursion]] on the **NeetCode Linked Structures line**. At this station a recursive function returns one number upward (a height, a node count). This problem needs two numbers. It is also the tree version of [[en/problems/house-robber|House Robber]] at [[en/posts/2026-11-27-neetcode-linear-dp|station DP-01: One-Dimensional Recurrences]], where the houses stand in a row.

> [!abstract]- Quick glossary for this post (click to open)
> - **Binary tree**: each node has at most two children, left and right. See [[en/concepts/binary-tree|Binary Tree]].
> - **Adjacent** here means a direct parent and child. A grandparent and grandchild are not adjacent.
> - **Post-order**: handle both subtrees first, then the node. See [[en/concepts/post-order-traversal|Post-order Traversal]].
> - **Memoization**: store a computed result so a later call can read it back. See [[en/concepts/memoization|Memoization]].
> - **Tree DP**: each node keeps a small state, computed from its children's states. See [[en/concepts/tree-dp|Tree DP]].

## Picture it first: inviting people along the org chart

A company throws a party with one rule: nobody attends together with their direct manager, because both would feel awkward. Each person brings some "fun points" if invited. To get the most fun in total, the director does not check every combination. Each team lead reports two numbers: "how much fun my team brings if I go" and "if I stay home".

| Everyday life | Concept |
|---|---|
| Each employee and their fun points | A node and its `val` |
| Direct manager | Parent node |
| Never attend with your direct manager | Never pick two adjacent nodes |
| The two numbers a team lead reports | The subtree's `(take, skip)` pair |
| Staff report first, the manager adds up afterwards | [[en/concepts/post-order-traversal\|Post-order]] |
| The director picks the larger number | `max(take, skip)` at the root |

```mermaid
flowchart TB
  A["Employee with no reports<br/>says: go = own points, stay = 0"]
  B["Team lead receives a pair<br/>from each report"]
  C["If I go: my reports stay home<br/>add their 'stay' numbers"]
  D["If I stay: each report chooses<br/>add the larger number of each pair"]
  E["The director picks the larger<br/>number of their own pair"]
  A --> B --> C --> D --> E
```

## The problem: picking non-adjacent nodes in a tree

Given the root of a binary tree with 1 to 10⁴ nodes, each holding an integer value in [0, 10⁴], pick a set of nodes such that no node is picked together with its direct parent, and return the largest possible total. For example, the level-order tree `[3, 4, 5, 1, 3, null, 1]` gives 9: take 4 and 5, skip the root 3.

I used to think comparing the sum of the even levels with the sum of the odd levels was enough. The tree `[4, 1, null, 2, null, 3]` is the chain 4 → 1 → 2 → 3. The even levels give 4 + 2 = 6 and the odd levels give 1 + 3 = 4, but taking 4 and 3 gives 7. Two picked nodes may be two levels apart, and different branches may pick different levels.

## How it works

### Approach 1: try both choices directly

Every node has two options. Taking it forbids both children, so add `val` to the results of the four grandchildren. Skipping it adds the results of the two children. Return the larger one.

This is correct but calls the same subtree many times: a grandchild is called once from its grandparent and once from its parent. On a chain the call count grows like the Fibonacci sequence. The TypeScript version counted 7,049,153 calls for a 30-node chain, against 61 for approach 3.

### Approach 2: memoize by node

Keep the same formula, but store each node's result in a hash map keyed by **the node itself**, not by its value. Each node is computed once, so the time drops to O(n). Memory is O(n) for the map plus O(h) for the call stack, where h is the tree height.

### Approach 3: return a pair

Instead of asking the grandchildren, have each node return a pair `(take, skip)`:
- `take` = `val` + the left child's `skip` + the right child's `skip`: taking the node forces both children to be skipped.
- `skip` = the left child's `max(take, skip)` + the right child's `max(take, skip)`: skipping the node lets each child choose the better option.

An empty node returns `(0, 0)`. The answer is `max(take, skip)` at the root. Each node is visited exactly once in post-order, so the time is O(n), the memory O(h), and no map is needed. This is [[en/concepts/tree-dp|tree DP]]: a node's state is just two numbers, built from its children's states.

For the tree `[3, 4, 5, 1, 3, null, 1]`, the pairs travel from the leaves up to the root like this:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 10, "rankSpacing": 30, "padding": 6}}}%%
flowchart TB
  R["3: take 3+4+1 = 8<br/>skip 4+5 = 9"]
  A["4: take 4<br/>skip 1+3 = 4"]
  B["5: take 5<br/>skip 1"]
  C["1: take 1<br/>skip 0"]
  D["3: take 3<br/>skip 0"]
  E["1: take 1<br/>skip 0"]
  R --- A
  R --- B
  A --- C
  A --- D
  B --- E
```

The root picks `max(8, 9) = 9`. At node 4, `take` and `skip` are equal. The root still uses `max(4, 4)` and never needs to know whether node 4 was picked.

### Approach 4: an explicit stack

The tree can be a chain of 10⁴ nodes, so the recursion goes 10⁴ levels deep. On my machine, approach 3 in TypeScript throws a `RangeError` on the 10,000-node chain with Node 24's default stack, and Python stops at its 1,000-level limit unless the [[en/concepts/recursion-depth-limit|recursion limit]] is raised. The iterative version uses a [[en/concepts/stack|stack]] to list the nodes in pre-order fashion (a parent always comes before its children), then walks that list backwards so each child is computed before its parent. The pair formula stays the same. The time is still O(n), and the memory is O(n) for the list and the pair map.

| Approach | Time | Extra memory | Note |
|---|---|---|---|
| Try both directly | Exponential on a chain | O(h) | Only for cross-checking |
| Memoize by node | O(n) | O(n) + O(h) | The key must be the node, not its value |
| `(take, skip)` pair | O(n) | O(h) | The neatest solution |
| Pair with an explicit stack | O(n) | O(n) | Safe on a 10⁴-node chain |

## Runnable example

[TypeScript](../code/neetcode-house-robber-iii/solution.ts) · [Python](../code/neetcode-house-robber-iii/solution.py) · [Go](../code/neetcode-house-robber-iii/solution.go) · [Java](../code/neetcode-house-robber-iii/solution.java) · [JavaScript](../code/neetcode-house-robber-iii/solution.js) · [PHP](../code/neetcode-house-robber-iii/solution.php) · [Rust](../code/neetcode-house-robber-iii/solution.rs)

Each file runs 8 cases. Five fixed cases check all four approaches, including the "even versus odd levels" example above and the tree `[2, 1, 3, null, 4]`, where `skip` must use the `max` of the child. The sixth case cross-checks the four approaches on 300 random trees of up to 14 nodes. The last two use chains with only left children: a 1,000-node chain for the three fast approaches, and a 10,000-node chain for the explicit-stack version. The Go version also runs approach 3 on the 10,000-node chain, because goroutine stacks grow on demand.

```ts
// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
function robBrute(node: TreeNode | null): number {
  calls++
  if (!node) return 0
  let take = node.val
  if (node.left) take += robBrute(node.left.left) + robBrute(node.left.right)
  if (node.right) take += robBrute(node.right.left) + robBrute(node.right.right)
  const skip = robBrute(node.left) + robBrute(node.right)
  return Math.max(take, skip)
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo chính nút.
function robMemo(root: TreeNode | null): number {
  const memo = new Map<TreeNode, number>()
  const go = (node: TreeNode | null): number => {
    if (!node) return 0
    const cached = memo.get(node)
    if (cached !== undefined) return cached
    let take = node.val
    if (node.left) take += go(node.left.left) + go(node.left.right)
    if (node.right) take += go(node.right.left) + go(node.right.right)
    const best = Math.max(take, go(node.left) + go(node.right))
    memo.set(node, best)
    return best
  }
  return go(root)
}

// Cách 3: mỗi nút trả một cặp [lấy nút này, bỏ nút này], duyệt hậu thứ tự.
function rob(root: TreeNode | null): number {
  const pair = (node: TreeNode | null): [number, number] => {
    calls++
    if (!node) return [0, 0]
    const [lTake, lSkip] = pair(node.left)
    const [rTake, rSkip] = pair(node.right)
    const take = node.val + lSkip + rSkip
    const skip = Math.max(lTake, lSkip) + Math.max(rTake, rSkip)
    return [take, skip]
  }
  return Math.max(...pair(root))
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
function robIterative(root: TreeNode | null): number {
  if (!root) return 0
  const order: TreeNode[] = []
  const stack = [root]
  while (stack.length > 0) {
    const node = stack.pop()!
    order.push(node) // cha luôn đứng trước con trong order
    if (node.left) stack.push(node.left)
    if (node.right) stack.push(node.right)
  }
  const pairs = new Map<TreeNode | null, [number, number]>([[null, [0, 0]]])
  for (let i = order.length - 1; i >= 0; i--) {
    const node = order[i]
    const [lTake, lSkip] = pairs.get(node.left)!
    const [rTake, rSkip] = pairs.get(node.right)!
    pairs.set(node, [node.val + lSkip + rSkip, Math.max(lTake, lSkip) + Math.max(rTake, rSkip)])
  }
  return Math.max(...pairs.get(root)!)
}
```

```python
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
```

```go
// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
func robBrute(node *TreeNode) int {
	if node == nil {
		return 0
	}
	take := node.Val
	if node.Left != nil {
		take += robBrute(node.Left.Left) + robBrute(node.Left.Right)
	}
	if node.Right != nil {
		take += robBrute(node.Right.Left) + robBrute(node.Right.Right)
	}
	return max(take, robBrute(node.Left)+robBrute(node.Right))
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo con trỏ nút.
func robMemo(root *TreeNode) int {
	memo := map[*TreeNode]int{}
	var walk func(*TreeNode) int
	walk = func(node *TreeNode) int {
		if node == nil {
			return 0
		}
		if v, ok := memo[node]; ok {
			return v
		}
		take := node.Val
		if node.Left != nil {
			take += walk(node.Left.Left) + walk(node.Left.Right)
		}
		if node.Right != nil {
			take += walk(node.Right.Left) + walk(node.Right.Right)
		}
		memo[node] = max(take, walk(node.Left)+walk(node.Right))
		return memo[node]
	}
	return walk(root)
}

// Cách 3: mỗi nút trả một cặp (lấy nút này, bỏ nút này), duyệt hậu thứ tự.
func rob(root *TreeNode) int {
	var pair func(*TreeNode) (int, int)
	pair = func(node *TreeNode) (int, int) {
		if node == nil {
			return 0, 0
		}
		lTake, lSkip := pair(node.Left)
		rTake, rSkip := pair(node.Right)
		return node.Val + lSkip + rSkip, max(lTake, lSkip) + max(rTake, rSkip)
	}
	take, skip := pair(root)
	return max(take, skip)
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
func robIterative(root *TreeNode) int {
	if root == nil {
		return 0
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
	pairs := map[*TreeNode][2]int{nil: {0, 0}}
	for i := len(order) - 1; i >= 0; i-- {
		node := order[i]
		l, r := pairs[node.Left], pairs[node.Right]
		pairs[node] = [2]int{node.Val + l[1] + r[1], max(l[0], l[1]) + max(r[0], r[1])}
	}
	return max(pairs[root][0], pairs[root][1])
}
```

```java
// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
static int robBrute(TreeNode node) {
    if (node == null) return 0;
    int take = node.val;
    if (node.left != null) take += robBrute(node.left.left) + robBrute(node.left.right);
    if (node.right != null) take += robBrute(node.right.left) + robBrute(node.right.right);
    return Math.max(take, robBrute(node.left) + robBrute(node.right));
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo chính nút.
static int robMemo(TreeNode root) {
    return memo(root, new IdentityHashMap<>());
}

static int memo(TreeNode node, Map<TreeNode, Integer> seen) {
    if (node == null) return 0;
    Integer cached = seen.get(node);
    if (cached != null) return cached;
    int take = node.val;
    if (node.left != null) take += memo(node.left.left, seen) + memo(node.left.right, seen);
    if (node.right != null) take += memo(node.right.left, seen) + memo(node.right.right, seen);
    int best = Math.max(take, memo(node.left, seen) + memo(node.right, seen));
    seen.put(node, best);
    return best;
}

// Cách 3: mỗi nút trả một cặp {lấy nút này, bỏ nút này}, duyệt hậu thứ tự.
static int rob(TreeNode root) {
    int[] p = pair(root);
    return Math.max(p[0], p[1]);
}

static int[] pair(TreeNode node) {
    if (node == null) return new int[] {0, 0};
    int[] l = pair(node.left), r = pair(node.right);
    return new int[] {node.val + l[1] + r[1], Math.max(l[0], l[1]) + Math.max(r[0], r[1])};
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
static int robIterative(TreeNode root) {
    if (root == null) return 0;
    var order = new ArrayList<TreeNode>();
    var stack = new ArrayDeque<TreeNode>();
    stack.push(root);
    while (!stack.isEmpty()) {
        var node = stack.pop();
        order.add(node); // cha luôn đứng trước con trong order
        if (node.left != null) stack.push(node.left);
        if (node.right != null) stack.push(node.right);
    }
    var pairs = new HashMap<TreeNode, int[]>();
    pairs.put(null, new int[] {0, 0});
    for (int i = order.size() - 1; i >= 0; i--) {
        var node = order.get(i);
        int[] l = pairs.get(node.left), r = pairs.get(node.right);
        pairs.put(node, new int[] {node.val + l[1] + r[1], Math.max(l[0], l[1]) + Math.max(r[0], r[1])});
    }
    int[] p = pairs.get(root);
    return Math.max(p[0], p[1]);
}
```

```javascript
// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
function robBrute(node) {
  if (!node) return 0
  let take = node.val
  if (node.left) take += robBrute(node.left.left) + robBrute(node.left.right)
  if (node.right) take += robBrute(node.right.left) + robBrute(node.right.right)
  return Math.max(take, robBrute(node.left) + robBrute(node.right))
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo chính nút.
function robMemo(root) {
  const memo = new Map()
  const go = (node) => {
    if (!node) return 0
    if (memo.has(node)) return memo.get(node)
    let take = node.val
    if (node.left) take += go(node.left.left) + go(node.left.right)
    if (node.right) take += go(node.right.left) + go(node.right.right)
    const best = Math.max(take, go(node.left) + go(node.right))
    memo.set(node, best)
    return best
  }
  return go(root)
}

// Cách 3: mỗi nút trả một cặp [lấy nút này, bỏ nút này], duyệt hậu thứ tự.
function rob(root) {
  const pair = (node) => {
    if (!node) return [0, 0]
    const [lTake, lSkip] = pair(node.left)
    const [rTake, rSkip] = pair(node.right)
    return [node.val + lSkip + rSkip, Math.max(lTake, lSkip) + Math.max(rTake, rSkip)]
  }
  return Math.max(...pair(root))
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
function robIterative(root) {
  if (!root) return 0
  const order = []
  const stack = [root]
  while (stack.length > 0) {
    const node = stack.pop()
    order.push(node) // cha luôn đứng trước con trong order
    if (node.left) stack.push(node.left)
    if (node.right) stack.push(node.right)
  }
  const pairs = new Map([[null, [0, 0]]])
  for (let i = order.length - 1; i >= 0; i--) {
    const node = order[i]
    const [lTake, lSkip] = pairs.get(node.left)
    const [rTake, rSkip] = pairs.get(node.right)
    pairs.set(node, [node.val + lSkip + rSkip, Math.max(lTake, lSkip) + Math.max(rTake, rSkip)])
  }
  return Math.max(...pairs.get(root))
}
```

```php
// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
function robBrute(?TreeNode $node): int {
    if ($node === null) return 0;
    $take = $node->val;
    if ($node->left) $take += robBrute($node->left->left) + robBrute($node->left->right);
    if ($node->right) $take += robBrute($node->right->left) + robBrute($node->right->right);
    return max($take, robBrute($node->left) + robBrute($node->right));
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo chính nút (spl_object_id).
function robMemo(?TreeNode $root): int {
    $memo = [];
    $go = function (?TreeNode $node) use (&$go, &$memo): int {
        if ($node === null) return 0;
        $id = spl_object_id($node);
        if (isset($memo[$id])) return $memo[$id];
        $take = $node->val;
        if ($node->left) $take += $go($node->left->left) + $go($node->left->right);
        if ($node->right) $take += $go($node->right->left) + $go($node->right->right);
        return $memo[$id] = max($take, $go($node->left) + $go($node->right));
    };
    return $go($root);
}

// Cách 3: mỗi nút trả một cặp [lấy nút này, bỏ nút này], duyệt hậu thứ tự.
function robPair(?TreeNode $node): array {
    if ($node === null) return [0, 0];
    [$lTake, $lSkip] = robPair($node->left);
    [$rTake, $rSkip] = robPair($node->right);
    return [$node->val + $lSkip + $rSkip, max($lTake, $lSkip) + max($rTake, $rSkip)];
}

function rob(?TreeNode $root): int {
    return max(robPair($root));
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
function robIterative(?TreeNode $root): int {
    if ($root === null) return 0;
    $order = [];
    $stack = [$root];
    while ($stack) {
        $node = array_pop($stack);
        $order[] = $node; // cha luôn đứng trước con trong order
        if ($node->left) $stack[] = $node->left;
        if ($node->right) $stack[] = $node->right;
    }
    $pairs = [];
    for ($i = count($order) - 1; $i >= 0; $i--) {
        $node = $order[$i];
        [$lTake, $lSkip] = $node->left === null ? [0, 0] : $pairs[spl_object_id($node->left)];
        [$rTake, $rSkip] = $node->right === null ? [0, 0] : $pairs[spl_object_id($node->right)];
        $pairs[spl_object_id($node)] = [$node->val + $lSkip + $rSkip, max($lTake, $lSkip) + max($rTake, $rSkip)];
    }
    return max($pairs[spl_object_id($root)]);
}
```

```rust
fn children(node: &Node) -> (Node, Node) {
    match node {
        Some(n) => (n.borrow().left.clone(), n.borrow().right.clone()),
        None => (None, None),
    }
}

// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
fn rob_brute(node: &Node) -> i32 {
    let Some(n) = node else { return 0 };
    let (left, right) = children(node);
    let mut take = n.borrow().val;
    for child in [&left, &right] {
        let (a, b) = children(child);
        take += rob_brute(&a) + rob_brute(&b);
    }
    take.max(rob_brute(&left) + rob_brute(&right))
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo địa chỉ nút.
fn rob_memo(root: &Node) -> i32 {
    fn go(node: &Node, memo: &mut HashMap<*const RefCell<TreeNode>, i32>) -> i32 {
        let Some(n) = node else { return 0 };
        let key = Rc::as_ptr(n);
        if let Some(&v) = memo.get(&key) {
            return v;
        }
        let (left, right) = children(node);
        let mut take = n.borrow().val;
        for child in [&left, &right] {
            let (a, b) = children(child);
            take += go(&a, memo) + go(&b, memo);
        }
        let best = take.max(go(&left, memo) + go(&right, memo));
        memo.insert(key, best);
        best
    }
    go(root, &mut HashMap::new())
}

// Cách 3: mỗi nút trả một cặp (lấy nút này, bỏ nút này), duyệt hậu thứ tự.
fn rob(root: &Node) -> i32 {
    fn pair(node: &Node) -> (i32, i32) {
        let Some(n) = node else { return (0, 0) };
        let n = n.borrow();
        let (l_take, l_skip) = pair(&n.left);
        let (r_take, r_skip) = pair(&n.right);
        (n.val + l_skip + r_skip, l_take.max(l_skip) + r_take.max(r_skip))
    }
    let (take, skip) = pair(root);
    take.max(skip)
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
fn rob_iterative(root: &Node) -> i32 {
    let Some(root) = root else { return 0 };
    let mut order = Vec::new();
    let mut stack = vec![root.clone()];
    while let Some(node) = stack.pop() {
        let n = node.borrow();
        stack.extend(n.left.clone());
        stack.extend(n.right.clone());
        drop(n);
        order.push(node); // cha luôn đứng trước con trong order
    }
    let mut pairs: HashMap<*const RefCell<TreeNode>, (i32, i32)> = HashMap::new();
    let get = |pairs: &HashMap<_, (i32, i32)>, child: &Node| match child {
        Some(c) => pairs[&Rc::as_ptr(c)],
        None => (0, 0),
    };
    for node in order.iter().rev() {
        let n = node.borrow();
        let (l_take, l_skip) = get(&pairs, &n.left);
        let (r_take, r_skip) = get(&pairs, &n.right);
        pairs.insert(Rc::as_ptr(node), (n.val + l_skip + r_skip, l_take.max(l_skip) + r_take.max(r_skip)));
    }
    let (take, skip) = pairs[&Rc::as_ptr(root)];
    take.max(skip)
}
```

```text
8/8 cases passed
30-node chain: brute force 7049153 calls (30.3 ms), pair 61 calls (0.01 ms), same answer true
```

*(Output labels translated; the files themselves print Vietnamese.)*

The other six files print the first line. The second line comes only from the TypeScript version: the call counts include calls on empty nodes.

## Misconceptions and common traps

- **Comparing even levels with odd levels.** Two picked nodes can be several levels apart, and each branch chooses on its own. The chain 4 → 1 → 2 → 3 gives 7, while comparing levels only gets 6.
- **Skipping a node forces taking its children.** `skip` must use the `max` of each child pair, not the child's `take`. For `[2, 1, 3, null, 4]`, writing `skip = lTake + rTake` gives 6 instead of 7, because it forces node 1 when the grandchild 4 is the better pick.
- **Greedy by the largest value.** Taking the largest node first and excluding its neighbours can block two smaller nodes whose sum is larger.
- **Memoizing by value.** Two nodes with the same value have different subtrees. The map key must be the node itself: a `Map` keyed by object in JS, `IdentityHashMap` in Java, `spl_object_id` in PHP, `Rc::as_ptr` in Rust.
- **Stack overflow.** Python stops at 1,000 levels by default, so the Python file calls `sys.setrecursionlimit(4_000)` for the 1,000-node chain. Approach 3 on Node throws a `RangeError` on the 10,000-node chain. When the tree may lean entirely to one side, use the explicit-stack version.
- **Rust and `RefCell`.** LeetCode uses `Option<Rc<RefCell<TreeNode>>>`. Holding a `borrow()` while calling `borrow_mut()` on the same node panics, so the iterative version drops its `borrow` before pushing the node onto the list.

## Self-check questions

> [!question]- Why does `take` add the children's `skip`, while `skip` adds the children's `max`?
> Taking the node forbids taking its children, so only the children's totals with the child skipped are allowed. Skipping the node puts no constraint on the children, so each child picks its larger number.

> [!question]- Approaches 2 and 3 are both O(n). What does approach 3 gain?
> Approach 3 needs no hash map, so its extra memory is just the O(h) call stack. Each node is also called only once, with no map lookups from both its grandparent and its parent.

> [!question]- Does returning `(0, 0)` for an empty node go wrong when every value is 0?
> No. The answer is then 0, which really is the largest total. Values are non-negative, so picking nothing is never better than picking a node.

## References

- [House Robber III (LeetCode 337)](https://leetcode.com/problems/house-robber-iii/)
- [Python `sys.setrecursionlimit`](https://docs.python.org/3/library/sys.html#sys.setrecursionlimit)
