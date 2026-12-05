---
title: "Island Perimeter"
description: "Tính chu vi một hòn đảo trên lưới bằng cách đếm cạnh giáp nước, hoặc lấy 4 cạnh mỗi ô trừ 2 cho mỗi cặp ô kề nhau."
date: 2026-12-05
tags: [algorithms, neetcode, graph, grid]
type: problem
level: beginner
draft: false
lc: 463
sources:
  - https://leetcode.com/problems/island-perimeter/
  - https://docs.python.org/3/library/sys.html#sys.setrecursionlimit
---

> [!tldr] Đọc nhanh
> - Chu vi là số **cạnh ô** nằm giữa một ô đất và nước (hoặc mép lưới). Không cần biết hình dạng đảo, chỉ cần đếm cạnh.
> - Cách gọn nhất: mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh. Chỉ cần nhìn ô phía trên và ô bên trái để không đếm một cặp hai lần.
> - Cách đi theo đồ thị: [[concepts/flood-fill|tô vùng]] từ một ô đất, mỗi bước sang nước hoặc ra ngoài lưới là một cạnh chu vi. Mọi cách đều O(R·C).
> - Bẫy thật: DFS đệ quy trên đảo hình rắn 100 × 100 làm Python vỡ `RecursionError`. Dùng ngăn xếp tự quản lý.

> [!info] Bối cảnh
> Bài LeetCode 463 (Easy), thuộc [[posts/2026-11-26-neetcode-grid-traversal|ga GRPH-01: Duyệt lưới]] trên **tuyến NeetCode: Đồ thị**. Bài neo [[problems/number-of-islands|Number of Islands]] đếm số đảo; bài này chỉ có một đảo và hỏi đường bờ của nó dài bao nhiêu. Bạn chỉ cần biết mảng hai chiều và vòng lặp; tô vùng được nhắc lại ngay trong bài.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Lưới** là mảng hai chiều R hàng, C cột; ô `1` là đất, ô `0` là nước. Xem [[concepts/grid-graph|Đồ thị lưới]].
> - **Kề nhau** nghĩa là chung một cạnh (trên, dưới, trái, phải). Hai ô chỉ chạm góc thì không kề.
> - **Hồ** là vùng nước nằm kín bên trong đảo. Đề bảo đảm không có hồ.
> - **Ngăn xếp tự quản lý** là mảng mình tự `push`/`pop` thay cho call stack của đệ quy. Xem [[concepts/recursion-depth-limit|Recursion Depth Limit]].

## Hình dung trước: rào quanh một khu vườn ô vuông

Khu vườn gồm các luống vuông bằng nhau đặt sát nhau. Mình cần rào mọi mặt luống nhìn ra mương nước hoặc ra ngoài ranh đất. Hai luống sát nhau thì mặt chung giữa chúng không cần rào.

| Đời thường | Khái niệm |
|---|---|
| Một luống vuông | ô đất `1` |
| Mương nước hoặc ngoài ranh đất | ô `0` hoặc ngoài lưới |
| Một tấm rào dài bằng một cạnh luống | một đơn vị chu vi |
| Hai luống sát nhau bớt được hai tấm rào | cặp ô kề nhau trừ 2 |
| Đi dọc các luống, gặp mương thì dựng rào | tô vùng và đếm bước sang nước |

```mermaid
flowchart TB
  A["mỗi luống mới:<br/>dựng 4 tấm rào"]
  B["luống phía trên là đất?<br/>gỡ 2 tấm ở mặt chung"]
  C["luống bên trái là đất?<br/>gỡ 2 tấm ở mặt chung"]
  D["sang luống tiếp theo"]
  A --> B --> C --> D
```

## Vấn đề: đo đường bờ của một hòn đảo

