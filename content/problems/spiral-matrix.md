---
title: "Spiral Matrix"
description: "Duyệt ma trận m × n theo chiều kim đồng hồ bằng bốn biên top/bottom/left/right co dần vào trong, thay cho một ma trận visited phụ; đối chiếu với mô phỏng bốn hướng trên 192 bộ thử và chỉ ra bẫy khi ma trận chỉ còn một hàng hoặc một cột."
date: 2026-11-28
tags: [algorithms, neetcode, matrices]
level: intermediate
draft: false
type: problem
lc: 54
sources:
  - https://leetcode.com/problems/spiral-matrix/
---

> [!tldr] Đọc nhanh
> - Cho ma trận m × n (không nhất thiết vuông), trả về một mảng chứa mọi phần tử theo thứ tự đi vòng quanh theo chiều kim đồng hồ, bắt đầu từ góc trên-trái.
> - Cách chính là [[concepts/boundary-shrinking|co biên dần]]: giữ bốn biến `top, bottom, left, right`, đi hết một cạnh thì co biên đó vào trong, dừng khi `top > bottom` hoặc `left > right`. O(1) bộ nhớ phụ ngoài kết quả.
> - Cách đối chứng là mô phỏng bốn hướng (phải, xuống, trái, lên) với một ma trận `visited` cùng cỡ m × n: cùng độ đúng, nhưng tốn O(mn) bộ nhớ phụ cho chính việc nhớ "đã đi qua chưa", trong khi bốn biên biên đã nói lên điều đó.
> - Giả định ma trận luôn vuông (lấy số hàng làm số cột) sai 168/192 bộ thử tự dựng, vì đề cho m và n khác nhau.
> - Thiếu kiểm tra biên giữa các cạnh sai 84/192 bộ thử: ma trận chỉ còn 1 hàng hoặc 1 cột ở lượt cuối bị đi lặp lại.
> - Rust dùng `usize` cho bốn biên rồi trừ 1 khi biên đã bằng 0 sẽ tràn số; mình chạy thử thấy hai kiểu lỗi khác nhau ở bản debug và bản release (`-O`, đúng kiểu dịch dùng để chạy file trong bài này).

