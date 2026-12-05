---
title: "Construct Quad Tree"
description: "Build a quadtree from a 0/1 grid by splitting square regions into four, checking uniform regions with a 2D prefix sum or merging four leaves bottom-up."
date: 2026-12-05
tags: [algorithms, neetcode, tree, recursion]
type: problem
level: intermediate
draft: false
lc: 427
lang: en
sources:
  - https://leetcode.com/problems/construct-quad-tree/
  - https://en.wikipedia.org/wiki/Quadtree
  - https://en.wikipedia.org/wiki/Summed-area_table
---

> [!tldr] Quick read
> - A square region of the grid whose cells all hold the same value becomes a **leaf**. A mixed region becomes an **internal node** with four children: top left, top right, bottom left, bottom right. That is a [[en/concepts/quadtree|quadtree]].
> - The direct way scans the whole region on every call: O(n² log n).
> - Two O(n²) ways: count the 1 cells of a region in O(1) with a 2D [[en/concepts/prefix-sum|prefix sum]], or build the four children first and merge them if all four are leaves with the same value.
> - When merging bottom-up, check `isLeaf` too: internal nodes also carry an arbitrary `val`.

> [!info] Context
> LeetCode 427 belongs to [[en/posts/2026-11-26-neetcode-tree-reconstruction|station LINK-06: Building and Serializing Trees]] on the **NeetCode Linked Structures line**. The other problems on the station build binary trees from two traversals. This one builds a tree from a grid: each call takes a region and splits it evenly among four child calls instead of two.

> [!abstract]- Quick glossary for this post (click to open)
> - An **n×n grid** is a two-dimensional array of n rows and n columns, each cell 0 or 1. Here n is a power of 2.
> - A **quadrant** is one of the four squares of side n/2 you get by cutting a square region along its two midlines.
> - A **leaf** is a node with no children. Here a leaf stands for a whole region with one value.
> - A **2D prefix sum** is a table `S` where `S[i][j]` is the sum of the cells in rows below i and columns below j. From it, the sum of any rectangle takes four lookups added and subtracted.
> - **Recursion** is a function calling itself on a smaller part of the problem. See [[en/concepts/recursion-depth-limit|recursion depth limit]].

## Picture it first: cutting a map sheet into quarters

I need to print a square map that shows only sea and land. A sheet that is all sea or all land is printed in one colour and marked "single colour". A mixed sheet is cut into four smaller sheets, and each is handled the same way. The smallest sheet is one cell, which is always a single colour.

| Everyday life | Concept |
|---|---|
| A square map sheet | the `size × size` region starting at `(r, c)` |
| A single-colour sheet, printed as is | a leaf, `isLeaf = true`, `val` is the colour |
| A mixed sheet, cut into four | an internal node with `topLeft`, `topRight`, `bottomLeft`, `bottomRight` |
| An index that pre-counts land cells from the top-left corner | 2D prefix sum |
| Four child sheets of one colour glued back into one sheet | bottom-up merge |

In the 4×4 grid below, the top-left quadrant is all 0, both bottom quadrants are all 1, and the top-right quadrant is mixed, so it has to be split again:

```text
0 0 | 1 0
0 0 | 0 1
----+----
1 1 | 1 1
1 1 | 1 1
```

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  R["4×4 root<br/>mixed"]
  TL["top<br/>left<br/>leaf 0"]
  TR["top<br/>right<br/>mixed"]
  BL["bottom<br/>left<br/>leaf 1"]
  BR["bottom<br/>right<br/>leaf 1"]
  R --> TL
  R --> TR
  R --> BL
  R --> BR
  T1["leaf 1"]
  T2["leaf 0"]
  T3["leaf 0"]
  T4["leaf 1"]
  TR --> T1
  TR --> T2
  TR --> T3
  TR --> T4
