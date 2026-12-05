---
title: "Minimum Path Sum"
description: "Tìm tổng nhỏ nhất trên đường đi qua lưới chỉ được sang phải hoặc xuống dưới, bằng bảng lấy min của ô trên và ô trái."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming, grid]
level: intermediate
draft: false
type: problem
lc: 64
sources:
  - https://leetcode.com/problems/minimum-path-sum/
  - https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm
  - https://en.wikipedia.org/wiki/Topological_sorting
  - https://www.php.net/manual/en/language.references.pass.php
---

> [!tldr] Đọc nhanh
> - Cùng khuôn với [[problems/unique-paths|Unique Paths]], nhưng mỗi ô có chi phí và mình tìm **tổng nhỏ nhất**: `best[r][c] = grid[r][c] + min(best[r-1][c], best[r][c-1])`.
> - Viền là tổng dồn: hàng 0 chỉ đến được từ bên trái, cột 0 chỉ đến được từ bên trên.
> - Chọn ô kề rẻ hơn ở mỗi bước (tham lam) là sai. Trên lưới `[[1,2,9],[5,9,9],[1,1,1]]` tham lam ra 22, đáp án là 9.
> - Một mảng dài n là đủ: O(m·n) thời gian, O(n) bộ nhớ. Ghi đè thẳng lên lưới thì O(1) bộ nhớ phụ nhưng làm hỏng đầu vào của người gọi.
> - Dijkstra cũng ra đúng nhưng thừa: chỉ đi xuống và sang phải thì lưới không có vòng, thứ tự theo hàng đã đủ. Trên lưới 200 × 200, bản một hàng mất 0,23 ms, Dijkstra mất 8,46 ms.

> [!info] Bối cảnh
> Bài LeetCode 64 thuộc [[posts/2026-11-27-neetcode-grid-two-strings|ga DP-05: Lưới và hai chuỗi]] trên **tuyến NeetCode: Quy hoạch động**. [[problems/unique-paths|Unique Paths]] đếm số đường bằng phép cộng. Bài này giữ nguyên lưới và hai hướng đi, chỉ đổi phép gộp thành `min` và thêm chi phí của chính ô đang đứng. Bạn chỉ cần biết mảng hai chiều và vòng lặp lồng nhau.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Lưới m × n có m hàng, n cột. Ô (r, c) nằm ở hàng r, cột c, đếm từ 0, và có chi phí `grid[r][c]` không âm.
> - [[concepts/grid-path-dp|Grid Path DP]] đặt một giá trị cho mỗi ô và tính nó từ các ô bước vào được ô đó.
> - [[concepts/memoization|Ghi nhớ kết quả]] (memoization) lưu đáp án của một ô ở lần hỏi đầu tiên.
> - [[concepts/rolling-state|Trạng thái cuộn]] dùng lại một mảng cho mọi hàng.
> - **Tham lam** là chọn bước tốt nhất ngay lúc này mà không xét hậu quả về sau.
> - [[concepts/dijkstra|Dijkstra]] tìm đường ngắn nhất trên đồ thị có trọng số không âm bằng một hàng đợi ưu tiên. Nó dùng được cả khi đồ thị có vòng.
> - **Giá trị canh** là một số rất lớn (vô cực, `Integer.MAX_VALUE`) đặt vào ô chưa có đường tới, để `min` không bao giờ chọn nó.

## Hình dung trước: trạm thu phí trong khu phố ô bàn cờ

Người giao hàng vẫn đi từ góc tây bắc tới góc đông nam, mỗi lượt một block về phía đông hoặc phía nam. Lần này mỗi ngã tư có một trạm thu phí, kể cả ngã tư xuất phát và ngã tư đích. Đứng ở một ngã tư, mình hỏi: rẻ nhất để tới đây là bao nhiêu? Lượt cuối đến từ phía bắc hoặc phía tây, nên đáp án là phí ở đây cộng với cái rẻ hơn trong hai số đó.

