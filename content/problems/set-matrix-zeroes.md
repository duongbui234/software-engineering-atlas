---
title: "Set Matrix Zeroes"
description: "Ô nào bằng 0 thì hoá 0 cả hàng và cả cột của nó, sửa tại chỗ: dùng chính hàng 0 và cột 0 của ma trận làm hai mảng cờ (marker hàng 0/cột 0), cộng một cờ riêng cho hàng 0 vì góc (0,0) dùng chung hai việc khác nhau."
date: 2026-11-28
tags: [algorithms, neetcode, matrices]
level: intermediate
draft: false
type: problem
lc: 73
sources:
  - https://leetcode.com/problems/set-matrix-zeroes/
---

> [!tldr] Đọc nhanh
> - Ô `matrix[i][j] == 0` thì cả hàng i và cả cột j phải hoá 0. Hàm sửa **tại chỗ** (in place) và không trả về gì — cái cần kiểm là trạng thái cuối của ma trận, không phải giá trị trả về.
> - Cách chính là [[concepts/marker-row-and-column|marker hàng 0/cột 0]]: dùng chính hàng 0 và cột 0 của ma trận làm hai "mảng cờ", nên chỉ cần O(1) bộ nhớ phụ.
> - Góc `(0,0)` dùng chung cho hai việc khác nhau: sau khi quét, nó cho biết "cột 0 có cần hoá 0 không"; còn "hàng 0 có số 0 gốc không" phải chụp **trước** bằng một cờ riêng `firstRowZero`, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0.
> - Bản sai đầu tiên mình viết — quét một lượt, hoá 0 ngay khi gặp 0 — sai trên 6.502/74.954 ca đối chiếu: số 0 vừa tạo lại bị coi là số 0 gốc và lan rộng tiếp trong cùng lượt quét.
> - Vét cạn dò lại cả hàng và cột của mỗi ô mất O(mn·(m+n)) thời gian; cách chính chỉ O(mn) thời gian và O(1) bộ nhớ phụ.