```

## The problem: one grid, one four-way tree

Given an n×n grid of 0s and 1s with n = 2ˣ and 0 ≤ x ≤ 6, so n runs from 1 to 64, return the root of the quadtree that represents the grid. Each node has `val` (a boolean), `isLeaf` and four children. If the whole region holds one value, the node is a leaf whose `val` is that value, with four empty children. Otherwise the node has `isLeaf = false`, any `val`, and four children for the four quadrants, in exactly this order: top left, top right, bottom left, bottom right. The original problem is [LeetCode 427](https://leetcode.com/problems/construct-quad-tree/).

At first I meant to walk the grid cell by cell and insert into the tree, like a binary search tree. It turns out the tree's shape is fully decided by the grid, so building top-down by region is much more natural. The remaining question is how cheaply you can check "is this region a single colour".

## How it works

All three approaches share a function `build(r, c, size)` for the region with top-left corner `(r, c)` and side `size`. The four children are `(r, c)`, `(r, c + h)`, `(r + h, c)` and `(r + h, c + h)`, with `h = size / 2`.

### Approach 1: scan the whole region

Compare every cell of the region with the first one. If all match, return a leaf. If any differs, split into four and recurse. At each recursion level the regions do not overlap, so the cells scanned in one level total at most n². There are log₂ n + 1 levels, so the worst case is O(n² log n) time. The stack is O(log n) deep, at most 7 levels for n = 64.

### Approach 2: a 2D prefix sum

Build a table `S` of size (n + 1) × (n + 1) once:

```text
S[i+1][j+1] = grid[i][j] + S[i][j+1] + S[i+1][j] - S[i][j]
```

The number of 1 cells in a region is `S[r+size][c+size] - S[r][c+size] - S[r+size][c] + S[r][c]`. If it is 0, the region is all 0. If it equals `size²`, the region is all 1. Anything else is mixed. Each call costs O(1). A quadtree over n² cells has at most (4n² − 1) / 3 nodes, so the total time is O(n²) for both the table and the tree, with O(n²) extra memory for the table.

### Approach 3: merge bottom-up

Go down to single cells (a 1×1 region is always a leaf), and on the way back up look at the four children just built. If all four are leaves with the same `val`, replace them with a single leaf. Otherwise create an internal node holding the four children. Each cell is read exactly once and there are (4n² − 1) / 3 calls, so time is O(n²) with no extra table. In exchange, this approach creates and then discards many temporary leaves.

| Approach | Time | Extra memory (besides the result tree) |
|---|---|---|
| Scan the whole region | O(n² log n) | O(log n) stack |
| 2D prefix sum | O(n²) | O(n²) for the table |
| Bottom-up merge | O(n²) | O(log n) stack, plus temporary leaves |

With n ≤ 64 the grid has at most 4,096 cells, so all three run instantly. The difference only matters when you take the idea to large images, for example image compression or partitioning space in a game.

## Runnable example

[TypeScript](../code/neetcode-construct-quad-tree/solution.ts) · [Python](../code/neetcode-construct-quad-tree/solution.py) · [Go](../code/neetcode-construct-quad-tree/solution.go) · [Java](../code/neetcode-construct-quad-tree/solution.java) · [JavaScript](../code/neetcode-construct-quad-tree/solution.js) · [PHP](../code/neetcode-construct-quad-tree/solution.php)

LeetCode has no Rust template for this problem, so the page has six languages. Each file runs all three approaches on six cases and compares trees as a string: a leaf writes `1` or `0`, an internal node writes its four children in parentheses. The five hand-written cases are a 1×1 grid, a 2×2 checkerboard, an all-zero grid, one corner of a different colour, and the 4×4 example above (`(0(1001)11)`). The sixth case builds a 64×64 grid from random 8×8 blocks (MINSTD, seed 42). All three approaches must produce the same tree, and the tree must contain no internal node with four leaves of the same value. The output `6/6 ca đúng` means "6/6 cases correct".

```ts
// Approach 1: top-down, scan the whole region to see whether it is uniform. O(n² log n).
function constructNaive(grid: number[][]): QuadNode {
  function build(r: number, c: number, size: number): QuadNode {
    const first = grid[r][c]
    let uniform = true
    for (let i = r; i < r + size && uniform; i++) {
      for (let j = c; j < c + size; j++) {
        if (grid[i][j] !== first) {
          uniform = false
          break
        }
      }
    }
    if (uniform) return new QuadNode(first === 1, true)
    const h = size / 2
    return new QuadNode(true, false,
      build(r, c, h), build(r, c + h, h), build(r + h, c, h), build(r + h, c + h, h))
  }
  return build(0, 0, grid.length)
}

