---
title: "Construct Quad Tree"
description: "Dựng cây tứ phân từ lưới 0/1 bằng cách chia vùng vuông làm bốn, kiểm vùng đồng màu bằng tổng tiền tố 2D hoặc gộp bốn lá từ dưới lên."
date: 2026-12-05
tags: [algorithms, neetcode, tree, recursion]
type: problem
level: intermediate
draft: false
lc: 427
sources:
  - https://leetcode.com/problems/construct-quad-tree/
  - https://en.wikipedia.org/wiki/Quadtree
  - https://en.wikipedia.org/wiki/Summed-area_table
---

> [!tldr] Đọc nhanh
> - Một vùng vuông của lưới mà mọi ô cùng giá trị thành **lá**. Vùng lẫn lộn thành **nút trong** có bốn con: trên trái, trên phải, dưới trái, dưới phải. Đó là một [[concepts/quadtree|cây tứ phân]].
> - Cách thẳng quét cả vùng ở mỗi lần gọi: O(n² log n).
> - Hai cách O(n²): đếm số ô 1 của một vùng trong O(1) bằng [[concepts/prefix-sum|tổng tiền tố]] 2D, hoặc dựng bốn con trước rồi gộp lại nếu cả bốn là lá cùng giá trị.
> - Khi gộp từ dưới lên, phải kiểm cả `isLeaf`: nút trong cũng mang một `val` tùy ý.

> [!info] Bối cảnh
> Bài LeetCode 427 thuộc [[posts/2026-11-26-neetcode-tree-reconstruction|ga LINK-06: Dựng và mã hóa cây]] trên **tuyến NeetCode: Cấu trúc liên kết**. Các bài khác trong ga dựng cây nhị phân từ hai dãy duyệt. Bài này dựng cây từ một lưới: mỗi lời gọi nhận một vùng, rồi chia đều vùng đó cho bốn lời gọi con thay vì hai.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Lưới n×n** là mảng hai chiều n hàng, n cột, mỗi ô là 0 hoặc 1. Ở bài này n là lũy thừa của 2.
> - **Góc phần tư** là một trong bốn hình vuông cạnh n/2 khi cắt vùng vuông theo hai đường giữa.
> - **Lá** là nút không có con. Ở đây lá đại diện cho cả một vùng cùng giá trị.
> - **Tổng tiền tố 2D** là bảng `S` mà `S[i][j]` bằng tổng các ô ở hàng nhỏ hơn i và cột nhỏ hơn j. Từ bảng đó, tổng của một hình chữ nhật bất kỳ là phép cộng trừ bốn ô.
> - **Đệ quy** là hàm tự gọi chính nó trên một phần nhỏ hơn của bài. Xem [[concepts/recursion-depth-limit|giới hạn độ sâu đệ quy]].

## Hình dung trước: chia tờ bản đồ làm tư

Mình cần in một tấm bản đồ vuông chỉ có biển và đất. Tờ nào toàn biển hoặc toàn đất thì in một màu và ghi chú "một màu". Tờ nào lẫn lộn thì cắt làm bốn tờ con và làm lại với từng tờ con. Tờ nhỏ nhất là một ô, luôn một màu.

| Đời thường | Khái niệm |
|---|---|
| Tờ bản đồ vuông | vùng `size × size` bắt đầu ở `(r, c)` |
| Tờ một màu, in luôn | nút lá, `isLeaf = true`, `val` là màu |
| Tờ lẫn lộn, cắt làm bốn | nút trong với `topLeft`, `topRight`, `bottomLeft`, `bottomRight` |
| Mục lục đếm sẵn số ô đất từ góc trên trái | tổng tiền tố 2D |
| Bốn tờ con cùng một màu thì dán lại thành một tờ | gộp từ dưới lên |

Với lưới 4×4 bên dưới, góc trên trái toàn 0, hai góc dưới toàn 1, còn góc trên phải lẫn lộn nên phải chia tiếp:

```text
0 0 | 1 0
0 0 | 0 1
----+----
1 1 | 1 1
1 1 | 1 1
```