> [!info] Bối cảnh
> Đây là bài LeetCode 73 tại [[posts/2026-11-28-neetcode-matrices|ga MISC-06: Ma trận]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình hình dung tấm bản đồ ghế của một rạp chiếu phim: một ghế hỏng buộc rạp đóng luôn cả hàng ghế và cả cột ghế đó. Bạn chỉ cần biết mảng hai chiều và vòng lặp lồng nhau; không cần biết gì về framework hay repo nào.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Ma trận m×n: bảng số có m hàng, n cột; `matrix[i][j]` là ô ở hàng i, cột j (đánh số từ 0).
> - Làm tại chỗ (in place): sửa trực tiếp trên tham số được truyền vào, không tạo và trả về một ma trận mới.
> - [[concepts/marker-row-and-column|Marker hàng 0/cột 0]]: dùng chính hàng 0 và cột 0 của ma trận làm nơi ghi "hàng/cột này cần hoá 0", thay vì cấp phát hai mảng cờ riêng.
> - Bộ nhớ phụ (auxiliary space): bộ nhớ ngoài tham số đầu vào mà thuật toán cấp phát thêm.

## Hình dung trước: tấm bản đồ ghế rạp chiếu phim

Rạp chiếu phim có một tấm bản đồ ghế m hàng, n cột. Một ghế hỏng ở hàng i, cột j buộc rạp đóng luôn cả hàng i (không ai ngồi hàng đó) và cả cột j (không ai ngồi cột đó), vì ghế hỏng có thể kéo cả thanh ghế. Nhân viên không muốn lập một danh sách riêng để nhớ "hàng nào, cột nào bị đóng" — giấy đó phải mang theo, tốn chỗ. Thay vào đó, họ viết thẳng chữ "ĐÓNG" lên chính tấm bản đồ: biển đầu mỗi hàng (cột 0 của bản đồ) và biển đầu mỗi cột (hàng 0 của bản đồ), rồi quét lại một lượt theo các biển đó.

| Đời thường | Khái niệm |
|---|---|
| Tấm bản đồ ghế m hàng, n cột | ma trận `m × n` |
| Ghế hỏng tại (hàng i, cột j) | `matrix[i][j] == 0` |
| Đóng cả hàng i | hoá 0 cả hàng i |
| Đóng cả cột j | hoá 0 cả cột j |
| Viết "ĐÓNG" lên biển đầu hàng/cột, không lập danh sách riêng | marker hàng 0/cột 0: dùng chính ma trận làm bộ nhớ |
| Biển đầu hàng 0 phải ghi cho cả "hàng 0 đóng" và "cột 0 đóng" | góc (0,0) dùng chung, cần cờ `firstRowZero` riêng |
| Quét lại bản đồ theo biển sau khi ghi xong | lượt áp dụng dấu vào các ghế còn lại |

Với ma trận 3×3 chỉ có một ghế hỏng ở giữa:

```mermaid
flowchart TB
  A["Ma trận 3×3, 0 duy nhất<br/>ở dòng 1, cột 1"]
  B["Chụp firstRowZero:<br/>hàng 0 là 1,1,1 → không có 0 gốc"]
  C["Dò từ dòng 1: gặp (1,1) = 0<br/>ghi dấu (1,0) = 0 và (0,1) = 0"]
  D["Dò dòng 2: toàn 1,<br/>không ghi gì thêm"]
  E["Áp dụng dấu cho (1,2), (2,1):<br/>dấu ở (0,1) = 0 → hoá 0"]
  F["Góc (0,0) vẫn là 1<br/>→ không hoá cả cột 0"]
  G["firstRowZero = không<br/>→ không hoá cả hàng 0"]
  H["Kết quả: chỉ dòng 1<br/>và cột 1 hoá 0"]
  A --> B --> C --> D --> E --> F --> G --> H
```

## Vấn đề: hoá 0 cả hàng và cột quanh mỗi số 0

Cho một ma trận số nguyên m×n, 1 ≤ m, n ≤ 200, mỗi giá trị nằm trong khoảng số nguyên 32-bit. Nếu `matrix[i][j] == 0`, toàn bộ hàng i và toàn bộ cột j phải hoá 0. Yêu cầu bắt buộc: sửa **tại chỗ**, hàm không trả về gì — khác với phần lớn bài khác của series, cái cần đúng ở đây là trạng thái cuối của ma trận sau khi hàm chạy, không phải giá trị hàm trả về. Ví dụ của mình: `matrix = [[1,1,1],[1,0,1],[1,1,1]]` (0 duy nhất ở giữa) phải trở thành `[[1,0,1],[0,0,0],[1,0,1]]`. [Đề gốc LeetCode 73](https://leetcode.com/problems/set-matrix-zeroes/)

Lần đầu mình làm, mình quét ma trận một lượt và hễ gặp 0 thì hoá 0 ngay cả hàng cả cột của nó, trong cùng lượt quét đó. Với ví dụ trên, việc hoá 0 ở ô (1,1) biến ô (1,0), (1,2), (0,1), (2,1) thành 0 ngay lập tức. Vòng quét vẫn tiếp tục và sẽ gặp những ô 0 "giả" này ở các bước sau (ví dụ ô (1,2) lúc này đã là 0), coi chúng như 0 gốc và hoá 0 tiếp hàng/cột của chúng — lan rộng hơn đáp án đúng. Mình kiểm bằng cách đối chiếu với vét cạn trên 74.954 ma trận nhị phân: cách này sai ở 6.502 ca.

## Cơ chế

### Vét cạn: dò lại từng hàng và cột gốc

Với mỗi ô `(i, j)`, dò lại toàn bộ hàng i và toàn bộ cột j của ma trận **gốc** (giữ một bản sao để đọc, vì bản đang xây có thể đã bị sửa): nếu gặp một số 0 ở đâu đó trong hàng i hoặc cột j, ô `(i, j)` ở bản xây phải là 0. O(mn·(m+n)) thời gian (mỗi ô dò qua tối đa m + n ô khác), O(mn) bộ nhớ cho bản sao để đọc và bản đang xây.

### Cải tiến: hai mảng cờ cho hàng và cột

Quét một lượt để biết hàng nào, cột nào chứa ít nhất một số 0, ghi vào hai mảng boolean `zeroRow[m]` và `zeroCol[n]`. Quét lượt hai: ô nào có `zeroRow[i]` hoặc `zeroCol[j]` thì hoá 0. O(mn) thời gian, O(m + n) bộ nhớ phụ. Đây đúng là gợi ý "cải tiến đơn giản dùng O(m + n) bộ nhớ" của đề, nhưng đề nói thẳng đây "vẫn chưa phải cách tốt nhất".

### Cách chính: marker hàng 0 / cột 0

Thay hai mảng cờ bằng chính hàng 0 và cột 0 của ma trận:

1. Chụp `firstRowZero` = hàng 0 có số 0 gốc không, **trước khi** hàng 0 bị dùng làm nơi ghi dấu.
2. Quét từ hàng 1 (bỏ qua hàng 0: hàng 0 không phải nguồn đánh dấu, chỉ là *nơi chứa* dấu cho các cột). Gặp `matrix[i][j] == 0` thì ghi `matrix[i][0] = 0` (đánh dấu hàng i) và `matrix[0][j] = 0` (đánh dấu cột j). Khi `j = 0`, hai phép ghi này cùng ghi vào `matrix[i][0]` và `matrix[0][0]` — tự nhiên đúng, vì một số 0 ở cột 0 (hàng i ≥ 1) vừa có nghĩa "hàng i cần hoá 0" vừa có nghĩa "cột 0 cần hoá 0 toàn bộ".
3. Áp dụng dấu cho phần nội thất (`i ≥ 1, j ≥ 1`): `matrix[i][0] == 0` hoặc `matrix[0][j] == 0` thì `matrix[i][j] = 0`.
4. Nếu `matrix[0][0] == 0`, hoá 0 cả cột 0 (mọi `matrix[i][0]`).
5. Nếu `firstRowZero`, hoá 0 cả hàng 0.

O(mn) thời gian, O(1) bộ nhớ phụ (chỉ một biến cờ). Bẫy nằm ở bước 2 và bước 4: góc `(0,0)` cuối cùng mang nghĩa "cột 0 có cần hoá 0 không" — **không** mang nghĩa "hàng 0 có 0 gốc không". Mình thử gộp hai việc đó lại (quét luôn từ hàng 0 ở bước 2, coi hàng 0 cũng là nguồn đánh dấu) thì một số 0 nằm riêng ở hàng 0 cũng bị ghi vào góc `(0,0)`, khiến bước 4 hoá 0 nhầm cả cột 0 dù cột 0 chưa từng có số 0 gốc. Chi tiết và số ca sai ở mục Hiểu lầm và bẫy.

### Bản sai: xoá ngay khi gặp 0

Quét một lượt, hễ gặp `matrix[i][j] == 0` thì hoá 0 ngay cả hàng i cả cột j (không dùng marker, không giữ bản sao). O(mn) thời gian nhìn thoáng qua có vẻ tốt nhất, nhưng sai vì số 0 vừa tạo ra bị vòng quét coi là 0 gốc ở các bước sau — xem ví dụ ở mục Vấn đề.

| Cách | Thời gian | Bộ nhớ phụ | Ghi chú |
|---|---|---|---|
| Vét cạn | O(mn·(m+n)) | O(mn) | Dò lại hàng/cột gốc cho mỗi ô |
| Hai mảng cờ | O(mn) | O(m + n) | Gợi ý cải tiến của đề |
| Marker hàng 0/cột 0 | O(mn) | O(1) | Cách chính |
| Một lượt, xoá ngay | O(mn) | O(1) | Sai: lan số 0 giả, 6.502/74.954 ca |

### Đo: vét cạn so với hai cách O(mn)

Mình dựng ma trận m = n = 200 (biên trên của đề), rắc số 0 theo công thức cố định `(i·37 + j·11) mod 23 == 0`. Ba cách cho cùng kết quả. Thời gian dưới đây là một lần chạy trên máy mình:

| Ngôn ngữ | Vét cạn | Hai mảng cờ | Marker |
|---|---|---|---|
| TypeScript (Node) | 0,70 ms | 0,27 ms | 0,21 ms |
| Python | 17,08 ms | 1,19 ms | 2,15 ms |
| Go | 0,32 ms | 0,06 ms | 0,07 ms |
| Java | 0,33 ms | 0,07 ms | 0,07 ms |
| JavaScript (Node) | 0,82 ms | 0,24 ms | 0,20 ms |
| PHP | 8,61 ms | 1,27 ms | 1,45 ms |
| Rust | 0,38 ms | 0,03 ms | 0,05 ms |

Vét cạn chậm hơn hẳn ở mọi ngôn ngữ, đúng như độ phức tạp O(mn·(m+n)) so với O(mn) của hai cách còn lại. Giữa hai mảng cờ và marker, cả hai đều O(mn), nên chênh lệch ms ở đây chỉ là nhiễu đo đạc một lần chạy, không phải khác biệt độ phức tạp — khác biệt thật giữa hai cách đó là bộ nhớ phụ (O(m + n) so với O(1)), không phải thời gian.

## Ví dụ chạy được

[TypeScript](../code/neetcode-set-matrix-zeroes/zero.ts) · [Python](../code/neetcode-set-matrix-zeroes/zero.py) · [Go](../code/neetcode-set-matrix-zeroes/zero.go) · [Java](../code/neetcode-set-matrix-zeroes/zero.java) · [JavaScript](../code/neetcode-set-matrix-zeroes/zero.js) · [PHP](../code/neetcode-set-matrix-zeroes/zero.php) · [Rust](../code/neetcode-set-matrix-zeroes/zero.rs)

```ts
// Cách chính: dùng hàng 0 và cột 0 của chính ma trận làm nơi ghi dấu, O(1) bộ nhớ phụ.
// - Chụp firstRowZero trước khi hàng 0 bị ghi đè.
// - Chỉ quét từ hàng 1 để ghi dấu (hàng 0 không phải nguồn đánh dấu, chỉ là nơi chứa dấu cho các cột).
// - Ô (0,0) cuối cùng mang nghĩa "cột 0 có cần hoá 0 không", KHÔNG mang nghĩa "hàng 0 có 0 không" — hai việc đó phải tách
//   bằng firstRowZero, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0 (xem Hiểu lầm và bẫy trên trang bài).
function setZeroes(matrix: Mat): Mat {
    const m = matrix.length
    const n = matrix[0].length
    let firstRowZero = false
    for (let j = 0; j < n; j++) if (matrix[0][j] === 0) firstRowZero = true
    for (let i = 1; i < m; i++)
        for (let j = 0; j < n; j++)
            if (matrix[i][j] === 0) { matrix[i][0] = 0; matrix[0][j] = 0 } // j = 0: tự ghi dấu cột 0 vào góc (0,0)
    for (let i = 1; i < m; i++)
        for (let j = 1; j < n; j++)
            if (matrix[i][0] === 0 || matrix[0][j] === 0) matrix[i][j] = 0
    if (matrix[0][0] === 0) for (let i = 0; i < m; i++) matrix[i][0] = 0 // góc (0,0) báo cột 0 cần hoá 0
    if (firstRowZero) for (let j = 0; j < n; j++) matrix[0][j] = 0
    return matrix
}
```

```python
# Cách chính: dùng hàng 0 và cột 0 của chính ma trận làm nơi ghi dấu, O(1) bộ nhớ phụ.
# - Chụp first_row_zero trước khi hàng 0 bị ghi đè.
# - Chỉ quét từ hàng 1 để ghi dấu (hàng 0 không phải nguồn đánh dấu, chỉ là nơi chứa dấu cho các cột).
# - Ô (0,0) cuối cùng mang nghĩa "cột 0 có cần hoá 0 không", KHÔNG mang nghĩa "hàng 0 có 0 không" — hai việc đó phải
#   tách bằng first_row_zero, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0 (xem Hiểu lầm và bẫy trên trang bài).
def set_zeroes(matrix):
    m = len(matrix)
    n = len(matrix[0])
    first_row_zero = any(matrix[0][j] == 0 for j in range(n))
    for i in range(1, m):
        for j in range(n):
            if matrix[i][j] == 0:
                matrix[i][0] = 0
                matrix[0][j] = 0  # j = 0: tự ghi dấu cột 0 vào góc (0,0)
    for i in range(1, m):
        for j in range(1, n):
            if matrix[i][0] == 0 or matrix[0][j] == 0:
                matrix[i][j] = 0
    if matrix[0][0] == 0:  # góc (0,0) báo cột 0 cần hoá 0
        for i in range(m):
            matrix[i][0] = 0
    if first_row_zero:
        for j in range(n):
            matrix[0][j] = 0
    return matrix
```

```go
// Cách chính: dùng hàng 0 và cột 0 của chính ma trận làm nơi ghi dấu, O(1) bộ nhớ phụ.
// - Chụp firstRowZero trước khi hàng 0 bị ghi đè.
// - Chỉ quét từ hàng 1 để ghi dấu (hàng 0 không phải nguồn đánh dấu, chỉ là nơi chứa dấu cho các cột).
// - Ô (0,0) cuối cùng mang nghĩa "cột 0 có cần hoá 0 không", KHÔNG mang nghĩa "hàng 0 có 0 không" — hai việc đó phải
//   tách bằng firstRowZero, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0 (xem Hiểu lầm và bẫy trên trang bài).
func setZeroes(matrix [][]int) {
	m, n := len(matrix), len(matrix[0])
	firstRowZero := false
	for j := 0; j < n; j++ {
		if matrix[0][j] == 0 {
			firstRowZero = true
		}
	}
	for i := 1; i < m; i++ {
		for j := 0; j < n; j++ {
			if matrix[i][j] == 0 {
				matrix[i][0] = 0
				matrix[0][j] = 0 // j = 0: tự ghi dấu cột 0 vào góc (0,0)
			}
		}
	}
	for i := 1; i < m; i++ {
		for j := 1; j < n; j++ {
			if matrix[i][0] == 0 || matrix[0][j] == 0 {
				matrix[i][j] = 0
			}
		}
	}
	if matrix[0][0] == 0 { // góc (0,0) báo cột 0 cần hoá 0
		for i := 0; i < m; i++ {
			matrix[i][0] = 0
		}
	}
	if firstRowZero {
		for j := 0; j < n; j++ {
			matrix[0][j] = 0
		}
	}
}
```

```java
// Cách chính: dùng hàng 0 và cột 0 của chính ma trận làm nơi ghi dấu, O(1) bộ nhớ phụ.
// - Chụp firstRowZero trước khi hàng 0 bị ghi đè.
// - Chỉ quét từ hàng 1 để ghi dấu (hàng 0 không phải nguồn đánh dấu, chỉ là nơi chứa dấu cho các cột).
// - Ô (0,0) cuối cùng mang nghĩa "cột 0 có cần hoá 0 không", KHÔNG mang nghĩa "hàng 0 có 0 không" — hai việc đó
//   phải tách bằng firstRowZero, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0 (xem Hiểu lầm và bẫy).
void setZeroes(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    boolean firstRowZero = false;
    for (int j = 0; j < n; j++) if (matrix[0][j] == 0) firstRowZero = true;
    for (int i = 1; i < m; i++)
        for (int j = 0; j < n; j++)
            if (matrix[i][j] == 0) { matrix[i][0] = 0; matrix[0][j] = 0; } // j = 0: tự ghi dấu cột 0 vào góc (0,0)
    for (int i = 1; i < m; i++)
        for (int j = 1; j < n; j++)
            if (matrix[i][0] == 0 || matrix[0][j] == 0) matrix[i][j] = 0;
    if (matrix[0][0] == 0) for (int i = 0; i < m; i++) matrix[i][0] = 0; // góc (0,0) báo cột 0 cần hoá 0
    if (firstRowZero) for (int j = 0; j < n; j++) matrix[0][j] = 0;
}
```

```js
// Cách chính: dùng hàng 0 và cột 0 của chính ma trận làm nơi ghi dấu, O(1) bộ nhớ phụ.
// - Chụp firstRowZero trước khi hàng 0 bị ghi đè.
// - Chỉ quét từ hàng 1 để ghi dấu (hàng 0 không phải nguồn đánh dấu, chỉ là nơi chứa dấu cho các cột).
// - Ô (0,0) cuối cùng mang nghĩa "cột 0 có cần hoá 0 không", KHÔNG mang nghĩa "hàng 0 có 0 không" — hai việc đó phải tách
//   bằng firstRowZero, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0 (xem Hiểu lầm và bẫy trên trang bài).
function setZeroes(matrix) {
    const m = matrix.length
    const n = matrix[0].length
    let firstRowZero = false
    for (let j = 0; j < n; j++) if (matrix[0][j] === 0) firstRowZero = true
    for (let i = 1; i < m; i++)
        for (let j = 0; j < n; j++)
            if (matrix[i][j] === 0) { matrix[i][0] = 0; matrix[0][j] = 0 } // j = 0: tự ghi dấu cột 0 vào góc (0,0)
    for (let i = 1; i < m; i++)
        for (let j = 1; j < n; j++)
            if (matrix[i][0] === 0 || matrix[0][j] === 0) matrix[i][j] = 0
    if (matrix[0][0] === 0) for (let i = 0; i < m; i++) matrix[i][0] = 0 // góc (0,0) báo cột 0 cần hoá 0
    if (firstRowZero) for (let j = 0; j < n; j++) matrix[0][j] = 0
    return matrix
}
```

```php
// Cách chính: dùng hàng 0 và cột 0 của chính ma trận làm nơi ghi dấu, O(1) bộ nhớ phụ.
// - Chụp $firstRowZero trước khi hàng 0 bị ghi đè.
// - Chỉ quét từ hàng 1 để ghi dấu (hàng 0 không phải nguồn đánh dấu, chỉ là nơi chứa dấu cho các cột).
// - Ô (0,0) cuối cùng mang nghĩa "cột 0 có cần hoá 0 không", KHÔNG mang nghĩa "hàng 0 có 0 không" — hai việc đó
//   phải tách bằng firstRowZero, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0 (xem Hiểu lầm và bẫy).
function setZeroes(array $matrix): array {
    $m = count($matrix);
    $n = count($matrix[0]);
    $firstRowZero = false;
    for ($j = 0; $j < $n; $j++) if ($matrix[0][$j] === 0) $firstRowZero = true;
    for ($i = 1; $i < $m; $i++)
        for ($j = 0; $j < $n; $j++)
            if ($matrix[$i][$j] === 0) { $matrix[$i][0] = 0; $matrix[0][$j] = 0; } // j = 0: tự ghi dấu cột 0 vào góc (0,0)
    for ($i = 1; $i < $m; $i++)
        for ($j = 1; $j < $n; $j++)
            if ($matrix[$i][0] === 0 || $matrix[0][$j] === 0) $matrix[$i][$j] = 0;
    if ($matrix[0][0] === 0) for ($i = 0; $i < $m; $i++) $matrix[$i][0] = 0; // góc (0,0) báo cột 0 cần hoá 0
    if ($firstRowZero) for ($j = 0; $j < $n; $j++) $matrix[0][$j] = 0;
    return $matrix;
}
```

```rust
// Cách chính: dùng hàng 0 và cột 0 của chính ma trận làm nơi ghi dấu, O(1) bộ nhớ phụ.
// - Chụp first_row_zero trước khi hàng 0 bị ghi đè.
// - Chỉ quét từ hàng 1 để ghi dấu (hàng 0 không phải nguồn đánh dấu, chỉ là nơi chứa dấu cho các cột).
// - Ô (0,0) cuối cùng mang nghĩa "cột 0 có cần hoá 0 không", KHÔNG mang nghĩa "hàng 0 có 0 không" — hai việc đó
//   phải tách bằng first_row_zero, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0 (xem Hiểu lầm và bẫy).
impl Solution {
    pub fn set_zeroes(matrix: &mut Vec<Vec<i32>>) {
        let m = matrix.len();
        let n = matrix[0].len();
        let first_row_zero = (0..n).any(|j| matrix[0][j] == 0);
        for i in 1..m {
            for j in 0..n {
                if matrix[i][j] == 0 {
                    matrix[i][0] = 0;
                    matrix[0][j] = 0; // j = 0: tự ghi dấu cột 0 vào góc (0,0)
                }
            }
        }
        for i in 1..m {
            for j in 1..n {
                if matrix[i][0] == 0 || matrix[0][j] == 0 {
                    matrix[i][j] = 0;
                }
            }
        }
        if matrix[0][0] == 0 {
            for i in 0..m {
                matrix[i][0] = 0;
            }
        }
        if first_row_zero {
            for j in 0..n {
                matrix[0][j] = 0;
            }
        }
    }
}
```

Các tab trích cách chính (`Mat` trong TypeScript là `number[][]`). File tải về còn có vét cạn, hai mảng cờ và bản sai xoá ngay. Mười hai ca kiểm tự dựng gồm ma trận 1×1 có và không có 0, một hàng, một cột, số 0 ở góc `(0,0)`, không có số 0, toàn số 0, ma trận chữ nhật `m ≠ n`, số âm, số 0 ở góc đối diện, số 0 chỉ ở hàng 0 (cột 0 không được đụng tới) và số 0 chỉ ở cột 0 không phải góc (cả cột 0 phải hoá 0). Mỗi ca, cả ba cách đúng phải ra đúng ma trận mong đợi.

Dòng thứ hai đối chiếu trên **mọi** ma trận nhị phân (giá trị 0/1) có m, n từ 1 đến 4: 74.954 ma trận. Một ma trận tính là đúng khi hai mảng cờ và marker cùng ra kết quả giống vét cạn. Dòng ba chạy bản sai xoá-ngay trên cùng 74.954 ma trận. Dòng cuối là phép đo ở trên (đây là số của TypeScript):

```text
12/12 ca đúng
74954/74954 ca đúng (đối chiếu vét cạn)
Quét một lượt, hoá 0 ngay khi gặp: sai 6502/74954 ca
m = n = 200, ba cách khớp: vét cạn 0.70 ms, cờ hàng/cột 0.27 ms, marker 0.21 ms
```

Cả bảy ngôn ngữ in đúng ba dòng đầu giống nhau; chỉ thời gian ở dòng cuối khác nhau, như bảng ở phần Cơ chế.

## Hiểu lầm và bẫy hay gặp

- Quét một lượt, hoá 0 ngay khi gặp 0 (không dùng marker). Số 0 mới tạo ra bị coi là 0 gốc ở các bước sau trong cùng lượt quét. Dòng ba ở trên: sai 6.502/74.954 ca.
- Dùng marker nhưng quét ghi dấu từ cả hàng 0 (coi hàng 0 cũng là nguồn đánh dấu, không riêng hàng 1..m-1): một số 0 nằm riêng ở hàng 0 cũng ghi vào góc `(0,0)`, khiến bước "cột 0 cần hoá 0 không" đọc nhầm và hoá 0 cả cột 0 dù cột 0 chưa từng có số 0 gốc. Mình thử ngoài file trên cùng 74.954 ma trận: sai 1.441/74.954 ca. Ví dụ cụ thể: `[[1,0,1],[1,1,1],[1,1,1]]` (0 chỉ ở hàng 0) phải ra `[[0,0,0],[1,0,1],[1,0,1]]`, nhưng bản sai này ra `[[0,0,0],[0,0,1],[0,0,1]]` — cột 0 bị hoá 0 nhầm ở dòng 1, 2.
- Quên rằng hàm không trả về gì (void/None). LeetCode chấm theo trạng thái cuối của `matrix` sau khi hàm chạy, không theo giá trị hàm trả về; dựng một ma trận mới rồi trả về nó không sai về logic nhưng không phải "tại chỗ" như đề yêu cầu.
- Go: `clone := matrix` chỉ chép tiêu đề slice ngoài, các hàng (`[]int`) bên trong vẫn là cùng một mảng nền. Mình chạy thử: sau `clone[0][0] = 99`, `matrix[0][0]` cũng thành 99. Phải chép từng hàng (`append([]int(nil), row...)` cho mỗi hàng) để có bản sao thật.
- Java: `matrix.clone()` chỉ chép mảng ngoài; các hàng `int[]` bên trong vẫn được hai ma trận dùng chung. Mình chạy thử: sửa `clone[0][0]` cũng đổi `matrix[0][0]`. Phải `clone()` từng hàng.
- Python: `m[:]` (hay `list(m)`, `m.copy()`) chỉ chép danh sách ngoài; các hàng bên trong vẫn là cùng list. Mình chạy thử: sửa `clone[0][0]` cũng đổi `m[0][0]`. Dùng `[row[:] for row in m]` để chép sâu một tầng.
- TypeScript, JavaScript: `[...matrix]` cũng chỉ chép mảng ngoài, cùng lỗi như Python/Go/Java. Mình chạy thử y như trên, kết quả giống nhau. Dùng `matrix.map(row => [...row])`.
- PHP: ngược với bốn ngôn ngữ trên. Mảng PHP (kể cả mảng lồng mảng) được **chép theo giá trị** khi gán (`$clone = $matrix;`), nên sửa `$clone[0][0]` không đụng tới `$matrix[0][0]` — mình chạy thử và xác nhận. PHP không cần một hàm chép sâu riêng cho trường hợp này.
- Rust: viết vòng lặp ghi dấu bằng `for row in matrix.iter_mut()` rồi bên trong lại chỉ số thẳng vào `matrix[0][j]` để đụng một hàng khác bị trình biên dịch chặn: `error[E0499]: cannot borrow matrix as mutable more than once at a time` (mình chạy thử, lỗi đúng như vậy). Phải dùng vòng lặp theo chỉ số (`for i in 1..m { for j in 0..n { ... } }`) như trong file, đúng gợi ý của chính thông báo lỗi ("consider using an index-based loop").

## Câu hỏi tự kiểm tra

> [!question]- Vì sao cách chính chỉ cần một cờ (`firstRowZero`) mà không cần một cờ tương tự cho cột 0?
> Vì cột 0 (`matrix[i][0]`) được dùng trực tiếp làm marker cho "hàng i cần hoá 0", và một số 0 gốc ở cột 0 (hàng i ≥ 1) vốn đã đúng nghĩa đó. Góc `(0,0)` lại được dùng làm marker cho "cột 0 cần hoá 0 toàn bộ", đọc được sau khi quét xong — không cần chụp trước. Chỉ hàng 0 (dùng để đánh dấu cột) mất thông tin gốc của chính nó, nên mới cần `firstRowZero`.

> [!question]- Với `matrix = [[1, 1, 1], [0, 1, 1], [1, 1, 1]]` (0 ở cột 0, không ở góc), cách chính trả về gì?
> `firstRowZero` = false (hàng 0 không có 0). Quét từ hàng 1: `(1,0) = 0` ghi `matrix[1][0] = 0` (không đổi) và `matrix[0][0] = 0`. Áp dụng nội thất: `matrix[1][0] = 0` nên `(1,1), (1,2)` hoá 0. Góc `(0,0) = 0` nên hoá 0 cả cột 0: `(2,0)` cũng thành 0. Kết quả: `[[0,1,1],[0,0,0],[0,1,1]]`.

> [!question]- Vì sao vét cạn phải đọc từ một bản sao riêng, không đọc trực tiếp từ ma trận đang xây kết quả?
> Vì nếu ô `(i, j)` của bản đang xây đã bị hoá 0 do xét một ô khác trước đó, lần dò hàng/cột cho ô sau sẽ thấy số 0 "giả" này và hoá 0 nhầm những hàng/cột không nên hoá 0 — chính là lỗi của bản sai "xoá ngay khi gặp".

> [!question]- Hai mảng cờ (O(m + n) bộ nhớ) và marker hàng 0/cột 0 (O(1) bộ nhớ) khác nhau ở độ phức tạp thời gian hay bộ nhớ?
> Cả hai đều O(mn) thời gian. Khác biệt duy nhất có cơ sở là bộ nhớ phụ: O(m + n) so với O(1). Bảng đo trong bài chỉ là một lần chạy, chênh lệch ms giữa hai cách này là nhiễu, không phải một khác biệt độ phức tạp.

> [!question]- Tại sao hàm `setZeroes` không trả về ma trận mới?
> Vì đề yêu cầu sửa tại chỗ: chấm theo trạng thái cuối của `matrix` (tham chiếu/con trỏ được truyền vào), không theo giá trị trả về. Các bản TypeScript/Python/Go/Java/JS/PHP ở đây vẫn trả về `matrix` cho tiện viết test, nhưng bản Rust đúng theo chữ ký thật của LeetCode (`&mut Vec<Vec<i32>>`, không trả về gì).

## Tham khảo

- [LeetCode 73: Set Matrix Zeroes](https://leetcode.com/problems/set-matrix-zeroes/)
