---
title: "Unique Paths II"
description: "Đếm đường đi trên lưới có vật cản bằng bảng cộng ô trên với ô trái, trong đó mỗi ô vật cản bằng 0."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming, grid]
level: intermediate
draft: false
type: problem
lc: 63
sources:
  - https://leetcode.com/problems/unique-paths-ii/
  - https://doc.rust-lang.org/std/primitive.i32.html#method.wrapping_add
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2
  - https://www.php.net/manual/en/language.types.integer.php#language.types.integer.overflow
---

> [!tldr] Đọc nhanh
> - Vẫn là [[problems/unique-paths|Unique Paths]]: mỗi ô bằng ô trên cộng ô trái. Điểm khác duy nhất là **ô vật cản bằng 0**, vì không đường nào đi qua nó.
> - Bẫy lớn nhất là viền. Hàng 0 và cột 0 không còn toàn 1: sau vật cản đầu tiên trên viền, mọi ô phía sau đều bằng 0. Ô xuất phát hoặc ô đích có vật cản thì đáp án là 0.
> - Một mảng dài n là đủ: gặp vật cản thì ghi 0, không thì cộng ô trái vừa tính. Thời gian O(m·n), bộ nhớ O(n).
> - Đề hứa đáp án ≤ 2·10⁹, nhưng không hứa gì về các ô **không tới được đích**. Trên lưới 100 × 100 có tường, một ô như vậy chứa khoảng 5,7·10⁵⁷ đường. Java và Go tràn số im lặng, Rust bản debug thì panic. Đáp án vẫn đúng, vì những ô tràn số không bao giờ cộng vào đích.

> [!info] Bối cảnh
> Bài LeetCode 63 thuộc [[posts/2026-11-27-neetcode-grid-two-strings|ga DP-05: Lưới và hai chuỗi]] trên **tuyến NeetCode: Quy hoạch động**. Nó nối thẳng từ Unique Paths: cùng người giao hàng chỉ đi về phía đông hoặc phía nam, nhưng lần này một vài ngã tư đang sửa đường. Bạn chỉ cần biết mảng hai chiều và vòng lặp lồng nhau.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Lưới m × n có m hàng, n cột. Ô (r, c) nằm ở hàng r, cột c, đếm từ 0. Ô có giá trị 1 là vật cản, 0 là ô trống.
> - [[concepts/grid-path-dp|Grid Path DP]] đặt một giá trị cho mỗi ô và tính nó từ các ô bước vào được ô đó.
> - [[concepts/memoization|Ghi nhớ kết quả]] (memoization) lưu đáp án của một ô ở lần hỏi đầu tiên.
> - [[concepts/rolling-state|Trạng thái cuộn]] dùng lại một mảng cho mọi hàng, ghi đè hàng cũ khi không ai cần đọc nó nữa.
> - **Tràn số** xảy ra khi kết quả phép cộng vượt quá giá trị lớn nhất kiểu số chứa được. Tùy ngôn ngữ, giá trị quay vòng thành số âm, đổi sang số thực, hoặc chương trình dừng với lỗi.

## Hình dung trước: khu phố có vài ngã tư đang sửa đường

Người giao hàng vẫn đi từ góc tây bắc tới góc đông nam, mỗi lượt một block về phía đông hoặc phía nam. Vài ngã tư đang rào lại sửa đường. Đứng ở một ngã tư còn mở, số lộ trình tới đây vẫn là tổng số lộ trình tới ngã tư phía bắc và ngã tư phía tây. Ngã tư bị rào thì có 0 lộ trình, nên nó không góp gì cho các ngã tư sau.

| Đời thường | Khái niệm |
|---|---|
| Ngã tư ở hàng r, cột c | Ô (r, c) |
| Ngã tư đang rào | Ô có giá trị 1, số đường bằng 0 |
| Số lộ trình tới một ngã tư mở | `row[c]` sau khi xử lý hàng r |
| Đến từ phía bắc hoặc phía tây | Ô trên và ô trái |
| Phố biên bị rào ở một đoạn | Mọi ô sau vật cản đầu tiên trên viền đều bằng 0 |
| Khu phố phía sau một bức tường, không còn lối ra đích | Ô không tới được đích: giá trị có thể rất lớn nhưng không ảnh hưởng đáp án |

```mermaid
flowchart TB
  A["Ô trên: 2 đường"]
  B["Ô trái: vật cản, 0 đường"]
  C["Ô (r, c): 2 + 0 = 2"]
  D["Ô (r, c) là vật cản:<br/>ghi 0, bỏ qua tổng"]
  A --> C
  B --> C
  C ~~~ D
```