> [!info] Bối cảnh
> Đây là bài LeetCode 54, tại [[posts/2026-11-28-neetcode-matrices|ga MISC-06: Ma trận]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Bài này không gắn với dự án riêng nào của mình, chỉ cần biết mảng hai chiều và vòng lặp; không cần biết trước framework hay repo nào.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Ma trận m × n: lưới số có m hàng, n cột; ở bài này m và n có thể khác nhau, không nhất thiết là ma trận vuông.
> - Duyệt theo chiều kim đồng hồ: xuất phát từ góc trên-trái, đi hết hàng trên (trái → phải), hết cột phải (trên → dưới), hết hàng dưới (phải → trái), hết cột trái (dưới → trên), rồi lặp lại với "vòng" bên trong.
> - Mô phỏng (simulation): giả lập trực tiếp từng bước di chuyển bằng vector hướng, thay vì tính trước biên của từng vòng.
> - Bộ nhớ phụ (auxiliary space): phần nhớ thêm ngoài chính mảng kết quả phải trả về.
> - `NaN` (not a number): giá trị đánh dấu "không đọc được" mà mình dùng khi minh họa sai lầm giả định ma trận vuông, để không làm chương trình sập khi đọc ra ngoài biên.

## Hình dung trước: khu đất có hàng rào bốn cạnh

Mình hình dung một khu đất hình chữ nhật m hàng, n cột, có hàng rào bốn cạnh: trên, phải, dưới, trái. Người đi dạo xuất phát từ góc trên-trái, đi hết cạnh trên rồi rẽ phải xuống hết cạnh phải, rẽ tiếp đi ngược hết cạnh dưới, rồi đi lên hết cạnh trái — đúng một vòng quanh hàng rào ngoài. Nhưng mỗi khi đi hết một cạnh, hàng rào đó lùi vào trong một bước, vì cạnh ấy đã có người đi qua rồi. Khu đất cứ thu nhỏ dần sau mỗi vòng, đến khi không còn gì ở giữa để đi.

| Đời thường | Khái niệm |
|---|---|
| Khu đất hình chữ nhật m hàng, n cột | ma trận m × n |
| Hàng rào trên / phải / dưới / trái | bốn biên `top, bottom, left, right` |
| Đi hết cạnh trên, hàng rào trên lùi vào | `top++` |
| Đi hết cạnh phải, hàng rào phải lùi vào | `right--` |
| Đi hết cạnh dưới, hàng rào dưới lùi vào | `bottom--` |
| Đi hết cạnh trái, hàng rào trái lùi vào | `left++` |
| Khu đất chỉ còn 1 hàng hoặc 1 cột ở giữa | phải kiểm tra `top > bottom` / `left > right` ngay giữa các cạnh, không chờ đi hết cả bốn cạnh mới kiểm tra |
| Không còn gì ở giữa để đi | `top > bottom` hoặc `left > right`: dừng, trả kết quả |

```mermaid
flowchart TB
  A["Đi hết cạnh trên<br/>(trái → phải)<br/>hàng rào trên lùi vào"]
  B["Đi hết cạnh phải<br/>(trên → dưới)<br/>hàng rào phải lùi vào"]
  C["Đi hết cạnh dưới<br/>(phải → trái)<br/>hàng rào dưới lùi vào"]
  D["Đi hết cạnh trái<br/>(dưới → trên)<br/>hàng rào trái lùi vào"]
  E["Khu đất hết chỗ<br/>(top > bottom hay left > right)"]
  A --> B --> C --> D --> A
  D -. "sau mỗi cạnh đều<br/>có thể dừng ở đây" .-> E
```

## Vấn đề: đọc ma trận theo hình xoắn ốc

Cho một ma trận m × n gồm các số nguyên (1 ≤ m, n ≤ 10, mỗi phần tử trong [−100, 100]). Hãy trả về một mảng một chiều chứa mọi phần tử của ma trận, theo thứ tự đi vòng quanh theo chiều kim đồng hồ bắt đầu từ góc trên-trái. Ví dụ của mình: ma trận 2 hàng 3 cột `[[1, 2, 3], [4, 5, 6]]` cho `[1, 2, 3, 6, 5, 4]`; ma trận chỉ có 1 hàng `[[9]]` cho `[9]`. [Đề gốc LeetCode 54](https://leetcode.com/problems/spiral-matrix/)

Lần đầu mình định làm giống các bài duyệt lưới khác trong ga này: dựng một ma trận `visited` cùng cỡ để biết ô nào đã đi qua rồi, như kiểu lội bàn cờ trong bài duyệt đồ thị lưới. Cách đó đúng, nhưng tốn thêm nguyên một ma trận bool chỉ để trả lời "ô này đi qua chưa" — câu hỏi mà bốn biên biên của khu đất ở trên đã trả lời sẵn.

## Cơ chế

### Cách đối chứng: mô phỏng bốn hướng

Giữ một ma trận `visited` cùng cỡ m × n và một vị trí hiện tại, đi theo hướng hiện tại (phải → xuống → trái → lên, xoay vòng). Ở mỗi ô: ghi vào kết quả, đánh dấu đã thăm, rồi nhìn ô kế tiếp theo hướng hiện tại — nếu ô đó ra ngoài biên ma trận hoặc đã thăm, xoay sang hướng kế tiếp trước khi bước tới. Lặp đúng m × n bước thì dừng (không cần kiểm tra biên phức tạp, vì chỉ có đúng m × n ô để đi).

**Độ phức tạp:** O(mn) thời gian (mỗi ô ghé đúng một lần); O(mn) bộ nhớ phụ cho ma trận `visited`, ngoài mảng kết quả cũng cỡ mn.

### Cách chính: co biên dần

Giữ bốn biến `top, bottom, left, right` là bốn biên hiện tại của phần ma trận chưa đi. Mỗi vòng: đi hết hàng `top` (từ `left` đến `right`), co `top` vào; nếu còn phần trong (`top <= bottom`) thì đi hết cột `right` (từ `top` mới đến `bottom`), co `right` vào; nếu còn phần trong (`left <= right`) thì đi hết hàng `bottom` theo chiều ngược (từ `right` mới đến `left`), co `bottom` vào; nếu còn phần trong (`top <= bottom`) thì đi hết cột `left` theo chiều ngược (từ `bottom` mới đến `top`), co `left` vào. Lặp lại từ đầu cho vòng kế, dừng khi `top > bottom` hoặc `left > right`. Xem thêm [[concepts/boundary-shrinking|co biên dần]].

Bốn lần kiểm tra `top > bottom` / `left > right` **giữa** các cạnh, không phải chỉ ở đầu vòng, là phần dễ bỏ sót nhất — mục "Hiểu lầm và bẫy" bên dưới đo đúng cái giá phải trả khi bỏ sót.

```mermaid
flowchart TB
  A["Đi hết hàng trên<br/>(left → right)"]
  A2["top++"]
  B{"top > bottom?"}
  C["Đi hết cột phải<br/>(top mới → bottom)"]
  C2["right--"]
  D{"left > right?"}
  E["Đi hết hàng dưới<br/>(right mới → left)"]
  E2["bottom--"]
  F{"top > bottom?"}
  G["Đi hết cột trái<br/>(bottom mới → top)"]
  G2["left++"]
  H{"left > right?"}
  Z["Dừng, trả kết quả"]
  A --> A2 --> B
  B -- "có" --> Z
  B -- "không" --> C
  C --> C2 --> D
  D -- "có" --> Z
  D -- "không" --> E
  E --> E2 --> F
  F -- "có" --> Z
  F -- "không" --> G
  G --> G2 --> H
  H -- "có" --> Z
  H -- "không" --> A
```

**Độ phức tạp:** O(mn) thời gian (mỗi ô ghé đúng một lần, bốn vòng lặp con cộng lại đúng mn lần ghi); O(1) bộ nhớ phụ — chỉ bốn biến nguyên, không phụ thuộc m, n. Với kích thước lớn nhất của đề (m = n = 10), cách đối chứng cấp phát 100 ô `bool` cho `visited`; cách chính chỉ cần 4 biến nguyên.

| Cách | Thời gian | Bộ nhớ phụ | Ghi chú |
|---|---|---|---|
| Mô phỏng bốn hướng | O(mn) | O(mn) cho `visited` | Đối chứng |
| Co biên dần | O(mn) | O(1) | Cách chính |

### Hai sai lầm hay gặp, đo trên 192 bộ thử

Mình dựng 192 ma trận thử: mọi cặp (m, n) với m, n từ 1 đến 8, mỗi cặp 3 biến thể giá trị khác nhau — đủ để có ma trận vuông, chữ nhật, một hàng, một cột. Cách chính khớp cách đối chứng trên toàn bộ 192/192 bộ thử.

- **Giả định ma trận luôn vuông** (lấy `matrix.length` làm cả số hàng và số cột, bỏ qua `matrix[0].length` thật): sai trên 168/192 bộ thử. Ví dụ cụ thể, với `[[1, 2, 3], [4, 5, 6]]` (2 hàng, 3 cột), nó coi như ma trận 2×2 và trả `[1, 2, 5, 4]`, bỏ hẳn cột thứ ba — đáp án đúng là `[1, 2, 3, 6, 5, 4]`.
- **Thiếu bốn lần kiểm tra biên giữa các cạnh** (chỉ kiểm tra `top <= bottom && left <= right` ở đầu mỗi vòng, không kiểm tra lại sau mỗi cạnh): sai trên 84/192 bộ thử, đúng vào nhóm ma trận chỉ còn 1 hàng hoặc 1 cột. Ví dụ, với `[[1, 2, 3, 4, 5]]` (1 hàng), nó đi hết hàng đó rồi **đi lại** chính hàng đó theo hướng ngược, ra `[1, 2, 3, 4, 5, 4, 3, 2, 1]` (9 phần tử) thay vì `[1, 2, 3, 4, 5]` (5 phần tử). Với `[[1], [2], [3], [4]]` (1 cột) nó ra `[1, 2, 3, 4, 3, 2]` (6 phần tử) thay vì `[1, 2, 3, 4]` (4 phần tử).

## Ví dụ chạy được

[TypeScript](../code/neetcode-spiral-matrix/spiral.ts) · [Python](../code/neetcode-spiral-matrix/spiral.py) · [Go](../code/neetcode-spiral-matrix/spiral.go) · [Java](../code/neetcode-spiral-matrix/spiral.java) · [JavaScript](../code/neetcode-spiral-matrix/spiral.js) · [PHP](../code/neetcode-spiral-matrix/spiral.php) · [Rust](../code/neetcode-spiral-matrix/spiral.rs)

```ts
// Cách chính: bốn biên top/bottom/left/right, không cần ma trận phụ nào
function spiralOrder(matrix: Matrix): number[] {
    const res: number[] = []
    let top = 0,
        bottom = matrix.length - 1
    let left = 0,
        right = matrix[0].length - 1
    while (top <= bottom && left <= right) {
        for (let col = left; col <= right; col++) res.push(matrix[top][col])
        top++
        if (top > bottom) break // ma trận chỉ còn 1 hàng: đừng đi lại hàng đó theo cột phải
        for (let row = top; row <= bottom; row++) res.push(matrix[row][right])
        right--
        if (left > right) break // chỉ còn 1 cột: đừng đi lại theo hàng dưới
        for (let col = right; col >= left; col--) res.push(matrix[bottom][col])
        bottom--
        if (top > bottom) break
        for (let row = bottom; row >= top; row--) res.push(matrix[row][left])
        left++
    }
    return res
}
```

```python
# Cách chính: bốn biên top/bottom/left/right, không cần ma trận phụ nào
def spiral_order(matrix):
    res = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for col in range(left, right + 1):
            res.append(matrix[top][col])
        top += 1
        if top > bottom:
            break  # ma trận chỉ còn 1 hàng: đừng đi lại hàng đó theo cột phải
        for row in range(top, bottom + 1):
            res.append(matrix[row][right])
        right -= 1
        if left > right:
            break  # chỉ còn 1 cột: đừng đi lại theo hàng dưới
        for col in range(right, left - 1, -1):
            res.append(matrix[bottom][col])
        bottom -= 1
        if top > bottom:
            break
        for row in range(bottom, top - 1, -1):
            res.append(matrix[row][left])
        left += 1
    return res
```

```go
// Cách chính: bốn biên top/bottom/left/right, không cần ma trận phụ nào
func spiralOrder(matrix [][]int) []int {
	res := []int{}
	top, bottom := 0, len(matrix)-1
	left, right := 0, len(matrix[0])-1
	for top <= bottom && left <= right {
		for col := left; col <= right; col++ {
			res = append(res, matrix[top][col])
		}
		top++
		if top > bottom {
			break // ma trận chỉ còn 1 hàng: đừng đi lại hàng đó theo cột phải
		}
		for row := top; row <= bottom; row++ {
			res = append(res, matrix[row][right])
		}
		right--
		if left > right {
			break // chỉ còn 1 cột: đừng đi lại theo hàng dưới
		}
		for col := right; col >= left; col-- {
			res = append(res, matrix[bottom][col])
		}
		bottom--
		if top > bottom {
			break
		}
		for row := bottom; row >= top; row-- {
			res = append(res, matrix[row][left])
		}
		left++
	}
	return res
}
```

```java
// Cách chính: bốn biên top/bottom/left/right, không cần ma trận phụ nào
static List<Integer> spiralOrder(int[][] matrix) {
    List<Integer> res = new ArrayList<>();
    int top = 0, bottom = matrix.length - 1;
    int left = 0, right = matrix[0].length - 1;
    while (top <= bottom && left <= right) {
        for (int col = left; col <= right; col++) res.add(matrix[top][col]);
        top++;
        if (top > bottom) break; // ma trận chỉ còn 1 hàng: đừng đi lại hàng đó theo cột phải
        for (int row = top; row <= bottom; row++) res.add(matrix[row][right]);
        right--;
        if (left > right) break; // chỉ còn 1 cột: đừng đi lại theo hàng dưới
        for (int col = right; col >= left; col--) res.add(matrix[bottom][col]);
        bottom--;
        if (top > bottom) break;
        for (int row = bottom; row >= top; row--) res.add(matrix[row][left]);
        left++;
    }
    return res;
}
```

```js
// Cách chính: bốn biên top/bottom/left/right, không cần ma trận phụ nào
function spiralOrder(matrix) {
    const res = []
    let top = 0,
        bottom = matrix.length - 1
    let left = 0,
        right = matrix[0].length - 1
    while (top <= bottom && left <= right) {
        for (let col = left; col <= right; col++) res.push(matrix[top][col])
        top++
        if (top > bottom) break // ma trận chỉ còn 1 hàng: đừng đi lại hàng đó theo cột phải
        for (let row = top; row <= bottom; row++) res.push(matrix[row][right])
        right--
        if (left > right) break // chỉ còn 1 cột: đừng đi lại theo hàng dưới
        for (let col = right; col >= left; col--) res.push(matrix[bottom][col])
        bottom--
        if (top > bottom) break
        for (let row = bottom; row >= top; row--) res.push(matrix[row][left])
        left++
    }
    return res
}
```

```php
// Cách chính: bốn biên top/bottom/left/right, không cần ma trận phụ nào
function spiralOrder(array $matrix): array {
    $res = [];
    $top = 0; $bottom = count($matrix) - 1;
    $left = 0; $right = count($matrix[0]) - 1;
    while ($top <= $bottom && $left <= $right) {
        for ($col = $left; $col <= $right; $col++) $res[] = $matrix[$top][$col];
        $top++;
        if ($top > $bottom) break; // ma trận chỉ còn 1 hàng: đừng đi lại hàng đó theo cột phải
        for ($row = $top; $row <= $bottom; $row++) $res[] = $matrix[$row][$right];
        $right--;
        if ($left > $right) break; // chỉ còn 1 cột: đừng đi lại theo hàng dưới
        for ($col = $right; $col >= $left; $col--) $res[] = $matrix[$bottom][$col];
        $bottom--;
        if ($top > $bottom) break;
        for ($row = $bottom; $row >= $top; $row--) $res[] = $matrix[$row][$left];
        $left++;
    }
    return $res;
}
```

```rust
// Cách chính: bốn biên top/bottom/left/right kiểu i32 (không dùng usize, xem phần bẫy), không
// cần ma trận phụ nào
fn spiral_order(matrix: &Vec<Vec<i32>>) -> Vec<i32> {
    let mut res = Vec::new();
    let mut top: i32 = 0;
    let mut bottom: i32 = matrix.len() as i32 - 1;
    let mut left: i32 = 0;
    let mut right: i32 = matrix[0].len() as i32 - 1;
    while top <= bottom && left <= right {
        for col in left..=right {
            res.push(matrix[top as usize][col as usize]);
        }
        top += 1;
        if top > bottom {
            break; // ma trận chỉ còn 1 hàng: đừng đi lại hàng đó theo cột phải
        }
        for row in top..=bottom {
            res.push(matrix[row as usize][right as usize]);
        }
        right -= 1;
        if left > right {
            break; // chỉ còn 1 cột: đừng đi lại theo hàng dưới
        }
        for col in (left..=right).rev() {
            res.push(matrix[bottom as usize][col as usize]);
        }
        bottom -= 1;
        if top > bottom {
            break;
        }
        for row in (top..=bottom).rev() {
            res.push(matrix[row as usize][left as usize]);
        }
        left += 1;
    }
    res
}
```

Các tab trích đúng cách chính (co biên dần); chữ ký TypeScript dùng `type Matrix = number[][]`. File tải về còn có cách đối chứng (mô phỏng bốn hướng) và hai hàm sai lầm dùng để đo ở trên. Chín ca kiểm tra tự dựng gồm hai ví dụ gốc của đề, ma trận 1×1, ma trận 1 hàng, ma trận 1 cột, ma trận vuông 2×2, hai ma trận chữ nhật (2×3 và 3×2), và một ma trận có số âm.

```text
9/9 ca đúng
192/192 ca đúng (đối chiếu mô phỏng bốn hướng)
Giả định ma trận vuông: sai 168/192 ca
Thiếu kiểm tra biên giữa các cạnh: sai 84/192 ca
```

Cả bảy ngôn ngữ in đúng bốn dòng này, cùng các số (mình chạy từng file trong `content/code/neetcode-spiral-matrix/`).

## Hiểu lầm và bẫy hay gặp

- **Giả định ma trận luôn vuông.** Lấy số hàng làm luôn số cột thay vì đọc `matrix[0].length`. Sai trên 168/192 bộ thử ở trên; cụ thể, `[[1, 2, 3], [4, 5, 6]]` ra `[1, 2, 5, 4]` thay vì `[1, 2, 3, 6, 5, 4]`.
- **Thiếu kiểm tra biên giữa các cạnh.** Chỉ kiểm tra `top <= bottom && left <= right` ở đầu mỗi vòng, quên kiểm tra lại ngay sau khi co từng biên. Sai trên 84/192 bộ thử, toàn bộ đều là ma trận chỉ còn 1 hàng hoặc 1 cột ở lượt cuối; ví dụ cụ thể ở phần Cơ chế.
- **Python: chiêu "một dòng" rút gọn quá tay.** Một cách viết phổ biến: `while matrix: res += matrix.pop(0); matrix = list(zip(*matrix))[::-1]`. Nó ra đúng kết quả, nhưng `matrix.pop(0)` sửa trực tiếp đối tượng ma trận gốc trước khi dòng sau gán `matrix` sang một danh sách mới — nên sau khi gọi hàm, ma trận gốc của người gọi bị mất mất hàng đầu. Mình chạy thử: trước khi gọi, ma trận là `[[1, 2, 3], [4, 5, 6], [7, 8, 9]]`; sau khi gọi, biến ở nơi gọi chỉ còn `[[4, 5, 6], [7, 8, 9]]`, dù hàm trả kết quả đúng.
- **Go, Java: ma trận "răng cưa" (các hàng dài không đều) làm sập chương trình.** Cả hai ngôn ngữ cho phép một slice/array hai chiều có các hàng dài khác nhau; nếu code đọc `matrix[row][right]` mà hàng đó ngắn hơn `right`, chương trình crash. Mình chạy thử với `[[1, 2, 3], [4, 5]]`: Go báo `panic: runtime error: index out of range [2] with length 2`; Java báo `ArrayIndexOutOfBoundsException: Index 2 out of bounds for length 2`. Đề bài đảm bảo ma trận không răng cưa nên không gặp trong bài, nhưng code tái sử dụng ở nơi khác nên cẩn thận.
- **JavaScript, PHP: cùng kiểu ma trận răng cưa đó, nhưng không sập mà âm thầm sai.** Mình chạy lại `[[1, 2, 3], [4, 5]]` bằng cùng cách đọc chỉ số: JavaScript trả `[1, 2, 3, undefined, 5, 4]` — không ném lỗi, chỉ chèn `undefined` vào đúng vị trí thiếu. PHP trả một cảnh báo `Warning: Undefined array key 2` và chèn `NULL` vào mảng kết quả, chương trình vẫn chạy tiếp. Không có ngoại lệ nào để bắt, nên lỗi này dễ lọt qua nếu không so khớp từng phần tử của kết quả.
- **Rust: dùng `usize` cho bốn biên rồi trừ 1 khi biên đã bằng 0.** Với ma trận 1 cột, `right` co về 0 rồi bị trừ thêm 1 ở lượt sau. Mình chạy thử hai cách dịch: bản debug (không `-O`) báo ngay `thread 'main' panicked ... attempt to subtract with overflow`; bản release (`rustc -O`, đúng flag bài này dùng để chạy) không panic ở phép trừ (nó tràn vòng thành `18446744073709551615`), mà panic muộn hơn, ngay khi dùng số đó làm chỉ số: `index out of bounds: the len is 1 but the index is 18446744073709551615`. Dùng `i32` (hay `isize`) cho bốn biên, như file trong bài, tránh hẳn kiểu lỗi này.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao "co biên dần" không cần ma trận `visited`?
> Vì bốn biên `top, bottom, left, right` đã nói chính xác phần ma trận nào chưa được đi: mọi ô nằm trong bốn biên đó là chưa thăm, mọi ô ngoài bốn biên là đã thăm ở vòng trước. Không cần nhớ lại từng ô.

> [!question]- Với ma trận chỉ có 1 hàng, chuyện gì xảy ra nếu thiếu kiểm tra `top > bottom` ngay sau khi `top++`?
> Vòng lặp vẫn tưởng còn hàng dưới để đi, nên đi tiếp theo cột phải (xuống hàng không tồn tại hoặc đọc lại chính hàng đó), rồi đi ngược lại hàng đó lần nữa theo hàng dưới — ra kết quả dài hơn và lặp lại các phần tử, như ví dụ `[1, 2, 3, 4, 5]` thành `[1, 2, 3, 4, 5, 4, 3, 2, 1]`.

> [!question]- Với ma trận 2 hàng 3 cột, vì sao giả định ma trận vuông lại sai?
> Vì nó lấy `right = matrix.length - 1 = 1` (coi như 2 cột) thay vì `right = matrix[0].length - 1 = 2` (đúng 3 cột), nên cột thứ ba (chỉ số 2) không bao giờ được đọc tới.

> [!question]- Co biên dần đi theo thứ tự nào, và biên nào co lại sau mỗi cạnh?
> Trên (left → right, co `top`) → phải (top mới → bottom, co `right`) → dưới (right mới → left, co `bottom`) → trái (bottom mới → top, co `left`) → lặp lại từ trên với bốn biên đã co.

> [!question]- Vì sao nên dùng `i32` thay vì `usize` cho bốn biên trong Rust?
> Vì `right` hay `bottom` có thể cần giảm xuống dưới 0 về mặt logic khi ma trận chỉ còn 1 cột hoặc 1 hàng ở lượt cuối, trước khi vòng lặp kịp kiểm tra và dừng. `usize` không biểu diễn được số âm: phép trừ đó tràn số, dẫn tới panic (debug) hoặc một giá trị chỉ số khổng lồ gây panic muộn hơn (release). `i32` cho phép giá trị âm đi qua an toàn, và bốn biên luôn kiểm tra `> `/`<=` ngay sau đó.

## Tham khảo

- [LeetCode 54: Spiral Matrix](https://leetcode.com/problems/spiral-matrix/)