// Approach 2: a 2D prefix sum answers "how many 1 cells are in this region" in O(1). O(n²).
function constructPrefix(grid: number[][]): QuadNode {
  const n = grid.length
  const sum = Array.from({ length: n + 1 }, () => new Array<number>(n + 1).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      sum[i + 1][j + 1] = grid[i][j] + sum[i][j + 1] + sum[i + 1][j] - sum[i][j]
    }
  }
  function build(r: number, c: number, size: number): QuadNode {
    const ones = sum[r + size][c + size] - sum[r][c + size] - sum[r + size][c] + sum[r][c]
    if (ones === 0 || ones === size * size) return new QuadNode(ones > 0, true)
    const h = size / 2
    return new QuadNode(true, false,
      build(r, c, h), build(r, c + h, h), build(r + h, c, h), build(r + h, c + h, h))
  }
  return build(0, 0, n)
}

// Approach 3: bottom-up, build the four children first, then merge if all four are leaves of the same colour. O(n²).
function construct(grid: number[][]): QuadNode {
  function build(r: number, c: number, size: number): QuadNode {
    if (size === 1) return new QuadNode(grid[r][c] === 1, true)
    const h = size / 2
    const kids = [build(r, c, h), build(r, c + h, h), build(r + h, c, h), build(r + h, c + h, h)]
    if (kids.every((k) => k.isLeaf && k.val === kids[0].val)) return new QuadNode(kids[0].val, true)
    return new QuadNode(true, false, ...kids)
  }
  return build(0, 0, grid.length)
}
```

```python
# Approach 1: top-down, scan the whole region to see whether it is uniform. O(n² log n).
def construct_naive(grid):
    def build(r, c, size):
        first = grid[r][c]
        if all(grid[i][j] == first for i in range(r, r + size) for j in range(c, c + size)):
            return Node(first == 1, True)
        h = size // 2
        return Node(True, False, build(r, c, h), build(r, c + h, h),
                    build(r + h, c, h), build(r + h, c + h, h))
    return build(0, 0, len(grid))


# Approach 2: a 2D prefix sum answers "how many 1 cells are in this region" in O(1). O(n²).
def construct_prefix(grid):
    n = len(grid)
    s = [[0] * (n + 1) for _ in range(n + 1)]
    for i in range(n):
        for j in range(n):
            s[i + 1][j + 1] = grid[i][j] + s[i][j + 1] + s[i + 1][j] - s[i][j]

    def build(r, c, size):
        ones = s[r + size][c + size] - s[r][c + size] - s[r + size][c] + s[r][c]
        if ones == 0 or ones == size * size:
            return Node(ones > 0, True)
        h = size // 2
        return Node(True, False, build(r, c, h), build(r, c + h, h),
                    build(r + h, c, h), build(r + h, c + h, h))
    return build(0, 0, n)


# Approach 3: bottom-up, build the four children first, then merge if all four are leaves of the same colour. O(n²).
def construct(grid):
    def build(r, c, size):
        if size == 1:
            return Node(grid[r][c] == 1, True)
        h = size // 2
        kids = [build(r, c, h), build(r, c + h, h), build(r + h, c, h), build(r + h, c + h, h)]
        if all(k.isLeaf and k.val == kids[0].val for k in kids):
            return Node(kids[0].val, True)
        return Node(True, False, *kids)
    return build(0, 0, len(grid))
```

```go
// Approach 1: top-down, scan the whole region to see whether it is uniform. O(n² log n).
func constructNaive(grid [][]int) *Node {
	var build func(r, c, size int) *Node
	build = func(r, c, size int) *Node {
		first := grid[r][c]
		uniform := true
		for i := r; i < r+size && uniform; i++ {
			for j := c; j < c+size; j++ {
				if grid[i][j] != first {
					uniform = false
					break
				}
			}
		}
		if uniform {
			return &Node{Val: first == 1, IsLeaf: true}
		}
		h := size / 2
		return &Node{true, false, build(r, c, h), build(r, c+h, h), build(r+h, c, h), build(r+h, c+h, h)}
	}
	return build(0, 0, len(grid))
}

