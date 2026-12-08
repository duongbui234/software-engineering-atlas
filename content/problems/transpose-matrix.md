---
title: "Transpose Matrix"
description: "Lật một ma trận m × n qua đường chéo chính để ra ma trận n × m: ô (i, j) sang ô (j, i). Ma trận vuông tráo được tại chỗ; ma trận chữ nhật phải cấp mảng mới, hoặc đi theo vòng hoán vị trên mảng phẳng."
date: 2026-12-08
tags: [algorithms, neetcode, matrices]
type: problem
lc: 867
level: beginner
draft: false
sources:
  - https://leetcode.com/problems/transpose-matrix/
  - https://en.wikipedia.org/wiki/In-place_matrix_transposition
  - https://www.php.net/manual/en/function.array-map.php
---

> [!tldr] Đọc nhanh
> - Transpose là lật ma trận qua đường chéo chính: ô `(i, j)` sang ô `(j, i)`. Ma trận `m × n` thành ma trận `n × m`, hàng cũ thành cột mới.
> - Lời giải chuẩn: cấp ma trận mới `n × m`, gán `res[j][i] = matrix[i][j]`. O(m·n) thời gian và bộ nhớ, và không thể nhanh hơn vì phải ghi đủ m·n ô.
> - Mẹo [[concepts/in-place-transpose|tráo nửa trên đường chéo]] của Rotate Image chỉ dùng được khi `m = n`. Ma trận chữ nhật đổi cả hình dạng, nên không có chỗ để tráo.
> - Nếu ma trận nằm phẳng trong một mảng (hàng nối hàng), vẫn transpose tại chỗ được: phần tử ở vị trí `p = i·n + j` phải sang `j·m + i`, và phép chuyển chỗ đó tách thành các **vòng**. Đi hết từng vòng là xong.
> - Bẫy hay gặp nhất nằm ở cách cấp mảng hai chiều: `Array(n).fill(row)` trong JS hay `[[0] * m] * n` trong Python cho mọi hàng dùng chung một mảng.