Lưới có R hàng và C cột, `1 ≤ R, C ≤ 100`, mỗi ô là 0 hoặc 1. Có đúng một đảo (các ô đất nối nhau theo bốn hướng), và đảo không có hồ bên trong. Trả về chu vi của đảo, tính bằng số cạnh ô. Ví dụ đảo chữ L gồm ba ô dọc và một ô chìa sang phải ở đáy có chu vi 10. Đề gốc: [LeetCode 463](https://leetcode.com/problems/island-perimeter/).

Mình từng nghĩ phải dò theo đường bờ như vẽ đường viền. Hóa ra không cần đi theo thứ tự nào: chu vi là một tổng, và mỗi cạnh ô tự quyết định nó có thuộc bờ hay không.

## Cơ chế

### Cách 1: 4 cạnh mỗi ô, trừ 2 mỗi cặp kề

Mỗi ô đất có 4 cạnh. Khi hai ô đất kề nhau, cạnh chung của chúng nằm trong đất, không phải bờ, và nó đã được đếm hai lần (một lần cho mỗi ô). Vậy chu vi = 4 · (số ô đất) − 2 · (số cặp ô đất kề nhau).

```mermaid
flowchart TB
  A["đảo chữ L: 4 ô đất<br/>4 × 4 = 16 cạnh"]
  B["3 cặp ô kề nhau<br/>(2 dọc, 1 ngang)"]
  C["mỗi cặp xóa 2 cạnh<br/>16 − 3 × 2 = 10"]
  A --> B --> C
```

Để mỗi cặp chỉ trừ một lần, khi quét ô `(r, c)` mình chỉ nhìn ô phía trên `(r−1, c)` và ô bên trái `(r, c−1)`. Cặp dọc được trừ khi quét ô dưới, cặp ngang được trừ khi quét ô phải. Quét toàn lưới một lượt: O(R·C) thời gian, O(1) bộ nhớ phụ.

### Cách 2: đếm mặt nhìn ra nước

Với mỗi ô đất, xét bốn hàng xóm. Hàng xóm nằm ngoài lưới hoặc là nước thì mặt đó là bờ, cộng 1. Cách này đếm trực tiếp đúng định nghĩa chu vi, cũng O(R·C) và O(1) bộ nhớ phụ. Hai cách cho cùng kết quả trên mọi lưới, kể cả lưới nhiều đảo (khi đó là tổng chu vi mọi đảo); bộ kiểm tra đối chiếu chúng trên 200 lưới ngẫu nhiên.

### Cách 3: tô vùng từ một ô đất

Đây là góc nhìn đồ thị của ga: mỗi ô đất là một đỉnh, hai ô kề nhau có cạnh nối. Bắt đầu từ ô đất đầu tiên, [[concepts/flood-fill|tô vùng]] bằng ngăn xếp. Khi đứng ở một ô và nhìn sang hàng xóm:

| Hàng xóm | Việc làm |
|---|---|
| ngoài lưới hoặc nước | cộng 1 vào chu vi |
| đất chưa đánh dấu | [[concepts/mark-on-enqueue\|đánh dấu]] rồi đưa vào ngăn xếp |
| đất đã đánh dấu | bỏ qua |

Mỗi ô đất được lấy ra đúng một lần và nhìn bốn hướng, nên mỗi mặt giáp nước được đếm đúng một lần. Chi phí O(R·C) thời gian (tìm ô đầu tiên cộng tô vùng) và O(R·C) bộ nhớ cho dấu đã thăm.

Cách này dài hơn cách 1 mà không nhanh hơn. Nó đáng biết vì hai lý do: nó chỉ đếm **một** đảo (nếu đề có nhiều đảo và hỏi chu vi đảo chứa ô X, chỉ cách này làm được), và nó là chỗ bẫy đệ quy lộ ra.

### Đo: đảo hình rắn và giới hạn đệ quy

Đảo hình rắn 100 × 100: hàng chẵn toàn đất, hàng lẻ chỉ một ô nối ở mép, đổi bên xen kẽ. Đảo có 5 050 ô đất nối thành một đường dài, chu vi 4 · 5 050 − 2 · 5 049 = 10 102. DFS đệ quy đi dọc đường đó sâu hàng nghìn tầng. Bản Python có thêm hàm đệ quy để thử:

```text
đệ quy, dấu cộng: 12
đệ quy, rắn 100 × 100: RecursionError
8/8 ca đúng
```

Giới hạn mặc định của Python là 1 000 tầng gọi. Ba cách trong bộ mã đều không đệ quy nên chạy được con rắn ở mọi ngôn ngữ.

## Ví dụ chạy được

[TypeScript](../code/neetcode-island-perimeter/solution.ts) · [Python](../code/neetcode-island-perimeter/solution.py) · [Go](../code/neetcode-island-perimeter/solution.go) · [Java](../code/neetcode-island-perimeter/solution.java) · [JavaScript](../code/neetcode-island-perimeter/solution.js) · [PHP](../code/neetcode-island-perimeter/solution.php) · [Rust](../code/neetcode-island-perimeter/solution.rs)

Mỗi file cài cả ba cách và tự kiểm 8 ca: một ô, một ô cạnh nước, khối 2 × 2, dấu cộng, một hàng, chữ L, con rắn 100 × 100 (ba cách phải cùng ra 10 102), và 200 lưới ngẫu nhiên nhiều đảo mà cách 1 và cách 2 phải trùng nhau. Dưới đây là cách 1 và cách 3; cách 2 có trong file.

```ts
// Cách 1: mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh.
function perimeterByCount(grid: number[][]): number {
  let perimeter = 0
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== 1) continue
      perimeter += 4
      if (r > 0 && grid[r - 1][c] === 1) perimeter -= 2 // cặp với ô phía trên
      if (c > 0 && grid[r][c - 1] === 1) perimeter -= 2 // cặp với ô bên trái
    }
  }
  return perimeter
}

// Cách 3: tô vùng từ ô đất đầu tiên bằng ngăn xếp tự quản lý.
// Mỗi bước sang nước hoặc ra ngoài lưới là một cạnh của chu vi.
function perimeterByDfs(grid: number[][]): number {
  const rows = grid.length, cols = grid[0].length
  const seen = new Uint8Array(rows * cols)
  let start = -1
  for (let i = 0; i < rows * cols && start < 0; i++) {
    if (grid[Math.floor(i / cols)][i % cols] === 1) start = i
  }
  if (start < 0) return 0
  const stack = [start]
  seen[start] = 1
  let perimeter = 0
  while (stack.length > 0) {
    const cell = stack.pop()!
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === 0) {
        perimeter++
      } else if (!seen[nr * cols + nc]) {
        seen[nr * cols + nc] = 1 // đánh dấu khi đưa vào ngăn xếp
        stack.push(nr * cols + nc)
      }
    }
  }
  return perimeter
}
```
```python
def perimeter_by_count(grid):
    """Mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh."""
    perimeter = 0
    for r, row in enumerate(grid):
        for c, cell in enumerate(row):
            if cell != 1:
                continue
            perimeter += 4
            if r > 0 and grid[r - 1][c] == 1:  # cặp với ô phía trên
                perimeter -= 2
            if c > 0 and row[c - 1] == 1:  # cặp với ô bên trái
                perimeter -= 2
    return perimeter

def perimeter_by_dfs(grid):
    """Tô vùng từ ô đất đầu tiên bằng ngăn xếp tự quản lý."""
    rows, cols = len(grid), len(grid[0])
    start = next(((r, c) for r in range(rows) for c in range(cols) if grid[r][c] == 1), None)
    if start is None:
        return 0
    seen = {start}
    stack = [start]
    perimeter = 0
    while stack:
        r, c = stack.pop()
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if not (0 <= nr < rows and 0 <= nc < cols) or grid[nr][nc] == 0:
                perimeter += 1
            elif (nr, nc) not in seen:
                seen.add((nr, nc))  # đánh dấu khi đưa vào ngăn xếp
                stack.append((nr, nc))
    return perimeter
```
```go
// Cách 1: mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh.
func perimeterByCount(grid [][]int) int {
	perimeter := 0
	for r := range grid {
		for c := range grid[r] {
			if grid[r][c] != 1 {
				continue
			}
			perimeter += 4
			if r > 0 && grid[r-1][c] == 1 { // cặp với ô phía trên
				perimeter -= 2
			}
			if c > 0 && grid[r][c-1] == 1 { // cặp với ô bên trái
				perimeter -= 2
			}
		}
	}
	return perimeter
}

func isWater(grid [][]int, r, c int) bool {
	return r < 0 || r >= len(grid) || c < 0 || c >= len(grid[0]) || grid[r][c] == 0
}

// Cách 3: tô vùng từ ô đất đầu tiên bằng ngăn xếp tự quản lý.
func perimeterByDfs(grid [][]int) int {
	rows, cols := len(grid), len(grid[0])
	seen := make([]bool, rows*cols)
	start := -1
	for i := 0; i < rows*cols && start < 0; i++ {
		if grid[i/cols][i%cols] == 1 {
			start = i
		}
	}
	if start < 0 {
		return 0
	}
	stack := []int{start}
	seen[start] = true
	perimeter := 0
	for len(stack) > 0 {
		cell := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		r, c := cell/cols, cell%cols
		for _, d := range dirs {
			nr, nc := r+d[0], c+d[1]
			if isWater(grid, nr, nc) {
				perimeter++
			} else if !seen[nr*cols+nc] {
				seen[nr*cols+nc] = true // đánh dấu khi đưa vào ngăn xếp
				stack = append(stack, nr*cols+nc)
			}
		}
	}
	return perimeter
}
```
```java
// Cách 1: mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh.
static int perimeterByCount(int[][] grid) {
    int perimeter = 0;
    for (int r = 0; r < grid.length; r++) {
        for (int c = 0; c < grid[r].length; c++) {
            if (grid[r][c] != 1) continue;
            perimeter += 4;
            if (r > 0 && grid[r - 1][c] == 1) perimeter -= 2; // cặp với ô phía trên
            if (c > 0 && grid[r][c - 1] == 1) perimeter -= 2; // cặp với ô bên trái
        }
    }
    return perimeter;
}

static boolean isWater(int[][] grid, int r, int c) {
    return r < 0 || r >= grid.length || c < 0 || c >= grid[0].length || grid[r][c] == 0;
}

// Cách 3: tô vùng từ ô đất đầu tiên bằng ngăn xếp tự quản lý.
static int perimeterByDfs(int[][] grid) {
    int rows = grid.length, cols = grid[0].length;
    boolean[] seen = new boolean[rows * cols];
    int start = -1;
    for (int i = 0; i < rows * cols && start < 0; i++) {
        if (grid[i / cols][i % cols] == 1) start = i;
    }
    if (start < 0) return 0;
    ArrayDeque<Integer> stack = new ArrayDeque<>();
    stack.push(start);
    seen[start] = true;
    int perimeter = 0;
    while (!stack.isEmpty()) {
        int cell = stack.pop();
        int r = cell / cols, c = cell % cols;
        for (int[] d : DIRS) {
            int nr = r + d[0], nc = c + d[1];
            if (isWater(grid, nr, nc)) {
                perimeter++;
            } else if (!seen[nr * cols + nc]) {
                seen[nr * cols + nc] = true; // đánh dấu khi đưa vào ngăn xếp
                stack.push(nr * cols + nc);
            }
        }
    }
    return perimeter;
}
```
```javascript
// Cách 1: mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh.
function perimeterByCount(grid) {
  let perimeter = 0
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== 1) continue
      perimeter += 4
      if (r > 0 && grid[r - 1][c] === 1) perimeter -= 2 // cặp với ô phía trên
      if (c > 0 && grid[r][c - 1] === 1) perimeter -= 2 // cặp với ô bên trái
    }
  }
  return perimeter
}

// Cách 3: tô vùng từ ô đất đầu tiên bằng ngăn xếp tự quản lý.
// Mỗi bước sang nước hoặc ra ngoài lưới là một cạnh của chu vi.
function perimeterByDfs(grid) {
  const rows = grid.length, cols = grid[0].length
  const seen = new Uint8Array(rows * cols)
  let start = -1
  for (let i = 0; i < rows * cols && start < 0; i++) {
    if (grid[Math.floor(i / cols)][i % cols] === 1) start = i
  }
  if (start < 0) return 0
  const stack = [start]
  seen[start] = 1
  let perimeter = 0
  while (stack.length > 0) {
    const cell = stack.pop()
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === 0) {
        perimeter++
      } else if (!seen[nr * cols + nc]) {
        seen[nr * cols + nc] = 1 // đánh dấu khi đưa vào ngăn xếp
        stack.push(nr * cols + nc)
      }
    }
  }
  return perimeter
}
```
```php
// Cách 1: mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh.
function perimeterByCount(array $grid): int {
    $perimeter = 0;
    foreach ($grid as $r => $row) {
        foreach ($row as $c => $cell) {
            if ($cell !== 1) continue;
            $perimeter += 4;
            if ($r > 0 && $grid[$r - 1][$c] === 1) $perimeter -= 2; // cặp với ô phía trên
            if ($c > 0 && $row[$c - 1] === 1) $perimeter -= 2;      // cặp với ô bên trái
        }
    }
    return $perimeter;
}

function isWater(array $grid, int $r, int $c): bool {
    return $r < 0 || $r >= count($grid) || $c < 0 || $c >= count($grid[0]) || $grid[$r][$c] === 0;
}

// Cách 3: tô vùng từ ô đất đầu tiên bằng ngăn xếp tự quản lý.
function perimeterByDfs(array $grid): int {
    $rows = count($grid);
    $cols = count($grid[0]);
    $start = -1;
    for ($i = 0; $i < $rows * $cols && $start < 0; $i++) {
        if ($grid[intdiv($i, $cols)][$i % $cols] === 1) $start = $i;
    }
    if ($start < 0) return 0;
    $seen = [$start => true];
    $stack = [$start];
    $perimeter = 0;
    while ($stack) {
        $cell = array_pop($stack);
        $r = intdiv($cell, $cols);
        $c = $cell % $cols;
        foreach (DIRS as [$dr, $dc]) {
            $nr = $r + $dr;
            $nc = $c + $dc;
            if (isWater($grid, $nr, $nc)) {
                $perimeter++;
            } elseif (!isset($seen[$nr * $cols + $nc])) {
                $seen[$nr * $cols + $nc] = true; // đánh dấu khi đưa vào ngăn xếp
                $stack[] = $nr * $cols + $nc;
            }
        }
    }
    return $perimeter;
}
```
```rust
// Cách 1: mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh.
fn perimeter_by_count(grid: &[Vec<i32>]) -> i32 {
    let mut perimeter = 0;
    for r in 0..grid.len() {
        for c in 0..grid[r].len() {
            if grid[r][c] != 1 {
                continue;
            }
            perimeter += 4;
            if r > 0 && grid[r - 1][c] == 1 {
                perimeter -= 2; // cặp với ô phía trên
            }
            if c > 0 && grid[r][c - 1] == 1 {
                perimeter -= 2; // cặp với ô bên trái
            }
        }
    }
    perimeter
}

// Trả về Some(chỉ số ô) nếu (r, c) là ô đất, None nếu là nước hoặc ngoài lưới.
fn land_at(grid: &[Vec<i32>], r: i32, c: i32) -> Option<(usize, usize)> {
    if r < 0 || c < 0 || r as usize >= grid.len() || c as usize >= grid[0].len() {
        return None;
    }
    let (r, c) = (r as usize, c as usize);
    if grid[r][c] == 1 { Some((r, c)) } else { None }
}

// Cách 3: tô vùng từ ô đất đầu tiên bằng ngăn xếp tự quản lý.
fn perimeter_by_dfs(grid: &[Vec<i32>]) -> i32 {
    let (rows, cols) = (grid.len(), grid[0].len());
    let start = match (0..rows * cols).find(|&i| grid[i / cols][i % cols] == 1) {
        Some(i) => (i / cols, i % cols),
        None => return 0,
    };
    let mut seen = vec![false; rows * cols];
    seen[start.0 * cols + start.1] = true;
    let mut stack = vec![start];
    let mut perimeter = 0;
    while let Some((r, c)) = stack.pop() {
        for (dr, dc) in DIRS {
            match land_at(grid, r as i32 + dr, c as i32 + dc) {
                None => perimeter += 1,
                Some((nr, nc)) => {
                    if !seen[nr * cols + nc] {
                        seen[nr * cols + nc] = true; // đánh dấu khi đưa vào ngăn xếp
                        stack.push((nr, nc));
                    }
                }
            }
        }
    }
    perimeter
}
```

```text
8/8 ca đúng
```

Cả bảy ngôn ngữ in cùng dòng trên.

## Hiểu lầm và bẫy hay gặp

- **Trừ 2 cho cả bốn hàng xóm.** Nếu ô nào cũng trừ 2 cho mọi hàng xóm đất, mỗi cặp bị trừ hai lần (4 thay vì 2). Chỉ nhìn lên và sang trái, hoặc trừ 1 cho mỗi hàng xóm đất.
- **Quên mép lưới.** Ô đất ở hàng 0 vẫn có cạnh trên là bờ. Kiểm tra chỉ số trước khi đọc `grid[r-1][c]`: Python với `r = 0` đọc `grid[-1]`, tức hàng cuối, không báo lỗi mà ra sai.
- **Đếm ô đất rồi nhân 4.** Chỉ đúng khi không có hai ô đất nào kề nhau.
- **DFS đệ quy trên đảo dài.** Python dừng ở 1 000 tầng; con rắn 5 050 ô vượt xa con số đó. JavaScript và Java chịu được sâu hơn nhưng vẫn có trần. Dùng ngăn xếp tự quản lý như bộ mã.
- **Đánh dấu khi lấy ra thay vì khi đưa vào.** Với cách 3, một ô có thể bị đưa vào ngăn xếp nhiều lần; nếu đếm cạnh mỗi lần lấy ra, chu vi bị cộng trùng. Đánh dấu ngay lúc `push`.
- **PHP so `===` giữa chuỗi và số.** Lưới đọc từ JSON hay `explode` có thể chứa `"1"` chứ không phải `1`; `$cell !== 1` khi đó luôn đúng và chu vi ra 0.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao công thức 4·đất − 2·cặp đúng với mọi hình đảo, kể cả hình răng cưa?
> Mỗi cạnh ô của một ô đất hoặc giáp nước/mép (thuộc bờ), hoặc giáp một ô đất khác. Loại sau xuất hiện đúng hai lần trong 4·đất, mỗi cặp một lần cho mỗi ô. Trừ 2·cặp bỏ đúng những lần đó, phần còn lại là các cạnh bờ.

> [!question]- Nếu đảo được phép có hồ thì cách nào còn đúng?
> Cả ba cách đều đếm cạnh giáp nước, nên bờ hồ cũng bị tính vào. Nếu đề chỉ muốn bờ ngoài, phải tô nước từ mép lưới vào trước rồi chỉ đếm cạnh giáp vùng nước đó, giống ý của [[problems/surrounded-regions|Surrounded Regions]].

> [!question]- Cách 3 dùng O(R·C) bộ nhớ. Có cách nào giữ O(1) mà vẫn chỉ đếm một đảo?
> Có thể ghi dấu thẳng vào lưới (đổi 1 thành 2) thay vì dùng mảng riêng, nhưng ngăn xếp vẫn có thể chứa O(R·C) ô. Nếu đề bảo đảm chỉ một đảo, cách 1 đã là O(1).

## Tham khảo

- [Island Perimeter (LeetCode 463)](https://leetcode.com/problems/island-perimeter/)
- [Python `sys.setrecursionlimit`](https://docs.python.org/3/library/sys.html#sys.setrecursionlimit): giới hạn mặc định và lý do không nên nâng tùy tiện.