// Approach 2: a 2D prefix sum answers "how many 1 cells are in this region" in O(1). O(n²).
func constructPrefix(grid [][]int) *Node {
	n := len(grid)
	sum := make([][]int, n+1)
	for i := range sum {
		sum[i] = make([]int, n+1)
	}
	for i := 0; i < n; i++ {
		for j := 0; j < n; j++ {
			sum[i+1][j+1] = grid[i][j] + sum[i][j+1] + sum[i+1][j] - sum[i][j]
		}
	}
	var build func(r, c, size int) *Node
	build = func(r, c, size int) *Node {
		ones := sum[r+size][c+size] - sum[r][c+size] - sum[r+size][c] + sum[r][c]
		if ones == 0 || ones == size*size {
			return &Node{Val: ones > 0, IsLeaf: true}
		}
		h := size / 2
		return &Node{true, false, build(r, c, h), build(r, c+h, h), build(r+h, c, h), build(r+h, c+h, h)}
	}
	return build(0, 0, n)
}

// Approach 3: bottom-up, build the four children first, then merge if all four are leaves of the same colour. O(n²).
func construct(grid [][]int) *Node {
	var build func(r, c, size int) *Node
	build = func(r, c, size int) *Node {
		if size == 1 {
			return &Node{Val: grid[r][c] == 1, IsLeaf: true}
		}
		h := size / 2
		tl, tr, bl, br := build(r, c, h), build(r, c+h, h), build(r+h, c, h), build(r+h, c+h, h)
		if tl.IsLeaf && tr.IsLeaf && bl.IsLeaf && br.IsLeaf &&
			tl.Val == tr.Val && tl.Val == bl.Val && tl.Val == br.Val {
			return &Node{Val: tl.Val, IsLeaf: true}
		}
		return &Node{true, false, tl, tr, bl, br}
	}
	return build(0, 0, len(grid))
}
```

```java
// Approach 1: top-down, scan the whole region to see whether it is uniform. O(n² log n).
static Node constructNaive(int[][] grid) { return naive(grid, 0, 0, grid.length); }

static Node naive(int[][] grid, int r, int c, int size) {
    int first = grid[r][c];
    boolean uniform = true;
    for (int i = r; i < r + size && uniform; i++) {
        for (int j = c; j < c + size; j++) {
            if (grid[i][j] != first) { uniform = false; break; }
        }
    }
    if (uniform) return new Node(first == 1, true);
    int h = size / 2;
    return new Node(true, false, naive(grid, r, c, h), naive(grid, r, c + h, h),
            naive(grid, r + h, c, h), naive(grid, r + h, c + h, h));
}

// Approach 2: a 2D prefix sum answers "how many 1 cells are in this region" in O(1). O(n²).
static Node constructPrefix(int[][] grid) {
    int n = grid.length;
    int[][] sum = new int[n + 1][n + 1];
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            sum[i + 1][j + 1] = grid[i][j] + sum[i][j + 1] + sum[i + 1][j] - sum[i][j];
        }
    }
    return prefix(sum, 0, 0, n);
}

static Node prefix(int[][] sum, int r, int c, int size) {
    int ones = sum[r + size][c + size] - sum[r][c + size] - sum[r + size][c] + sum[r][c];
    if (ones == 0 || ones == size * size) return new Node(ones > 0, true);
    int h = size / 2;
    return new Node(true, false, prefix(sum, r, c, h), prefix(sum, r, c + h, h),
            prefix(sum, r + h, c, h), prefix(sum, r + h, c + h, h));
}

// Approach 3: bottom-up, build the four children first, then merge if all four are leaves of the same colour. O(n²).
static Node construct(int[][] grid) { return merge(grid, 0, 0, grid.length); }