## Vấn đề: đếm lộ trình khi có ô bị chặn

Cho lưới `grid` m hàng, n cột với 1 ≤ m, n ≤ 100, mỗi ô là 0 (trống) hoặc 1 (vật cản). Robot đứng ở ô trên cùng bên trái, cần tới ô dưới cùng bên phải, mỗi bước sang phải hoặc xuống dưới một ô, và không được bước vào ô vật cản. Trả về số đường đi khác nhau. Đề bảo đảm đáp án không vượt quá 2·10⁹. Ví dụ lưới 3 × 3 có một vật cản ở giữa còn 2 đường: đi vòng theo mép trên rồi xuống, hoặc theo mép trái rồi sang. [Đề gốc LeetCode 63](https://leetcode.com/problems/unique-paths-ii/)

Mình từng nghĩ chỉ cần chép lời giải Unique Paths rồi thêm một dòng `if (grid[r][c] === 1) ways[r][c] = 0`. Hóa ra phần dễ sai lại là phần mình chép nguyên: dòng khởi tạo viền toàn 1.

## Cơ chế

### Vét cạn, rồi ghi nhớ theo ô

`walk(r, c)` trả số đường từ (r, c) tới đích. Ra ngoài lưới hoặc gặp vật cản thì trả 0. Ở đích thì trả 1. Còn lại thì cộng hai hướng. Không ghi nhớ thì số lời gọi tăng theo hàm mũ: trên lưới 13 × 13 không vật cản, bản vét cạn đi vào hàm 15.392.887 lần.

Số đường từ (r, c) tới đích không phụ thuộc mình tới (r, c) bằng cách nào, nên lưu `walk(r, c)` theo ô thì mỗi ô chỉ tính một lần. Thời gian và bộ nhớ O(m·n), ngăn xếp sâu tối đa m + n lời gọi.

Bản ghi nhớ có một tính chất hay: mọi giá trị nó lưu đều ≤ đáp án. Ghép một đường bất kỳ từ xuất phát tới (r, c) với các đường từ (r, c) tới đích thì được các đường khác nhau tới đích. Nên `walk(r, c)` không thể lớn hơn đáp án. Bản này không bao giờ tràn số.

### Bảng từ góc xuất phát

Đảo chiều: `ways[r][c]` là số đường từ xuất phát tới (r, c). Ô vật cản bằng 0. Ô xuất phát bằng 1 nếu trống. Mọi ô trống khác bằng ô trên cộng ô trái, ô nào nằm ngoài lưới thì tính là 0. Cách viết này **không đặt sẵn viền**: hàng 0 tự nhận từ ô trái, cột 0 tự nhận từ ô trên, nên một vật cản trên viền tự động làm 0 mọi ô phía sau nó.

```mermaid
flowchart TB
  A["Lưới 3 × 4, vật cản ở (0, 2) và (1, 1)"]
  B["Hàng 0: 1 1 0 0"]
  C["Hàng 1: 1 0 0 0"]
  D["Hàng 2: 1 1 1 1"]
  E["Đáp án: ô cuối = 1"]
  A --> B --> C --> D --> E
```

Ở hàng 0, vật cản tại cột 2 làm cột 3 cũng thành 0, dù cột 3 không bị chặn. Bản Unique Paths đặt viền toàn 1 sẽ đếm sai ở đây.

### Một hàng là đủ

Giữ mảng `row` dài n, ban đầu `row[0] = 1`, còn lại 0. Với mỗi hàng, quét c từ trái sang: gặp vật cản thì `row[c] = 0`, còn không thì `row[c] += row[c-1]` (với c > 0). Trước khi ghi, `row[c]` là ô trên. `row[c-1]` vừa được cập nhật nên là ô trái của hàng hiện tại. Ô xuất phát bị chặn thì `row[0]` thành 0 ngay ở hàng đầu, và cả bảng ra 0.

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Vét cạn | hàm mũ | O(m + n) ngăn xếp |
| Ghi nhớ theo ô | O(m·n) | O(m·n) |
| Bảng đầy đủ | O(m·n) | O(m·n) |
| Một hàng | O(m·n) | O(n) |

Công thức tổ hợp C(m + n − 2, m − 1) của Unique Paths không dùng được nữa, vì vật cản phá tính đối xứng của lưới.

### Ô không tới được đích có thể rất lớn

Đề chỉ hứa đáp án ≤ 2·10⁹. Bảng tính từ xuất phát thì tính cả những ô không bao giờ dẫn tới đích. Mình dựng lưới 100 × 100 có một bức tường ở cột 98, từ hàng 1 tới hàng 99. Đường duy nhất tới đích là đi hết hàng 0 rồi đi xuống theo cột 99, nên đáp án là 1. Nhưng khu bên trái tường gần như là một lưới 99 × 98 trống, và ô lớn nhất ở đó có khoảng 5,659·10⁵⁷ đường.

Đáp án vẫn đúng nhờ một nhận xét. Nếu ô A góp vào ô B (B nằm ngay dưới hoặc ngay phải A) và B tới được đích, thì A cũng tới được đích. Vậy mọi ô góp vào đích đều có giá trị ≤ đáp án, và đều không tràn. Phép cộng số nguyên có dấu bù hai đúng theo modulo 2³² hoặc 2⁶⁴, nên các ô tràn số không làm sai các ô không tràn. Mình đã chạy thử từng ngôn ngữ trên lưới có tường đó:

| Ngôn ngữ | Ô không tới được đích | Đáp án |
|---|---|---|
| Java `int`, Go `int` | quay vòng, có ô thành số âm | 1 |
| PHP | `int` tự đổi sang `float` | `int(1)` |
| JavaScript, TypeScript | số thực khoảng 5,7·10⁵⁷, mất chính xác | 1 |
| Python | số nguyên lớn chính xác | 1 |
| Rust `+` bản debug (không `-O`) | panic: `attempt to add with overflow` | dừng chương trình |
| Rust `wrapping_add` | quay vòng như Java | 1 |

Bản ghi nhớ đi từ ô tới đích nên không gặp vấn đề này: các ô không tới được đích trả 0.

## Ví dụ chạy được

[TypeScript](../code/neetcode-unique-paths-ii/solution.ts) · [Python](../code/neetcode-unique-paths-ii/solution.py) · [Go](../code/neetcode-unique-paths-ii/solution.go) · [Java](../code/neetcode-unique-paths-ii/solution.java) · [JavaScript](../code/neetcode-unique-paths-ii/solution.js) · [PHP](../code/neetcode-unique-paths-ii/solution.php) · [Rust](../code/neetcode-unique-paths-ii/solution.rs)

```ts
// Đi từ ô (r, c) tới đích có bao nhiêu đường? Mọi giá trị đều ≤ đáp án.
function pathsMemo(grid: Grid): number {
  const m = grid.length, n = grid[0].length
  const cache = new Map<number, number>()
  function walk(r: number, c: number): number {
    if (r >= m || c >= n || grid[r][c] === 1) return 0
    if (r === m - 1 && c === n - 1) return 1
    const key = r * n + c
    const saved = cache.get(key)
    if (saved !== undefined) return saved
    const total = walk(r + 1, c) + walk(r, c + 1)
    cache.set(key, total)
    return total
  }
  return walk(0, 0)
}

// Một hàng: row[c] là số đường từ góc xuất phát tới ô (r, c).
function pathsRow(grid: Grid): number {
  const n = grid[0].length
  const row = Array(n).fill(0)
  row[0] = 1
  for (const line of grid) {
    for (let c = 0; c < n; c++) {
      if (line[c] === 1) row[c] = 0
      else if (c > 0) row[c] += row[c - 1]
    }
  }
  return row[n - 1]
}
```

```python
def paths_memo(grid):
    m, n = len(grid), len(grid[0])

    @lru_cache(maxsize=None)
    def walk(r, c):
        if r >= m or c >= n or grid[r][c] == 1:
            return 0
        if r == m - 1 and c == n - 1:
            return 1
        return walk(r + 1, c) + walk(r, c + 1)

    return walk(0, 0)


def paths_row(grid):
    n = len(grid[0])
    row = [0] * n
    row[0] = 1
    for line in grid:
        for c in range(n):
            if line[c] == 1:
                row[c] = 0
            elif c > 0:
                row[c] += row[c - 1]
    return row[n - 1]
```

```go
func pathsMemo(grid [][]int) int {
	m, n := len(grid), len(grid[0])
	cache := make([]int, m*n)
	for i := range cache {
		cache[i] = -1
	}
	var walk func(r, c int) int
	walk = func(r, c int) int {
		if r >= m || c >= n || grid[r][c] == 1 {
			return 0
		}
		if r == m-1 && c == n-1 {
			return 1
		}
		if cache[r*n+c] >= 0 {
			return cache[r*n+c]
		}
		cache[r*n+c] = walk(r+1, c) + walk(r, c+1)
		return cache[r*n+c]
	}
	return walk(0, 0)
}

func pathsRow(grid [][]int) int {
	n := len(grid[0])
	row := make([]int, n)
	row[0] = 1
	for _, line := range grid {
		for c := 0; c < n; c++ {
			if line[c] == 1 {
				row[c] = 0
			} else if c > 0 {
				row[c] += row[c-1]
			}
		}
	}
	return row[n-1]
}
```

```java
static int pathsMemo(int[][] grid) {
    int m = grid.length, n = grid[0].length;
    int[] cache = new int[m * n];
    Arrays.fill(cache, -1);
    return walk(grid, 0, 0, cache);
}

static int walk(int[][] grid, int r, int c, int[] cache) {
    int m = grid.length, n = grid[0].length;
    if (r >= m || c >= n || grid[r][c] == 1) return 0;
    if (r == m - 1 && c == n - 1) return 1;
    if (cache[r * n + c] >= 0) return cache[r * n + c];
    return cache[r * n + c] = walk(grid, r + 1, c, cache) + walk(grid, r, c + 1, cache);
}

static int pathsRow(int[][] grid) {
    int n = grid[0].length;
    int[] row = new int[n];
    row[0] = 1;
    for (int[] line : grid) {
        for (int c = 0; c < n; c++) {
            if (line[c] == 1) row[c] = 0;
            else if (c > 0) row[c] += row[c - 1];
        }
    }
    return row[n - 1];
}
```

```javascript
// Đi từ ô (r, c) tới đích có bao nhiêu đường? Mọi giá trị đều ≤ đáp án.
function pathsMemo(grid) {
  const m = grid.length, n = grid[0].length
  const cache = new Map()
  function walk(r, c) {
    if (r >= m || c >= n || grid[r][c] === 1) return 0
    if (r === m - 1 && c === n - 1) return 1
    const key = r * n + c
    const saved = cache.get(key)
    if (saved !== undefined) return saved
    const total = walk(r + 1, c) + walk(r, c + 1)
    cache.set(key, total)
    return total
  }
  return walk(0, 0)
}

// Một hàng: row[c] là số đường từ góc xuất phát tới ô (r, c).
function pathsRow(grid) {
  const n = grid[0].length
  const row = Array(n).fill(0)
  row[0] = 1
  for (const line of grid) {
    for (let c = 0; c < n; c++) {
      if (line[c] === 1) row[c] = 0
      else if (c > 0) row[c] += row[c - 1]
    }
  }
  return row[n - 1]
}
```

```php
function pathsMemo(array $grid): int {
    $m = count($grid);
    $n = count($grid[0]);
    $cache = [];
    $walk = function (int $r, int $c) use (&$walk, &$cache, $grid, $m, $n): int {
        if ($r >= $m || $c >= $n || $grid[$r][$c] === 1) return 0;
        if ($r === $m - 1 && $c === $n - 1) return 1;
        $key = $r * $n + $c;
        return $cache[$key] ??= $walk($r + 1, $c) + $walk($r, $c + 1);
    };
    return $walk(0, 0);
}

function pathsRow(array $grid): int {
    $n = count($grid[0]);
    $row = array_fill(0, $n, 0);
    $row[0] = 1;
    foreach ($grid as $line) {
        for ($c = 0; $c < $n; $c++) {
            if ($line[$c] === 1) $row[$c] = 0;
            elseif ($c > 0) $row[$c] += $row[$c - 1];
        }
    }
    return $row[$n - 1];
}
```

```rust
fn paths_memo(grid: &[Vec<i32>]) -> i32 {
    fn walk(grid: &[Vec<i32>], r: usize, c: usize, cache: &mut Vec<Option<i32>>) -> i32 {
        let (m, n) = (grid.len(), grid[0].len());
        if r >= m || c >= n || grid[r][c] == 1 {
            return 0;
        }
        if r == m - 1 && c == n - 1 {
            return 1;
        }
        if let Some(saved) = cache[r * n + c] {
            return saved;
        }
        let total = walk(grid, r + 1, c, cache) + walk(grid, r, c + 1, cache);
        cache[r * n + c] = Some(total);
        total
    }
    let mut cache = vec![None; grid.len() * grid[0].len()];
    walk(grid, 0, 0, &mut cache)
}

fn paths_row(grid: &[Vec<i32>]) -> i32 {
    let n = grid[0].len();
    let mut row = vec![0i32; n];
    row[0] = 1;
    for line in grid {
        for c in 0..n {
            if line[c] == 1 {
                row[c] = 0;
            } else if c > 0 {
                // Ô không tới được đích có thể vượt i32; wrapping_add giữ đúng các ô tới được.
                row[c] = row[c].wrapping_add(row[c - 1]);
            }
        }
    }
    row[n - 1]
}
```

Các tab trích bản ghi nhớ và bản một hàng. File tải về còn có bảng đầy đủ và vét cạn. Mỗi file chạy 10 ca. Chín ca có đáp án biết trước: vật cản ở giữa, vật cản ở ô xuất phát, ở ô đích, trên hàng 0, trên cột 0, lưới 1 × 1, lưới 17 × 18 trống (đáp án 1.166.803.110) và lưới 100 × 100 có tường. Ca thứ mười so ba cách với vét cạn trên 300 lưới ngẫu nhiên tới 8 × 8, khoảng một phần tư số ô là vật cản (sinh bằng Park–Miller). Bản TypeScript in thêm hai dòng đo:

```text
10/10 ca đúng
Lưới 13×13: vét cạn 15392887 lượt gọi, 76.8 ms; một hàng 0.0011 ms
Lưới có tường: ô lớn nhất 5.659e+57 đường, đáp án vẫn là 1
```

## Hiểu lầm và bẫy hay gặp

- **Chép viền toàn 1 từ Unique Paths.** Hàng `1 1 [vật cản] 1` là sai: ô sau vật cản phải là 0. Bỏ hẳn bước đặt viền và để hàng 0, cột 0 tự tính từ ô trái hoặc ô trên thì không phải nhớ trường hợp này.
- **Quên ô xuất phát có thể là vật cản.** `row[0] = 1` rồi bắt đầu từ ô (0, 1) sẽ trả 1 cho lưới `[[1]]`. Phải xét ô (0, 0) như mọi ô khác.
- **Quên ô đích có thể là vật cản.** Bản ghi nhớ kiểm tra vật cản trước khi kiểm tra "đã tới đích", nên ô đích bị chặn trả 0.
- **Nghĩ rằng "đáp án ≤ 2·10⁹" nghĩa là mọi ô đều nhỏ.** Không đúng với bảng tính từ xuất phát, như lưới có tường ở trên. Java `int` và Go `int` vẫn ra đúng nhờ quay vòng. Rust nên dùng `wrapping_add` để nói rõ ý định, vì `+` ở bản debug sẽ panic.
- **PHP đổi kiểu im lặng.** Khi vượt `PHP_INT_MAX`, phép cộng trả về `float`. Với `declare(strict_types=1)` và kiểu trả về `int`, hàm chỉ lỗi nếu một ô `float` chảy vào đích, và điều đó không xảy ra.
- **Dùng công thức tổ hợp.** C(m + n − 2, m − 1) chỉ đúng khi không có vật cản nào.
- **Python đệ quy.** Ngăn xếp sâu tối đa m + n ≈ 200 lời gọi, dưới giới hạn 1000 mặc định, nên `lru_cache` dùng được ở đây.

## Câu hỏi tự kiểm tra

> [!question]- Lưới 1 × 5 là `[0, 0, 1, 0, 0]`. Bản một hàng ra bao nhiêu, và ô cuối của hàng tính ra sao?
> Ra 0. `row` sau hàng duy nhất là `1 1 0 0 0`: vật cản ghi 0 ở cột 2, cột 3 cộng ô trái là 0, cột 4 cũng vậy.

> [!question]- Vì sao các ô của bản ghi nhớ không bao giờ vượt đáp án?
> Mỗi đường từ (r, c) tới đích ghép với một đường cố định từ xuất phát tới (r, c) cho ra một đường khác nhau tới đích. Ô không tới được từ xuất phát thì không bao giờ được gọi.

> [!question]- Trên lưới có tường, ô lớn nhất vượt mọi kiểu số nguyên 64 bit. Vì sao Go vẫn in đúng đáp án 1?
> Phép cộng số nguyên của Go quay vòng theo modulo 2⁶⁴. Ô tới được đích có giá trị thật ≤ 1 nên được tính đúng, còn các ô tràn số không góp vào ô nào tới được đích.

> [!question]- Nếu robot được đi cả bốn hướng thì bảng này còn dùng được không?
> Không. Khi đó lưới có vòng, không còn thứ tự điền nào bảo đảm ô cần đọc đã có giá trị, và số đường có thể là vô hạn nếu được đi lại một ô.

## Tham khảo

- [LeetCode 63: Unique Paths II](https://leetcode.com/problems/unique-paths-ii/)
- [Rust `i32::wrapping_add`](https://doc.rust-lang.org/std/primitive.i32.html#method.wrapping_add)
- [Java SE 21, §15.18.2: phép cộng số nguyên tràn số](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2)
- [PHP: tràn số nguyên](https://www.php.net/manual/en/language.types.integer.php#language.types.integer.overflow)