| Đời thường | Khái niệm |
|---|---|
| Phí ở ngã tư hàng r, cột c | `grid[r][c]` |
| Tổng phí rẻ nhất để tới ngã tư đó | `best[r][c]`, hay `row[c]` trong bản một hàng |
| Đến từ phía bắc hoặc phía tây, chọn đường rẻ hơn | `min(trên, trái)` |
| Phố biên phía bắc hoặc phía tây | Hàng 0 và cột 0: tổng dồn, chỉ một hướng vào |
| Ở mỗi ngã tư chỉ nhìn trạm kế tiếp rẻ hơn | Tham lam, có thể sai |
| Chép sổ phí của thành phố ra giấy rồi mới ghi tổng | Không ghi đè lên lưới đầu vào |

```mermaid
flowchart TB
  A["Ô trên: tổng rẻ nhất 7"]
  B["Ô trái: tổng rẻ nhất 4"]
  C["Ô (r, c), phí 3:<br/>3 + min(7, 4) = 7"]
  A --> C
  B --> C
```

## Vấn đề: đường rẻ nhất chỉ đi sang phải và xuống dưới

Cho lưới `grid` m hàng, n cột với 1 ≤ m, n ≤ 200, mỗi ô là một số nguyên từ 0 tới 200. Đi từ ô trên cùng bên trái tới ô dưới cùng bên phải, mỗi bước sang phải hoặc xuống dưới một ô. Tổng của một đường là tổng giá trị mọi ô nó đi qua, kể cả ô đầu và ô cuối. Trả về tổng nhỏ nhất. Đường nào cũng qua đúng m + n − 1 ô, nên đáp án không vượt 399 · 200 = 79.800. Kiểu `int` 32 bit là đủ. Ví dụ lưới `[[2,4,1],[1,7,3],[5,1,2]]` có đáp án 11: đi xuống hai lần rồi sang phải hai lần, 2 + 1 + 5 + 1 + 2. [Đề gốc LeetCode 64](https://leetcode.com/problems/minimum-path-sum/)

Mình từng định giải bằng cách ở mỗi ô nhìn hai ô kề rồi đi về ô rẻ hơn. Cách đó nhanh và có vẻ hợp lý, cho tới khi một ô rẻ dẫn vào một vùng toàn ô đắt.

## Cơ chế

### Tham lam sai ở đâu

Lưới `[[1,2,9],[5,9,9],[1,1,1]]`. Ở ô xuất phát, bên phải là 2, bên dưới là 5, nên tham lam sang phải. Từ ô 2, đường nào cũng phải qua ít nhất một ô 9, nên đi khéo nhất cũng tốn 1 + 2 + 9 + 1 + 1 = 14. Tham lam còn tệ hơn: ở ô 2 nó gặp hai ô 9 bằng nhau, chọn sang phải, rồi phải đi tiếp qua một ô 9 nữa, ra 1 + 2 + 9 + 9 + 1 = 22. Đường tốt nhất đi thẳng xuống cột 0 rồi sang phải theo hàng cuối: 1 + 5 + 1 + 1 + 1 = 9. Quyết định ở ô đầu tiên phụ thuộc vào cả phần lưới phía sau, nên phải xét hết các lựa chọn, hoặc ghi nhớ chúng.

### Vét cạn, rồi ghi nhớ theo ô

`cost(r, c)` trả tổng nhỏ nhất từ (r, c) tới đích: ở đích là `grid[r][c]`, còn lại là `grid[r][c]` cộng min của hai hướng còn trong lưới. Không ghi nhớ thì số lời gọi tăng theo hàm mũ: trên lưới 13 × 13, bản vét cạn đi vào hàm 10.400.599 lần, mất 73,5 ms. Tổng rẻ nhất từ (r, c) tới đích không phụ thuộc đường mình đã đi tới (r, c), nên lưu theo ô thì mỗi ô chỉ tính một lần: O(m·n) thời gian và bộ nhớ.

### Bảng từ góc xuất phát, rồi một hàng

Đảo chiều: `best[r][c]` là tổng nhỏ nhất từ xuất phát tới (r, c), tính cả `grid[r][c]`. Ô (0, 0) là `grid[0][0]`. Hàng 0 chỉ vào được từ bên trái: `best[0][c] = best[0][c-1] + grid[0][c]`. Cột 0 tương tự từ bên trên. Các ô còn lại lấy `grid[r][c] + min(trên, trái)`.

```mermaid
flowchart TB
  A["Lưới 3 × 3<br/>2 4 1 / 1 7 3 / 5 1 2"]
  B["Hàng 0: 2 6 7"]
  C["Hàng 1: 3 10 10"]
  D["Hàng 2: 8 9 11"]
  E["Đáp án: ô cuối = 11"]
  A --> B --> C --> D --> E
```

Bản một hàng giữ mảng `row` dài n: `row[0] = 0`, các ô khác là giá trị canh (vô cực). Với mỗi hàng, `row[0] += grid[r][0]`, rồi với c từ 1 trở đi, `row[c] = min(row[c], row[c-1]) + grid[r][c]`. Trước khi ghi, `row[c]` là ô trên. `row[c-1]` đã là ô trái của hàng hiện tại. Ở hàng đầu, giá trị canh trong `row[c]` thua `row[c-1]`, nên hàng 0 tự thành tổng dồn mà không cần nhánh riêng.

### Ghi đè lên lưới đầu vào

Có thể cộng thẳng vào `grid[r][c]` thay vì dùng mảng mới: O(1) bộ nhớ phụ. Cái giá là người gọi mất lưới gốc. Python, JavaScript, TypeScript, Java và Go truyền mảng theo tham chiếu (Go truyền slice header trỏ vào cùng mảng), nên hàm sửa đúng lưới của người gọi. Rust buộc phải ghi rõ `&mut`. PHP thì ngược lại: mảng được truyền theo giá trị và sao chép khi ghi, nên bản "tại chỗ" của PHP chỉ sửa bản sao của chính nó. Các file kiểm tra đều gọi bản này trên một bản sao, và kiểm tra lưới gốc còn nguyên sau khi gọi các bản kia.

### Vì sao không cần Dijkstra

Coi mỗi ô là một đỉnh, có cạnh sang ô phải và ô dưới với trọng số là phí của ô đích, thì bài thành tìm đường ngắn nhất. [[concepts/dijkstra|Dijkstra]] giải được, vì trọng số không âm. Nhưng Dijkstra cần hàng đợi ưu tiên vì nó không biết trước đỉnh nào đã chốt. Ở đây, mọi cạnh đều đi xuống hoặc sang phải, nên đồ thị không có vòng, và thứ tự theo hàng là một [[concepts/topological-sort|thứ tự topo]]: ô nào cũng được tính sau mọi ô đi vào nó. Mình đo trên lưới 200 × 200 ngẫu nhiên, trung vị của 21 lần chạy:

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Vét cạn | hàm mũ (13 × 13: 73,5 ms) | O(m + n) ngăn xếp |
| Ghi nhớ theo ô | O(m·n) | O(m·n) |
| Một hàng | O(m·n), 200 × 200: 0,23 ms | O(n) |
| Ghi đè lên lưới | O(m·n) | O(1), nhưng sửa đầu vào |
| Dijkstra với đống nhị phân | O(m·n·log(m·n)), 200 × 200: 8,46 ms | O(m·n) |

Hai cách cho cùng đáp án 19.697. Nếu robot được đi cả bốn hướng, lưới sẽ có vòng và khi đó mới cần Dijkstra, như ở [[problems/swim-in-rising-water|Swim in Rising Water]].

## Ví dụ chạy được

[TypeScript](../code/neetcode-minimum-path-sum/solution.ts) · [Python](../code/neetcode-minimum-path-sum/solution.py) · [Go](../code/neetcode-minimum-path-sum/solution.go) · [Java](../code/neetcode-minimum-path-sum/solution.java) · [JavaScript](../code/neetcode-minimum-path-sum/solution.js) · [PHP](../code/neetcode-minimum-path-sum/solution.php) · [Rust](../code/neetcode-minimum-path-sum/solution.rs)

```ts
// Từ ô (r, c) tới đích tốn ít nhất bao nhiêu?
function minMemo(grid: Grid): number {
  const m = grid.length, n = grid[0].length
  const cache = new Map<number, number>()
  function cost(r: number, c: number): number {
    if (r === m - 1 && c === n - 1) return grid[r][c]
    const key = r * n + c
    const saved = cache.get(key)
    if (saved !== undefined) return saved
    let best = Infinity
    if (r + 1 < m) best = Math.min(best, cost(r + 1, c))
    if (c + 1 < n) best = Math.min(best, cost(r, c + 1))
    cache.set(key, grid[r][c] + best)
    return grid[r][c] + best
  }
  return cost(0, 0)
}

// Một hàng: row[c] là tổng nhỏ nhất từ góc xuất phát tới ô (r, c).
function minRow(grid: Grid): number {
  const n = grid[0].length
  const row = Array(n).fill(Infinity)
  row[0] = 0
  for (const line of grid) {
    row[0] += line[0]
    for (let c = 1; c < n; c++) row[c] = Math.min(row[c], row[c - 1]) + line[c]
  }
  return row[n - 1]
}
```

```python
def min_memo(grid):
    m, n = len(grid), len(grid[0])

    @lru_cache(maxsize=None)
    def cost(r, c):
        if r == m - 1 and c == n - 1:
            return grid[r][c]
        best = math.inf
        if r + 1 < m:
            best = min(best, cost(r + 1, c))
        if c + 1 < n:
            best = min(best, cost(r, c + 1))
        return grid[r][c] + best

    return cost(0, 0)


def min_row(grid):
    n = len(grid[0])
    row = [math.inf] * n
    row[0] = 0
    for line in grid:
        row[0] += line[0]
        for c in range(1, n):
            row[c] = min(row[c], row[c - 1]) + line[c]
    return row[n - 1]
```

```go
func minMemo(grid [][]int) int {
	m, n := len(grid), len(grid[0])
	cache := make([]int, m*n)
	for i := range cache {
		cache[i] = -1
	}
	var cost func(r, c int) int
	cost = func(r, c int) int {
		if r == m-1 && c == n-1 {
			return grid[r][c]
		}
		if cache[r*n+c] >= 0 {
			return cache[r*n+c]
		}
		best := math.MaxInt
		if r+1 < m {
			best = min(best, cost(r+1, c))
		}
		if c+1 < n {
			best = min(best, cost(r, c+1))
		}
		cache[r*n+c] = grid[r][c] + best
		return cache[r*n+c]
	}
	return cost(0, 0)
}

func minRow(grid [][]int) int {
	n := len(grid[0])
	row := make([]int, n)
	for c := 1; c < n; c++ {
		row[c] = math.MaxInt / 2
	}
	for _, line := range grid {
		row[0] += line[0]
		for c := 1; c < n; c++ {
			row[c] = min(row[c], row[c-1]) + line[c]
		}
	}
	return row[n-1]
}
```

```java
static int minMemo(int[][] grid) {
    int[] cache = new int[grid.length * grid[0].length];
    Arrays.fill(cache, -1);
    return cost(grid, 0, 0, cache);
}

static int cost(int[][] grid, int r, int c, int[] cache) {
    int m = grid.length, n = grid[0].length;
    if (r == m - 1 && c == n - 1) return grid[r][c];
    if (cache[r * n + c] >= 0) return cache[r * n + c];
    int best = Integer.MAX_VALUE;
    if (r + 1 < m) best = Math.min(best, cost(grid, r + 1, c, cache));
    if (c + 1 < n) best = Math.min(best, cost(grid, r, c + 1, cache));
    return cache[r * n + c] = grid[r][c] + best;
}

static int minRow(int[][] grid) {
    int n = grid[0].length;
    int[] row = new int[n];
    Arrays.fill(row, 1, n, Integer.MAX_VALUE);
    for (int[] line : grid) {
        row[0] += line[0];
        for (int c = 1; c < n; c++) row[c] = Math.min(row[c], row[c - 1]) + line[c];
    }
    return row[n - 1];
}
```

```javascript
// Từ ô (r, c) tới đích tốn ít nhất bao nhiêu?
function minMemo(grid) {
  const m = grid.length, n = grid[0].length
  const cache = new Map()
  function cost(r, c) {
    if (r === m - 1 && c === n - 1) return grid[r][c]
    const key = r * n + c
    const saved = cache.get(key)
    if (saved !== undefined) return saved
    let best = Infinity
    if (r + 1 < m) best = Math.min(best, cost(r + 1, c))
    if (c + 1 < n) best = Math.min(best, cost(r, c + 1))
    cache.set(key, grid[r][c] + best)
    return grid[r][c] + best
  }
  return cost(0, 0)
}

// Một hàng: row[c] là tổng nhỏ nhất từ góc xuất phát tới ô (r, c).
function minRow(grid) {
  const n = grid[0].length
  const row = Array(n).fill(Infinity)
  row[0] = 0
  for (const line of grid) {
    row[0] += line[0]
    for (let c = 1; c < n; c++) row[c] = Math.min(row[c], row[c - 1]) + line[c]
  }
  return row[n - 1]
}
```

```php
function minMemo(array $grid): int {
    $m = count($grid);
    $n = count($grid[0]);
    $cache = [];
    $cost = function (int $r, int $c) use (&$cost, &$cache, $grid, $m, $n): int {
        if ($r === $m - 1 && $c === $n - 1) return $grid[$r][$c];
        $key = $r * $n + $c;
        if (isset($cache[$key])) return $cache[$key];
        $best = PHP_INT_MAX;
        if ($r + 1 < $m) $best = min($best, $cost($r + 1, $c));
        if ($c + 1 < $n) $best = min($best, $cost($r, $c + 1));
        return $cache[$key] = $grid[$r][$c] + $best;
    };
    return $cost(0, 0);
}

function minRow(array $grid): int {
    $n = count($grid[0]);
    $row = array_fill(0, $n, PHP_INT_MAX);
    $row[0] = 0;
    foreach ($grid as $line) {
        $row[0] += $line[0];
        for ($c = 1; $c < $n; $c++) $row[$c] = min($row[$c], $row[$c - 1]) + $line[$c];
    }
    return $row[$n - 1];
}
```

```rust
fn min_memo(grid: &[Vec<i32>]) -> i32 {
    fn cost(grid: &[Vec<i32>], r: usize, c: usize, cache: &mut Vec<Option<i32>>) -> i32 {
        let (m, n) = (grid.len(), grid[0].len());
        if r == m - 1 && c == n - 1 {
            return grid[r][c];
        }
        if let Some(saved) = cache[r * n + c] {
            return saved;
        }
        let mut best = i32::MAX;
        if r + 1 < m {
            best = best.min(cost(grid, r + 1, c, cache));
        }
        if c + 1 < n {
            best = best.min(cost(grid, r, c + 1, cache));
        }
        cache[r * n + c] = Some(grid[r][c] + best);
        grid[r][c] + best
    }
    let mut cache = vec![None; grid.len() * grid[0].len()];
    cost(grid, 0, 0, &mut cache)
}

fn min_row(grid: &[Vec<i32>]) -> i32 {
    let n = grid[0].len();
    let mut row = vec![i32::MAX; n];
    row[0] = 0;
    for line in grid {
        row[0] += line[0];
        for c in 1..n {
            row[c] = row[c].min(row[c - 1]) + line[c];
        }
    }
    row[n - 1]
}
```

Các tab trích bản ghi nhớ và bản một hàng. File tải về còn có bản ghi đè lên lưới và vét cạn. Bản TypeScript có thêm tham lam và Dijkstra để đo. Mỗi file chạy 9 ca. Tám ca có đáp án biết trước: hai lưới 3 × 3 (một lưới làm tham lam sai), lưới 1 × 1 bằng 0, một hàng, một cột, lưới 200 × 200 toàn 200 (đáp án 79.800), lưới 200 × 200 toàn 0 và một lưới 4 × 4 có đường quanh co. Mỗi ca còn kiểm tra lưới đầu vào không bị đổi. Ca thứ chín so ba cách với vét cạn trên 300 lưới ngẫu nhiên tới 7 × 7, giá trị 0 đến 9 (sinh bằng Park–Miller).

```text
9/9 ca đúng
Tham lam trên ca thứ hai: 22, đáp án 9
Lưới 13×13: vét cạn 10400599 lượt gọi, 73.5 ms
Lưới 200×200: một hàng 0.23 ms, Dijkstra 8.46 ms, cùng đáp án 19697
```

## Hiểu lầm và bẫy hay gặp

- **Tham lam theo ô kề rẻ hơn.** Sai, như lưới ở trên. Một lựa chọn rẻ lúc đầu có thể dẫn vào vùng đắt.
- **Quên cộng ô xuất phát hoặc ô đích.** Tổng tính mọi ô trên đường, kể cả hai đầu. Lưới `[[0]]` có đáp án 0, lưới `[[5]]` có đáp án 5.
- **Đặt viền bằng 0 hoặc bằng `grid[0][c]`.** Hàng 0 là tổng dồn, không phải giá trị riêng của từng ô.
- **Cộng vào giá trị canh trước khi lấy min.** Trong Java, `Integer.MAX_VALUE + 5` quay vòng thành số âm rất nhỏ, và `min` sẽ chọn nó. Lấy min trước rồi mới cộng, như `min(row[c], row[c-1]) + grid[r][c]`, thì giá trị canh luôn thua. Go dùng `math.MaxInt / 2` để có thêm khoảng an toàn. JavaScript và Python dùng `Infinity`/`math.inf` thì không tràn.
- **Ghi đè lên lưới mà không nói với người gọi.** Hàm chạy đúng một lần, rồi lần gọi sau trên cùng lưới ra số sai. PHP là ngoại lệ, vì mảng của PHP được sao chép khi ghi.
- **Dùng Dijkstra theo phản xạ "đường ngắn nhất".** Đúng nhưng chậm hơn khoảng 37 lần ở lưới 200 × 200. Chỉ cần Dijkstra khi được đi theo hướng tạo ra vòng.
- **Python đệ quy.** Bản ghi nhớ sâu tối đa m + n − 1 ≈ 399 lời gọi, dưới giới hạn 1000 mặc định. Lưới lớn hơn sẽ cần bản một hàng.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao bản một hàng không cần nhánh riêng cho hàng 0?
> `row[c]` bắt đầu bằng giá trị canh vô cực, nên ở hàng đầu `min(row[c], row[c-1])` luôn chọn `row[c-1]`, tức ô trái. Đó chính là tổng dồn.

> [!question]- Lưới `[[1, 3], [1, 5], [4, 2]]` có đáp án bao nhiêu?
> Hàng 0: 1, 4. Hàng 1: 2, min(4, 2) + 5 = 7. Hàng 2: 6, min(7, 6) + 2 = 8. Đáp án 8.

> [!question]- Nếu có ô âm thì bảng còn đúng không? Dijkstra thì sao?
> Bảng vẫn đúng, vì nó chỉ dựa vào thứ tự topo của lưới, không dựa vào dấu của trọng số. Dijkstra thì có thể sai khi có trọng số âm.

> [!question]- Muốn in ra chính đường đi rẻ nhất thì cần giữ gì?
> Cả bảng `best`, hoặc một bảng ghi mỗi ô đến từ trên hay từ trái. Từ ô đích, đi ngược về ô kề có `best` nhỏ hơn cho tới góc xuất phát. Bản một hàng không đủ thông tin cho việc này.

## Tham khảo

- [LeetCode 64: Minimum Path Sum](https://leetcode.com/problems/minimum-path-sum/)
- [Dijkstra's algorithm (Wikipedia)](https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm)
- [Topological sorting (Wikipedia)](https://en.wikipedia.org/wiki/Topological_sorting)
- [PHP: truyền tham chiếu và truyền giá trị](https://www.php.net/manual/en/language.references.pass.php)