static Node merge(int[][] grid, int r, int c, int size) {
    if (size == 1) return new Node(grid[r][c] == 1, true);
    int h = size / 2;
    Node tl = merge(grid, r, c, h), tr = merge(grid, r, c + h, h);
    Node bl = merge(grid, r + h, c, h), br = merge(grid, r + h, c + h, h);
    if (tl.isLeaf && tr.isLeaf && bl.isLeaf && br.isLeaf
            && tl.val == tr.val && tl.val == bl.val && tl.val == br.val) {
        return new Node(tl.val, true);
    }
    return new Node(true, false, tl, tr, bl, br);
}
```

```javascript
// Approach 1: top-down, scan the whole region to see whether it is uniform. O(n² log n).
function constructNaive(grid) {
  function build(r, c, size) {
    const first = grid[r][c]
    let uniform = true
    for (let i = r; i < r + size && uniform; i++) {
      for (let j = c; j < c + size; j++) {
        if (grid[i][j] !== first) {
          uniform = false
          break
        }
      }
    }
    if (uniform) return new QuadNode(first === 1, true)
    const h = size / 2
    return new QuadNode(true, false,
      build(r, c, h), build(r, c + h, h), build(r + h, c, h), build(r + h, c + h, h))
  }
  return build(0, 0, grid.length)
}

// Approach 2: a 2D prefix sum answers "how many 1 cells are in this region" in O(1). O(n²).
function constructPrefix(grid) {
  const n = grid.length
  const sum = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      sum[i + 1][j + 1] = grid[i][j] + sum[i][j + 1] + sum[i + 1][j] - sum[i][j]
    }
  }
  function build(r, c, size) {
    const ones = sum[r + size][c + size] - sum[r][c + size] - sum[r + size][c] + sum[r][c]
    if (ones === 0 || ones === size * size) return new QuadNode(ones > 0, true)
    const h = size / 2
    return new QuadNode(true, false,
      build(r, c, h), build(r, c + h, h), build(r + h, c, h), build(r + h, c + h, h))
  }
  return build(0, 0, n)
}

// Approach 3: bottom-up, build the four children first, then merge if all four are leaves of the same colour. O(n²).
function construct(grid) {
  function build(r, c, size) {
    if (size === 1) return new QuadNode(grid[r][c] === 1, true)
    const h = size / 2
    const kids = [build(r, c, h), build(r, c + h, h), build(r + h, c, h), build(r + h, c + h, h)]
    if (kids.every((k) => k.isLeaf && k.val === kids[0].val)) return new QuadNode(kids[0].val, true)
    return new QuadNode(true, false, ...kids)
  }
  return build(0, 0, grid.length)
}
```

```php
// Approach 1: top-down, scan the whole region to see whether it is uniform. O(n² log n).
function constructNaive(array $grid): Node {
    $build = function (int $r, int $c, int $size) use (&$build, $grid): Node {
        $first = $grid[$r][$c];
        for ($i = $r; $i < $r + $size; $i++) {
            for ($j = $c; $j < $c + $size; $j++) {
                if ($grid[$i][$j] !== $first) {
                    $h = intdiv($size, 2);
                    return new Node(true, false, $build($r, $c, $h), $build($r, $c + $h, $h),
                        $build($r + $h, $c, $h), $build($r + $h, $c + $h, $h));
                }
            }
        }
        return new Node($first === 1, true);
    };
    return $build(0, 0, count($grid));
}

// Approach 2: a 2D prefix sum answers "how many 1 cells are in this region" in O(1). O(n²).
function constructPrefix(array $grid): Node {
    $n = count($grid);
    $sum = array_fill(0, $n + 1, array_fill(0, $n + 1, 0));
    for ($i = 0; $i < $n; $i++) {
        for ($j = 0; $j < $n; $j++) {
            $sum[$i + 1][$j + 1] = $grid[$i][$j] + $sum[$i][$j + 1] + $sum[$i + 1][$j] - $sum[$i][$j];
        }
    }
    $build = function (int $r, int $c, int $size) use (&$build, $sum): Node {
        $ones = $sum[$r + $size][$c + $size] - $sum[$r][$c + $size] - $sum[$r + $size][$c] + $sum[$r][$c];
        if ($ones === 0 || $ones === $size * $size) return new Node($ones > 0, true);
        $h = intdiv($size, 2);
        return new Node(true, false, $build($r, $c, $h), $build($r, $c + $h, $h),
            $build($r + $h, $c, $h), $build($r + $h, $c + $h, $h));
    };
    return $build(0, 0, $n);
}