> [!info] Bối cảnh
> Đây là bài LeetCode 867, thuộc [[posts/2026-11-28-neetcode-matrices|ga MISC-06: Ma trận]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Các bài khác trong ga dùng chính ma trận làm bộ nhớ phụ. Bài này là trường hợp ngược lại: ma trận đổi hình dạng, nên lời giải gọn nhất là cấp mảng mới. Bạn chỉ cần biết mảng hai chiều và hai vòng lặp lồng nhau.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Ma trận `m × n`** có m hàng và n cột. Ô `(i, j)` nằm ở hàng i, cột j, đếm từ 0.
> - **Đường chéo chính** là các ô `(i, i)`. Transpose giữ nguyên các ô này.
> - [[concepts/in-place-transpose|In-Place Transpose]] là tráo `a[i][j]` với `a[j][i]` cho `i < j`, không cấp mảng phụ. Chỉ đúng cho ma trận vuông.
> - **Hàng nối hàng** (row-major) là cách cất ma trận trong một mảng phẳng: ô `(i, j)` của ma trận n cột nằm ở vị trí `i·n + j`.
> - **Vòng hoán vị** (permutation cycle) là một chuỗi vị trí `p₁ → p₂ → … → p₁`, mỗi phần tử phải dời sang vị trí kế tiếp trong chuỗi.

## Hình dung trước: lật bảng điểm của lớp

Một cô giáo có bảng điểm: mỗi hàng là một học sinh, mỗi cột là một môn. Phòng đào tạo lại muốn bảng theo chiều ngược: mỗi hàng là một môn, mỗi cột là một học sinh. Cô không cần tính lại điểm nào, chỉ chép mỗi ô sang chỗ mới: điểm của học sinh i môn j nằm ở hàng j, cột i của bảng mới. Lớp 30 học sinh, 5 môn thì bảng cũ 30 × 5, bảng mới 5 × 30, nên cô phải kẻ một tờ mới. Chỉ khi số học sinh bằng số môn, cô mới tráo được ngay trên tờ cũ.

| Đời thường | Khái niệm |
|---|---|
| Bảng điểm cũ, hàng là học sinh | `matrix`, m × n |
| Bảng mới, hàng là môn | Kết quả, n × m |
| Chép điểm học sinh i môn j sang hàng j, cột i | `res[j][i] = matrix[i][j]` |
| Phải kẻ tờ mới vì bảng đổi hình | Cấp mảng mới khi `m ≠ n` |
| Bảng vuông: tráo hai ô đối xứng ngay trên tờ cũ | [[concepts/in-place-transpose\|In-Place Transpose]] |
| Ô có số học sinh bằng số thứ tự môn | Đường chéo chính, không đổi |

```mermaid
flowchart TB
  A["Ma trận m × n"]
  B["m = n?"]
  C["Tráo đối xứng<br/>với i < j"]
  D["Nằm phẳng<br/>trong một mảng?"]
  E["Đi theo<br/>vòng hoán vị"]
  F["Cấp mảng<br/>mới n × m"]
  A --> B
  B -- "có" --> C
  B -- "không" --> D
  D -- "có" --> E
  D -- "không" --> F
```

## Vấn đề: lật ma trận qua đường chéo

Cho ma trận số nguyên `matrix` cỡ `m × n`, với 1 ≤ m, n ≤ 1000, m·n ≤ 10⁵, mỗi ô từ −10⁹ tới 10⁹. Trả về ma trận chuyển vị: ma trận `n × m` mà ô `(j, i)` bằng ô `(i, j)` của bản gốc. [Đề gốc LeetCode 867](https://leetcode.com/problems/transpose-matrix/)

Với `[[1, 2, 3], [4, 5, 6]]` (2 × 3), kết quả là `[[1, 4], [2, 5], [3, 6]]` (3 × 2). Cột đầu `1, 4` của bản gốc thành hàng đầu của kết quả.

Mình từng nghĩ có thể dùng lại mẹo của Rotate Image: tráo `a[i][j]` với `a[j][i]` ngay trên mảng gốc. Với ma trận 2 × 3, ô `(0, 2)` phải tráo với ô `(2, 0)`, mà hàng 2 không tồn tại. Đề cho ma trận chữ nhật, nên kết quả có hình khác bản gốc, và mẹo tráo tại chỗ chỉ còn dùng được khi `m = n`.

## Cơ chế

### Cách 1: cấp ma trận mới

Cấp `res` cỡ `n × m`. Đi mọi ô `(i, j)` của bản gốc, gán `res[j][i] = matrix[i][j]`. Mỗi ô được đọc một lần và ghi một lần.

Thời gian O(m·n), bộ nhớ O(m·n) cho kết quả. Đây cũng là cận dưới: kết quả có m·n ô, nên lời giải nào cũng phải ghi ít nhất từng ấy lần. Đề trả về một ma trận mới, nên bộ nhớ của kết quả không tính là bộ nhớ phụ.

Thứ tự vòng lặp không đổi kết quả. Vòng ngoài theo i thì đọc bản gốc theo hàng, ghi kết quả theo cột. Vòng ngoài theo j thì ngược lại. Mình đã đo cả hai với ma trận 2000 × 2000 trên Node 24: chênh lệch nhiều nhất khoảng 1,5 lần và thu hẹp dần qua các lần chạy, nên không đáng chọn.

### Cách 2: ma trận vuông, tráo tại chỗ

Khi `m = n`, kết quả có cùng hình dạng. Tráo `a[i][j]` với `a[j][i]` cho mọi `i < j` là đủ. Đó là [[concepts/in-place-transpose|In-Place Transpose]] của [[problems/rotate-image|Rotate Image]]. Chỉ đi nửa trên đường chéo, vì đi cả hai nửa thì mỗi cặp bị tráo hai lần và về lại chỗ cũ.

O(n²) thời gian, O(1) bộ nhớ phụ. Với bài này nó chỉ là một nhánh phụ cho ma trận vuông, vì đề không bắt làm tại chỗ.

### Cách 3: ma trận chữ nhật trên mảng phẳng, đi theo vòng

Thư viện số học thường cất ma trận trong **một mảng phẳng**, hàng nối hàng. Ma trận `m × n` chiếm m·n ô. Ô `(i, j)` nằm ở `p = i·n + j`. Sau transpose, kết quả `n × m` cũng nằm trong m·n ô đó, và ô `(i, j)` cũ phải sang vị trí `j·m + i`. Từ `p` tính ra `i = ⌊p / n⌋`, `j = p mod n`, nên vị trí mới là:

```text
next(p) = (p mod n) · m + ⌊p / n⌋
```

`next` là một hoán vị của các vị trí. Mọi hoán vị đều tách thành các vòng rời nhau. Cầm phần tử ở đầu một vòng, đặt nó vào `next(p)`, nhặt phần tử đang nằm ở đó lên, đi tiếp tới khi về lại vị trí đầu. Mỗi phần tử chỉ dời đúng một lần. Vị trí 0 và vị trí m·n − 1 luôn đứng yên.

Với ma trận 2 × 3 trong mảng `[1, 2, 3, 4, 5, 6]`: vị trí 0 và 5 đứng yên, các vị trí còn lại tạo một vòng `1 → 2 → 4 → 3 → 1`.

```mermaid
flowchart TB
  S["Mảng phẳng 2 × 3<br/>[1, 2, 3, 4, 5, 6]"]
  A["Cầm 2 ở vị trí 1<br/>next(1) = 2"]
  B["Đặt 2 vào vị trí 2<br/>nhặt 3, next(2) = 4"]
  C["Đặt 3 vào vị trí 4<br/>nhặt 5, next(4) = 3"]
  D["Đặt 5 vào vị trí 3<br/>nhặt 4, next(3) = 1"]
  E["Đặt 4 vào vị trí 1<br/>về đầu vòng"]
  F["[1, 4, 2, 5, 3, 6]<br/>tức 3 × 2"]
  S --> A --> B --> C --> D --> E --> F
```

Để biết vị trí nào đã dời rồi, code giữ một mảng đánh dấu `done` cỡ m·n bit. Như vậy bộ nhớ phụ là m·n bit chứ chưa phải O(1). Có những bản O(1) thật, chỉ xử lý một vòng khi vị trí đầu là vị trí nhỏ nhất của vòng đó. Đổi lại, chúng phải đi thử dọc vòng để kiểm, nên chậm hơn. Bài viết Wikipedia trong phần tham khảo liệt kê các cách đó. Với LeetCode, cách 1 là đủ. Cách 3 đáng biết vì nó là cách các thư viện như NumPy hay BLAS phải nghĩ tới khi ma trận lớn tới mức không cấp được bản thứ hai.

| Cách | Thời gian | Bộ nhớ phụ | Dùng khi |
|---|---|---|---|
| Cấp ma trận mới | O(m·n) | O(m·n) cho kết quả | luôn dùng được |
| Tráo nửa trên đường chéo | O(n²) | O(1) | chỉ khi m = n |
| Vòng hoán vị trên mảng phẳng | O(m·n) | m·n bit đánh dấu | ma trận phẳng, không cấp được bản thứ hai |

## Ví dụ chạy được

[TypeScript](../code/neetcode-transpose-matrix/solution.ts) · [Python](../code/neetcode-transpose-matrix/solution.py) · [Go](../code/neetcode-transpose-matrix/solution.go) · [Java](../code/neetcode-transpose-matrix/solution.java) · [JavaScript](../code/neetcode-transpose-matrix/solution.js) · [PHP](../code/neetcode-transpose-matrix/solution.php) · [Rust](../code/neetcode-transpose-matrix/solution.rs)

```ts
// Cách 1: ma trận mới n × m. Ô (i, j) của bản gốc sang ô (j, i) của bản mới.
function transpose(matrix: number[][]): number[][] {
    const m = matrix.length, n = matrix[0].length
    // mỗi hàng là một mảng riêng; Array(n).fill(new Array(m)) sẽ dùng chung một hàng
    const res = Array.from({ length: n }, () => new Array<number>(m))
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) res[j][i] = matrix[i][j]
    }
    return res
}

// Cách 2: chỉ khi m = n. Tráo a[i][j] với a[j][i] ở nửa trên đường chéo, ngay trên bản gốc.
function transposeSquareInPlace(a: number[][]): void {
    const n = a.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const t = a[i][j]; a[i][j] = a[j][i]; a[j][i] = t
        }
    }
}

// Cách 3: ma trận chữ nhật nằm phẳng trong một mảng (hàng nối hàng).
// Ô ở vị trí p = i·n + j phải sang vị trí j·m + i. Phép chuyển chỗ này tách thành
// các vòng; đi hết từng vòng, mỗi bước đặt phần tử đang cầm vào chỗ mới.
function transposeFlatInPlace(buf: number[], m: number, n: number): void {
    const size = m * n
    const done = new Uint8Array(size)
    for (let start = 1; start < size - 1; start++) { // ô đầu và ô cuối không đổi chỗ
        if (done[start]) continue
        let p = start, carry = buf[start]
        do {
            const next = (p % n) * m + Math.floor(p / n)
            const t = buf[next]; buf[next] = carry; carry = t
            done[next] = 1
            p = next
        } while (p !== start)
    }
}
```

```python
# Cách 1: ma trận mới n × m. Ô (i, j) của bản gốc sang ô (j, i) của bản mới.
def transpose(matrix: list[list[int]]) -> list[list[int]]:
    m, n = len(matrix), len(matrix[0])
    # mỗi hàng là một list riêng; [[0] * m] * n sẽ dùng chung một hàng
    res = [[0] * m for _ in range(n)]
    for i in range(m):
        for j in range(n):
            res[j][i] = matrix[i][j]
    return res


# Cùng việc đó trong một dòng. zip(*matrix) trả tuple, nên đổi từng hàng sang list.
def transpose_zip(matrix: list[list[int]]) -> list[list[int]]:
    return [list(row) for row in zip(*matrix)]


# Cách 2: chỉ khi m = n. Tráo a[i][j] với a[j][i] ở nửa trên đường chéo, ngay trên bản gốc.
def transpose_square_in_place(a: list[list[int]]) -> None:
    n = len(a)
    for i in range(n):
        for j in range(i + 1, n):
            a[i][j], a[j][i] = a[j][i], a[i][j]


# Cách 3: ma trận chữ nhật nằm phẳng trong một mảng (hàng nối hàng).
# Ô ở vị trí p = i·n + j phải sang vị trí j·m + i. Phép chuyển chỗ này tách thành
# các vòng; đi hết từng vòng, mỗi bước đặt phần tử đang cầm vào chỗ mới.
def transpose_flat_in_place(buf: list[int], m: int, n: int) -> None:
    size = m * n
    done = bytearray(size)
    for start in range(1, size - 1):  # ô đầu và ô cuối không đổi chỗ
        if done[start]:
            continue
        p, carry = start, buf[start]
        while True:
            nxt = (p % n) * m + p // n
            buf[nxt], carry = carry, buf[nxt]
            done[nxt] = 1
            p = nxt
            if p == start:
                break
```

```go
// Cách 1: ma trận mới n × m. Ô (i, j) của bản gốc sang ô (j, i) của bản mới.
func transpose(matrix [][]int) [][]int {
	m, n := len(matrix), len(matrix[0])
	// make([][]int, n) chỉ tạo n hàng nil; mỗi hàng phải được cấp riêng
	res := make([][]int, n)
	for j := range res {
		res[j] = make([]int, m)
	}
	for i := 0; i < m; i++ {
		for j := 0; j < n; j++ {
			res[j][i] = matrix[i][j]
		}
	}
	return res
}

// Cách 2: chỉ khi m = n. Tráo a[i][j] với a[j][i] ở nửa trên đường chéo, ngay trên bản gốc.
func transposeSquareInPlace(a [][]int) {
	n := len(a)
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			a[i][j], a[j][i] = a[j][i], a[i][j]
		}
	}
}

// Cách 3: ma trận chữ nhật nằm phẳng trong một mảng (hàng nối hàng).
// Ô ở vị trí p = i·n + j phải sang vị trí j·m + i. Phép chuyển chỗ này tách thành
// các vòng; đi hết từng vòng, mỗi bước đặt phần tử đang cầm vào chỗ mới.
func transposeFlatInPlace(buf []int, m, n int) {
	size := m * n
	done := make([]bool, size)
	for start := 1; start < size-1; start++ { // ô đầu và ô cuối không đổi chỗ
		if done[start] {
			continue
		}
		p, carry := start, buf[start]
		for {
			next := (p%n)*m + p/n
			buf[next], carry = carry, buf[next]
			done[next] = true
			p = next
			if p == start {
				break
			}
		}
	}
}
```

```java
// Cách 1: ma trận mới n × m. Ô (i, j) của bản gốc sang ô (j, i) của bản mới.
static int[][] transpose(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    int[][] res = new int[n][m]; // n hàng, m cột: ngược với bản gốc
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) res[j][i] = matrix[i][j];
    }
    return res;
}

// Cách 2: chỉ khi m = n. Tráo a[i][j] với a[j][i] ở nửa trên đường chéo, ngay trên bản gốc.
static void transposeSquareInPlace(int[][] a) {
    int n = a.length;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int t = a[i][j]; a[i][j] = a[j][i]; a[j][i] = t;
        }
    }
}

// Cách 3: ma trận chữ nhật nằm phẳng trong một mảng (hàng nối hàng).
// Ô ở vị trí p = i·n + j phải sang vị trí j·m + i. Phép chuyển chỗ này tách thành
// các vòng; đi hết từng vòng, mỗi bước đặt phần tử đang cầm vào chỗ mới.
static void transposeFlatInPlace(int[] buf, int m, int n) {
    int size = m * n;
    boolean[] done = new boolean[size];
    for (int start = 1; start < size - 1; start++) { // ô đầu và ô cuối không đổi chỗ
        if (done[start]) continue;
        int p = start, carry = buf[start];
        do {
            int next = (p % n) * m + p / n;
            int t = buf[next]; buf[next] = carry; carry = t;
            done[next] = true;
            p = next;
        } while (p != start);
    }
}
```

```js
// Cách 1: ma trận mới n × m. Ô (i, j) của bản gốc sang ô (j, i) của bản mới.
function transpose(matrix) {
    const m = matrix.length, n = matrix[0].length
    // mỗi hàng là một mảng riêng; Array(n).fill(new Array(m)) sẽ dùng chung một hàng
    const res = Array.from({ length: n }, () => new Array(m))
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) res[j][i] = matrix[i][j]
    }
    return res
}

// Cách 2: chỉ khi m = n. Tráo a[i][j] với a[j][i] ở nửa trên đường chéo, ngay trên bản gốc.
function transposeSquareInPlace(a) {
    const n = a.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const t = a[i][j]; a[i][j] = a[j][i]; a[j][i] = t
        }
    }
}

// Cách 3: ma trận chữ nhật nằm phẳng trong một mảng (hàng nối hàng).
// Ô ở vị trí p = i·n + j phải sang vị trí j·m + i. Phép chuyển chỗ này tách thành
// các vòng; đi hết từng vòng, mỗi bước đặt phần tử đang cầm vào chỗ mới.
function transposeFlatInPlace(buf, m, n) {
    const size = m * n
    const done = new Uint8Array(size)
    for (let start = 1; start < size - 1; start++) { // ô đầu và ô cuối không đổi chỗ
        if (done[start]) continue
        let p = start, carry = buf[start]
        do {
            const next = (p % n) * m + Math.floor(p / n)
            const t = buf[next]; buf[next] = carry; carry = t
            done[next] = 1
            p = next
        } while (p !== start)
    }
}
```

```php
<?php
// Cách 1: ma trận mới n × m. Ô (i, j) của bản gốc sang ô (j, i) của bản mới.
function transpose(array $matrix): array {
    $m = count($matrix);
    $n = count($matrix[0]);
    $res = array_fill(0, $n, array_fill(0, $m, 0)); // mảng PHP chép theo giá trị, không dùng chung hàng
    for ($i = 0; $i < $m; $i++) {
        for ($j = 0; $j < $n; $j++) $res[$j][$i] = $matrix[$i][$j];
    }
    return $res;
}

// Cách 2: chỉ khi m = n. Tráo a[i][j] với a[j][i] ở nửa trên đường chéo, ngay trên bản gốc.
function transposeSquareInPlace(array &$a): void {
    $n = count($a);
    for ($i = 0; $i < $n; $i++) {
        for ($j = $i + 1; $j < $n; $j++) {
            [$a[$i][$j], $a[$j][$i]] = [$a[$j][$i], $a[$i][$j]];
        }
    }
}

// Cách 3: ma trận chữ nhật nằm phẳng trong một mảng (hàng nối hàng).
// Ô ở vị trí p = i·n + j phải sang vị trí j·m + i. Phép chuyển chỗ này tách thành
// các vòng; đi hết từng vòng, mỗi bước đặt phần tử đang cầm vào chỗ mới.
function transposeFlatInPlace(array &$buf, int $m, int $n): void {
    $size = $m * $n;
    $done = array_fill(0, $size, false);
    for ($start = 1; $start < $size - 1; $start++) { // ô đầu và ô cuối không đổi chỗ
        if ($done[$start]) continue;
        $p = $start;
        $carry = $buf[$start];
        do {
            $next = ($p % $n) * $m + intdiv($p, $n);
            [$buf[$next], $carry] = [$carry, $buf[$next]];
            $done[$next] = true;
            $p = $next;
        } while ($p !== $start);
    }
}
```

```rust
// Cách 1: ma trận mới n × m. Ô (i, j) của bản gốc sang ô (j, i) của bản mới.
fn transpose(matrix: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let (m, n) = (matrix.len(), matrix[0].len());
    let mut res = vec![vec![0; m]; n]; // vec! chép hàng mẫu n lần, các hàng không dùng chung
    for i in 0..m {
        for j in 0..n {
            res[j][i] = matrix[i][j];
        }
    }
    res
}

// Cách 2: chỉ khi m = n. Tráo a[i][j] với a[j][i] ở nửa trên đường chéo, ngay trên bản gốc.
fn transpose_square_in_place(a: &mut [Vec<i32>]) {
    let n = a.len();
    for i in 0..n {
        for j in i + 1..n {
            // a[i][j] và a[j][i] nằm ở hai hàng khác nhau; tách hàng ra để mượn cả hai
            let (top, bottom) = a.split_at_mut(j);
            std::mem::swap(&mut top[i][j], &mut bottom[0][i]);
        }
    }
}

// Cách 3: ma trận chữ nhật nằm phẳng trong một mảng (hàng nối hàng).
// Ô ở vị trí p = i·n + j phải sang vị trí j·m + i. Phép chuyển chỗ này tách thành
// các vòng; đi hết từng vòng, mỗi bước đặt phần tử đang cầm vào chỗ mới.
fn transpose_flat_in_place(buf: &mut [i32], m: usize, n: usize) {
    let size = m * n;
    let mut done = vec![false; size];
    for start in 1..size.saturating_sub(1) {
        // ô đầu và ô cuối không đổi chỗ
        if done[start] {
            continue;
        }
        let mut p = start;
        let mut carry = buf[start];
        loop {
            let next = (p % n) * m + p / n;
            std::mem::swap(&mut buf[next], &mut carry);
            done[next] = true;
            p = next;
            if p == start {
                break;
            }
        }
    }
}
```

Mỗi file kiểm 8 ca. Bảy ca cố định gồm ma trận 2 × 3, vuông 2 × 2 và 3 × 3, một ô, một hàng, một cột, và ma trận có giá trị ±10⁹. Mỗi ca đòi cả ba cách cho đúng kết quả (cách 2 chỉ chạy với ma trận vuông). Ca thứ tám sinh 200 ma trận ngẫu nhiên tới 7 × 7 bằng cùng một bộ sinh số Park-Miller ở mọi ngôn ngữ, so với định nghĩa, và kiểm rằng transpose hai lần trả lại bản gốc. Kết quả của cả bảy ngôn ngữ:

```text
8/8 ca đúng
```

Bản PHP in thêm một dòng trước kết quả, cho thấy bẫy `array_map` ở mục dưới:

```text
array_map(null, ...) với một hàng cho [1,2,3,4]
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Tráo tại chỗ trên ma trận chữ nhật.** Với 2 × 3, nếu vòng chạy theo số cột thì nó chạm `a[2][0]`, mà hàng 2 không có. JavaScript văng `TypeError` vì `a[2]` là `undefined`, các ngôn ngữ kia báo lỗi chỉ số. Nếu vòng chạy theo số hàng thì tệ hơn: không văng gì, chỉ trả về một ma trận 2 × 3 sai.
- **Tráo cả hai nửa đường chéo.** Cho j chạy từ 0 thay vì `i + 1` thì mỗi cặp bị tráo hai lần, và ma trận vuông về lại y như cũ.
- **Cấp mảng ngược chiều.** Kết quả có n hàng, m cột. Viết `new int[m][n]` trong Java chỉ đúng với ma trận vuông, còn với 2 × 3 thì gán `res[2][0]` văng lỗi chỉ số.
- **JavaScript `Array(n).fill(new Array(m))`.** `fill` đặt **cùng một** mảng vào mọi ô, nên ghi vào hàng 0 cũng đổi mọi hàng. Mình chạy thử với `fill(Array(2).fill(0))` rồi gán `r[0][0] = 9`: cả ba hàng thành `[9, 0]`. Dùng `Array.from({ length: n }, () => new Array(m))`.
- **Python `[[0] * m] * n`.** Cùng bẫy: phép `*` chép tham chiếu tới cùng một list. Dùng `[[0] * m for _ in range(n)]`. Cách một dòng `zip(*matrix)` trả về các **tuple**, nên đổi từng hàng sang `list` nếu cần sửa sau đó.
- **PHP `array_map(null, ...$matrix)`.** Đây là cách transpose một dòng hay được truyền tay, nhưng với ma trận **một hàng** thì `array_map` chỉ nhận một mảng và trả lại đúng mảng đó: `[[1, 2, 3, 4]]` ra `[1, 2, 3, 4]` thay vì `[[1], [2], [3], [4]]`. File PHP in ra đúng hiện tượng này.
- **Go `make([][]int, n)`.** Lệnh này tạo n hàng `nil`. Gán vào `res[j][i]` trước khi `make` từng hàng sẽ panic.
- **Rust tráo hai ô của hai hàng.** `std::mem::swap(&mut a[i][j], &mut a[j][i])` không biên dịch được, vì mượn hai lần cùng lúc từ `a`. Bản Rust tách mảng bằng `split_at_mut(j)` để có hai phần rời nhau.

## Câu hỏi tự kiểm tra

> [!question]- Ma trận 3 × 2 `[[1, 2], [3, 4], [5, 6]]` transpose ra gì?
> Ma trận 2 × 3 `[[1, 3, 5], [2, 4, 6]]`. Cột đầu `1, 3, 5` thành hàng đầu.

> [!question]- Vì sao mẹo tráo nửa trên đường chéo chỉ dùng được cho ma trận vuông?
> Tráo giữ nguyên hình dạng mảng. Ma trận chữ nhật `m × n` phải thành `n × m`, nên ô đích `(j, i)` có thể nằm ngoài mảng gốc.

> [!question]- Trong mảng phẳng của ma trận 2 × 3, phần tử ở vị trí 4 phải sang vị trí nào?
> `i = ⌊4 / 3⌋ = 1`, `j = 4 mod 3 = 1`, nên sang `j·m + i = 1·2 + 1 = 3`. Đó là số 5, ô `(1, 1)` của bản gốc và cũng là ô `(1, 1)` của kết quả 3 × 2.

> [!question]- Transpose hai lần thì được gì, và code dùng điều đó để làm gì?
> Được lại đúng bản gốc, vì `(i, j) → (j, i) → (i, j)`. Mọi file kiểm điều này trên 200 ma trận ngẫu nhiên, đây là phép kiểm nhanh mà không cần biết trước đáp án.

## Tham khảo

- [LeetCode 867: Transpose Matrix](https://leetcode.com/problems/transpose-matrix/)
- [Wikipedia: In-place matrix transposition](https://en.wikipedia.org/wiki/In-place_matrix_transposition)
- [PHP manual: array_map](https://www.php.net/manual/en/function.array-map.php)