```mermaid
flowchart TB
  R["gốc 4×4<br/>lẫn lộn"]
  TL["trên trái<br/>lá 0"]
  TR["trên phải<br/>lẫn lộn"]
  BL["dưới trái<br/>lá 1"]
  BR["dưới phải<br/>lá 1"]
  R --> TL
  R --> TR
  R --> BL
  R --> BR
  T1["lá 1"]
  T2["lá 0"]
  T3["lá 0"]
  T4["lá 1"]
  TR --> T1
  TR --> T2
  TR --> T3
  TR --> T4
```

## Vấn đề: một lưới, một cây bốn nhánh

Cho lưới n×n chỉ gồm 0 và 1, với n = 2ˣ và 0 ≤ x ≤ 6, tức n từ 1 đến 64. Trả về gốc của cây tứ phân biểu diễn lưới. Mỗi nút có `val` (kiểu boolean), `isLeaf` và bốn con. Nếu cả vùng cùng giá trị, nút là lá với `val` bằng giá trị đó và bốn con rỗng. Nếu không, nút có `isLeaf = false`, `val` tùy ý, và bốn con ứng với bốn góc phần tư theo đúng thứ tự trên trái, trên phải, dưới trái, dưới phải. Đề gốc ở [LeetCode 427](https://leetcode.com/problems/construct-quad-tree/).

Lúc đầu mình định duyệt lưới theo từng ô rồi chèn dần vào cây, giống cây tìm kiếm nhị phân. Hóa ra hình dạng cây được quyết định hoàn toàn bởi lưới, nên dựng từ trên xuống theo vùng thì tự nhiên hơn nhiều. Câu hỏi còn lại là kiểm "vùng này một màu không" rẻ đến đâu.

## Cơ chế

Cả ba cách dùng chung một hàm `build(r, c, size)` cho vùng có góc trên trái `(r, c)` và cạnh `size`. Bốn con lần lượt là `(r, c)`, `(r, c + h)`, `(r + h, c)` và `(r + h, c + h)` với `h = size / 2`.

### Cách 1: quét cả vùng

So mọi ô của vùng với ô đầu tiên. Cùng hết thì trả lá. Khác ở đâu đó thì chia làm bốn và gọi đệ quy. Ở mỗi tầng đệ quy, các vùng không chồng nhau, nên tổng số ô phải quét không quá n². Có log₂ n + 1 tầng, nên thời gian xấu nhất là O(n² log n). Ngăn xếp sâu O(log n), tối đa 7 tầng với n = 64.

### Cách 2: tổng tiền tố 2D

Dựng bảng `S` kích thước (n + 1) × (n + 1) một lần:

```text
S[i+1][j+1] = grid[i][j] + S[i][j+1] + S[i+1][j] - S[i][j]
```

Số ô 1 trong vùng là `S[r+size][c+size] - S[r][c+size] - S[r+size][c] + S[r][c]`. Kết quả bằng 0 thì vùng toàn 0. Bằng `size²` thì vùng toàn 1. Còn lại thì vùng lẫn lộn. Mỗi lời gọi chỉ tốn O(1). Số nút của cây tứ phân trên n² ô không quá (4n² − 1) / 3, nên tổng thời gian là O(n²) cho cả bảng lẫn cây, bộ nhớ thêm O(n²) cho bảng.

### Cách 3: gộp từ dưới lên

Đi xuống tới từng ô (vùng 1×1 luôn là lá), rồi trên đường quay về, xét bốn con vừa dựng. Nếu cả bốn là lá và cùng `val`, thay chúng bằng một lá duy nhất. Nếu không, tạo nút trong giữ bốn con. Mỗi ô được đọc đúng một lần, số lời gọi là (4n² − 1) / 3, nên thời gian là O(n²) và không cần bảng phụ. Đổi lại, cách này tạo rồi bỏ đi nhiều lá tạm.

| Cách | Thời gian | Bộ nhớ thêm (ngoài cây kết quả) |
|---|---|---|
| Quét cả vùng | O(n² log n) | O(log n) ngăn xếp |
| Tổng tiền tố 2D | O(n²) | O(n²) cho bảng |
| Gộp từ dưới lên | O(n²) | O(log n) ngăn xếp, cộng các lá tạm |

Với n ≤ 64, lưới có tối đa 4 096 ô, nên cả ba cách đều chạy tức thì. Khác biệt chỉ có ý nghĩa khi đem ý tưởng này ra dùng trên ảnh lớn, chẳng hạn nén ảnh hoặc chia không gian trong trò chơi.

## Ví dụ chạy được

[TypeScript](../code/neetcode-construct-quad-tree/solution.ts) · [Python](../code/neetcode-construct-quad-tree/solution.py) · [Go](../code/neetcode-construct-quad-tree/solution.go) · [Java](../code/neetcode-construct-quad-tree/solution.java) · [JavaScript](../code/neetcode-construct-quad-tree/solution.js) · [PHP](../code/neetcode-construct-quad-tree/solution.php)

LeetCode không có mẫu Rust cho bài này, nên trang có sáu ngôn ngữ. Mỗi file chạy cả ba cách trên sáu ca và so cây theo một chuỗi: lá ghi `1` hoặc `0`, nút trong ghi bốn con trong ngoặc. Năm ca viết tay gồm lưới 1×1, bàn cờ 2×2, lưới toàn 0, một góc khác màu và ví dụ 4×4 ở trên (`(0(1001)11)`). Ca thứ sáu dựng lưới 64×64 từ các khối 8×8 ngẫu nhiên (MINSTD, seed 42). Ba cách phải ra cùng một cây, và cây không được còn nút trong nào có bốn lá cùng giá trị.

```ts
// Cách 1: từ trên xuống, quét cả vùng để biết nó có đồng màu không. O(n² log n).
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

// Cách 2: tổng tiền tố 2D trả lời "vùng này có bao nhiêu ô 1" trong O(1). O(n²).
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

// Cách 3: từ dưới lên, dựng bốn con trước rồi gộp nếu cả bốn là lá cùng màu. O(n²).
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
# Cách 1: từ trên xuống, quét cả vùng để biết nó có đồng màu không. O(n² log n).
def construct_naive(grid):
    def build(r, c, size):
        first = grid[r][c]
        if all(grid[i][j] == first for i in range(r, r + size) for j in range(c, c + size)):
            return Node(first == 1, True)
        h = size // 2
        return Node(True, False, build(r, c, h), build(r, c + h, h),
                    build(r + h, c, h), build(r + h, c + h, h))
    return build(0, 0, len(grid))


# Cách 2: tổng tiền tố 2D trả lời "vùng này có bao nhiêu ô 1" trong O(1). O(n²).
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


# Cách 3: từ dưới lên, dựng bốn con trước rồi gộp nếu cả bốn là lá cùng màu. O(n²).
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
// Cách 1: từ trên xuống, quét cả vùng để biết nó có đồng màu không. O(n² log n).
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

// Cách 2: tổng tiền tố 2D trả lời "vùng này có bao nhiêu ô 1" trong O(1). O(n²).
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

// Cách 3: từ dưới lên, dựng bốn con trước rồi gộp nếu cả bốn là lá cùng màu. O(n²).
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
// Cách 1: từ trên xuống, quét cả vùng để biết nó có đồng màu không. O(n² log n).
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

// Cách 2: tổng tiền tố 2D trả lời "vùng này có bao nhiêu ô 1" trong O(1). O(n²).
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

// Cách 3: từ dưới lên, dựng bốn con trước rồi gộp nếu cả bốn là lá cùng màu. O(n²).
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
// Cách 1: từ trên xuống, quét cả vùng để biết nó có đồng màu không. O(n² log n).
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

// Cách 2: tổng tiền tố 2D trả lời "vùng này có bao nhiêu ô 1" trong O(1). O(n²).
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

// Cách 3: từ dưới lên, dựng bốn con trước rồi gộp nếu cả bốn là lá cùng màu. O(n²).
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
// Cách 1: từ trên xuống, quét cả vùng để biết nó có đồng màu không. O(n² log n).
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

// Cách 2: tổng tiền tố 2D trả lời "vùng này có bao nhiêu ô 1" trong O(1). O(n²).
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

// Cách 3: từ dưới lên, dựng bốn con trước rồi gộp nếu cả bốn là lá cùng màu. O(n²).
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

Cả sáu file (TypeScript, Python, Go, Java, JavaScript, PHP) đều in `6/6 ca đúng`.

## Hiểu lầm và bẫy hay gặp

- **Gộp bốn con chỉ dựa vào `val`.** Nút trong cũng có `val`, và các bản ở đây đặt nó là `true`. Nếu chỉ so `val`, bốn nút trong sẽ bị gộp thành một lá 1 sai. Phải kiểm `isLeaf` của cả bốn con trước.
- **Đảo thứ tự con.** Thứ tự đúng là trên trái, trên phải, dưới trái, dưới phải. Đổi chỗ trên phải và dưới trái cho ra cây của lưới chuyển vị, và ví dụ 4×4 ở trên sẽ thành `(01(1001)1)`.
- **Nghĩ rằng `val` của nút trong phải là một giá trị cụ thể.** Đề cho phép `true` hoặc `false`. Bộ chấm chỉ đọc `val` ở lá.
- **Quên rằng n có thể bằng 1.** Lưới 1×1 trả một lá ngay, cả ba cách đều xử lý được mà không cần nhánh riêng.
- **Cộng sai bảng tiền tố.** Công thức 2D trừ `S[i][j]` một lần vì góc đó bị cộng hai lần. Dùng bảng (n + 1) × (n + 1) với hàng và cột 0 bằng 0 để khỏi phải xét biên.
- **Python:** chia nửa phải dùng `size // 2`. `size / 2` cho số thực và làm chỉ số mảng báo lỗi.
- **Go:** `&Node{true, false, …}` gán theo vị trí trường. Đổi thứ tự trường trong struct là sai âm thầm, nên các lá dùng dạng có tên `&Node{Val: …, IsLeaf: true}`.
- **Java:** mẫu `Node` của LeetCode có sẵn hàm tạo hai tham số `(val, isLeaf)`. Dùng nó cho lá thì bốn con mặc định là `null`, đúng như đề muốn. `val` là `boolean`, nên phải viết `grid[r][c] == 1` chứ không truyền thẳng số.
- **PHP:** closure đệ quy phải nhận chính nó bằng tham chiếu, `use (&$build)`. Viết `use ($build)` thì lúc tạo closure biến đó chưa có giá trị. Chia nửa dùng `intdiv` để giữ kiểu `int`.
- **Rust:** LeetCode không cung cấp mẫu Rust cho bài này, nên trang không có bản Rust.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao cách quét cả vùng tốn O(n² log n) mà không phải O(n⁴)?
> Ở mỗi tầng đệ quy, các vùng được xét không chồng lên nhau, nên tổng số ô quét trong một tầng không quá n². Có log₂ n + 1 tầng.

> [!question]- Với bảng tiền tố, làm sao biết vùng toàn 1?
> Số ô 1 của vùng bằng `size²`, tức bằng số ô của vùng.

> [!question]- Lưới 2×2 `[[1,1],[1,0]]` cho cây nào?
> Một nút trong với bốn lá: 1, 1, 1, 0. Chuỗi kiểm thử của trang ghi là `(1110)`.

> [!question]- Khi gộp từ dưới lên, vì sao không gộp được bốn nút trong cùng `val`?
> `val` của nút trong là tùy ý. Bốn nút trong nghĩa là bốn vùng con đều lẫn lộn, nên vùng lớn cũng lẫn lộn.

## Tham khảo

- [Construct Quad Tree (LeetCode 427)](https://leetcode.com/problems/construct-quad-tree/)
- [Quadtree (Wikipedia)](https://en.wikipedia.org/wiki/Quadtree)
- [Summed-area table (Wikipedia)](https://en.wikipedia.org/wiki/Summed-area_table)