// Approach 3: bottom-up, build the four children first, then merge if all four are leaves of the same colour. O(n²).
function construct(array $grid): Node {
    $build = function (int $r, int $c, int $size) use (&$build, $grid): Node {
        if ($size === 1) return new Node($grid[$r][$c] === 1, true);
        $h = intdiv($size, 2);
        $kids = [$build($r, $c, $h), $build($r, $c + $h, $h), $build($r + $h, $c, $h), $build($r + $h, $c + $h, $h)];
        foreach ($kids as $k) {
            if (!$k->isLeaf || $k->val !== $kids[0]->val) return new Node(true, false, ...$kids);
        }
        return new Node($kids[0]->val, true);
    };
    return $build(0, 0, count($grid));
}
```

```text
6/6 ca đúng
```

All six files (TypeScript, Python, Go, Java, JavaScript, PHP) print `6/6 ca đúng`.

## Misconceptions and common traps

- **Merging four children on `val` alone.** Internal nodes also have a `val`, and the versions here set it to `true`. Comparing only `val` would merge four internal nodes into a wrong leaf of 1. Check `isLeaf` on all four children first.
- **Swapping the children.** The correct order is top left, top right, bottom left, bottom right. Swapping top right and bottom left gives the tree of the transposed grid, and the 4×4 example above becomes `(01(1001)1)`.
- **Thinking an internal node's `val` must be a specific value.** The problem allows `true` or `false`. The judge only reads `val` on leaves.
- **Forgetting that n can be 1.** A 1×1 grid returns a leaf right away; all three approaches handle it without a special branch.
- **Getting the prefix table wrong.** The 2D formula subtracts `S[i][j]` once because that corner was added twice. A (n + 1) × (n + 1) table with row and column 0 set to 0 avoids edge checks.
- **Python:** halving must use `size // 2`. `size / 2` gives a float, and indexing with it raises an error.
- **Go:** `&Node{true, false, …}` assigns fields by position. Reordering the struct's fields breaks this silently, so the leaves use the named form `&Node{Val: …, IsLeaf: true}`.
- **Java:** LeetCode's `Node` template already has a two-argument constructor `(val, isLeaf)`. Using it for leaves leaves the four children `null`, as the problem wants. `val` is a `boolean`, so write `grid[r][c] == 1` instead of passing the number.
- **PHP:** a recursive closure must capture itself by reference, `use (&$build)`. With `use ($build)` the variable has no value yet when the closure is created. Halving uses `intdiv` to keep an `int`.
- **Rust:** LeetCode offers no Rust template for this problem, so the page has no Rust version.

## Self-check questions

> [!question]- Why does scanning the whole region cost O(n² log n) and not O(n⁴)?
> At each recursion level the regions examined do not overlap, so the cells scanned in one level total at most n². There are log₂ n + 1 levels.

> [!question]- With the prefix table, how do you know a region is all 1?
> The number of 1 cells in the region equals `size²`, the number of cells in the region.

> [!question]- What tree does the 2×2 grid `[[1,1],[1,0]]` give?
> One internal node with four leaves: 1, 1, 1, 0. The page's test string writes it as `(1110)`.

> [!question]- When merging bottom-up, why can't four internal nodes with the same `val` be merged?
> An internal node's `val` is arbitrary. Four internal nodes mean four mixed child regions, so the large region is mixed as well.

## References

- [Construct Quad Tree (LeetCode 427)](https://leetcode.com/problems/construct-quad-tree/)
- [Quadtree (Wikipedia)](https://en.wikipedia.org/wiki/Quadtree)
- [Summed-area table (Wikipedia)](https://en.wikipedia.org/wiki/Summed-area_table)
