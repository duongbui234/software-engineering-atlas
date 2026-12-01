---
title: "Rotate Image"
description: "Xoay ma trận vuông 90° theo chiều kim đồng hồ mà không cấp phát ma trận thứ hai: lật qua đường chéo (transpose, chỉ nửa trên tam giác) rồi đảo từng hàng, đối chiếu với cách vét cạn dựng ma trận mới và đo bộ nhớ phụ ở n = 50."
date: 2026-11-28
tags: [algorithms, neetcode, matrices]
level: intermediate
draft: false
type: problem
lc: 48
sources:
  - https://leetcode.com/problems/rotate-image/
---

> [!tldr] Đọc nhanh
> - Ma trận vuông n×n, xoay 90° theo chiều kim đồng hồ **tại chỗ**: không được cấp phát ma trận thứ hai.
> - Cách chính là [[concepts/in-place-transpose|lật qua đường chéo rồi đảo hàng]]: transpose (tráo `a[i][j]` với `a[j][i]`, chỉ nửa trên tam giác, `i < j`), rồi đảo ngược từng hàng. O(n²) thời gian, O(1) bộ nhớ phụ.
> - Vét cạn (dựng ma trận mới theo công thức rồi copy lại) cũng đúng, nhưng cần thêm n² ô nhớ — đúng cái đề cấm, nên chỉ dùng làm trọng tài đối chiếu.
> - Ở n = 50, mình đo được: tại chỗ 2.475 phép tráo và 0 ô nhớ phụ; vét cạn 5.000 lần viết và 2.500 ô nhớ phụ (ma trận mới).
> - Tráo cả ma trận (không chỉ nửa trên tam giác) lật hai lần, coi như không transpose: sai 2.999/3.000 ca mình thử. Đảo thứ tự các hàng thay vì đảo từng hàng sai cả 3.000/3.000 ca. Đảo cột thay vì đảo hàng ra đúng ảnh xoay **ngược** chiều kim đồng hồ, không phải cùng chiều.

> [!info] Bối cảnh
> Đây là bài LeetCode 48, bài mở đầu của [[posts/2026-11-28-neetcode-matrices|ga MISC-06: Ma trận]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình hình dung một tấm bìa cứng hình vuông chia ô, mỗi ô tô một màu, và việc cần làm là xoay cả tấm bìa 90° mà không được lấy tấm bìa thứ hai ra để chép màu sang — chỉ được di chuyển các ô màu ngay trên tấm bìa gốc. Bạn chỉ cần biết mảng hai chiều (ma trận); không cần biết gì về framework hay repo nào.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Ma trận vuông n×n: bảng số có đúng n hàng và n cột.
> - Transpose: lật ma trận qua đường chéo chính (đường nối góc trên-trái tới góc dưới-phải), hàng thứ i thành cột thứ i.
> - Tại chỗ (in-place): sửa trực tiếp trên mảng được truyền vào, không cấp phát một mảng mới có cùng cấp độ lớn với input để chứa kết quả.
> - Nửa trên tam giác: tập các ô `(i, j)` với `i < j`, nằm phía trên đường chéo chính.
> - Bộ nhớ phụ (auxiliary space): bộ nhớ ngoài phần input, dùng thêm để tính ra kết quả.

## Hình dung trước: xoay tấm bìa vuông

Tấm bìa của mình là một bảng ô vuông n×n, mỗi ô tô một màu. Xoay tấm bìa 90° sang phải thì ô ở góc trên-trái phải chạy ra góc trên-phải, và cứ thế. Cách mình hay làm ngoài đời — nhón tấm bìa lên và xoay cả khối — không áp dụng được ở đây, vì "xoay tại chỗ" nghĩa là chỉ được di chuyển từng ô màu ngay trên tấm bìa, không được đặt một tấm bìa trống bên cạnh để xếp lại.

Mẹo: lật tấm bìa qua đường chéo chính trước (góc trên-trái và góc dưới-phải giữ nguyên, các ô còn lại tráo chỗ với ô đối xứng qua đường chéo). Sau khi lật, chỉ cần đảo ngược thứ tự ô trong từng hàng là ra đúng tấm bìa đã xoay 90°.

| Đời thường | Khái niệm |
|---|---|
| Tấm bìa vuông n×n ô màu | ma trận vuông n×n |
| Xoay cả tấm bìa 90° sang phải | xoay ma trận 90° theo chiều kim đồng hồ |
| Lật tấm bìa qua đường chéo trước | transpose: tráo `a[i][j]` với `a[j][i]` |
| Mỗi cặp ô đối xứng chỉ tráo một lần | chỉ cần `i < j`, tráo đủ hai chiều cùng lúc |
| Đảo ngược thứ tự ô trong từng hàng | đảo (reverse) mỗi hàng, sau khi đã transpose |
| Không được lấy tấm bìa thứ hai ra để chép | yêu cầu O(1) bộ nhớ phụ của đề |

```mermaid
flowchart TB
  A["Tấm bìa gốc<br/>n hàng, n cột"]
  B["Lật qua đường chéo<br/>tráo a[i][j] với a[j][i]"]
  C["Đảo ngược từng hàng<br/>một lượt cho mỗi hàng"]
  D["Tấm bìa đã xoay<br/>90° theo chiều kim đồng hồ"]
  A --> B --> C --> D
```

## Vấn đề: xoay ma trận vuông tại chỗ

Cho một ma trận vuông `matrix` kích thước n×n (danh sách n hàng, mỗi hàng n số nguyên), 1 ≤ n ≤ 20, mỗi số trong [−1000, 1000]. Hãy xoay ma trận 90° theo chiều kim đồng hồ, sửa trực tiếp trên `matrix`, không trả về gì và không cấp phát một ma trận thứ hai để chứa kết quả. Ví dụ của mình: với ma trận 3×3 `[[2, 4, 6], [8, 10, 12], [14, 16, 18]]`, kết quả là `[[14, 8, 2], [16, 10, 4], [18, 12, 6]]` (cột trái cũ, đọc từ dưới lên, trở thành hàng trên mới). [Đề gốc LeetCode 48](https://leetcode.com/problems/rotate-image/)

Lần đầu mình nghĩ ngay tới việc dựng một ma trận mới theo đúng công thức xoay, gán giá trị rồi trả về — đơn giản nhưng lại cấp phát đúng thứ đề cấm.

## Cơ chế

### Vét cạn: dựng ma trận mới theo công thức

Xoay 90° theo chiều kim đồng hồ có công thức trực tiếp: ô ở hàng `i` cột `j` của ma trận mới nhận giá trị từ ô `(n − 1 − j, i)` của ma trận cũ. Viết thành vòng lặp theo chiều ngược — đi qua từng ô `(i, j)` của ma trận **cũ**, gán nó vào ô `(j, n − 1 − i)` của ma trận **mới** — rồi copy ma trận mới đè lên `matrix` (đề bắt sửa tại chỗ, nên vẫn phải copy lại). O(n²) thời gian, O(n²) bộ nhớ phụ cho ma trận mới. Mình giữ cách này làm trọng tài đối chiếu, không phải cách nộp, vì nó cấp phát đúng thứ đề cấm.

### Cách chính: transpose rồi đảo hàng

Tách xoay 90° thành hai bước đơn giản hơn, cả hai làm tại chỗ:

1. **Transpose**: với mọi `i < j`, tráo `matrix[i][j]` và `matrix[j][i]`. Chỉ cần nửa trên tam giác — tráo cả `j < i` nữa sẽ tráo lại lần hai, coi như không làm gì.
2. **Đảo từng hàng**: với mỗi hàng, đảo ngược thứ tự phần tử (`lo`/`hi` tiến vào giữa).

Cả hai chỉ swap trong chính `matrix`, không cấp phát gì thêm: O(n²) thời gian, O(1) bộ nhớ phụ.

Vì sao hai bước này ra đúng công thức xoay? Gọi `t` là ma trận sau transpose: `t[i][j] = matrix_cũ[j][i]`. Đảo hàng `i` của `t` cho `r[i][j] = t[i][n-1-j] = matrix_cũ[n-1-j][i]`. Đó đúng là công thức "ô `(i,j)` mới lấy từ ô `(n-1-j, i)` cũ" ở trên. Xoay ngược chiều kim đồng hồ thì làm ngược lại: transpose rồi đảo **cột** (hoặc đảo hàng trước rồi mới transpose).

| Cách | Thời gian | Bộ nhớ phụ | Ghi chú |
|---|---|---|---|
| Vét cạn (ma trận mới) | O(n²) | O(n²) | Trọng tài đối chiếu, không hợp quy định của đề |
| Transpose rồi đảo hàng | O(n²) | O(1) | Cách chính, tại chỗ |

### Hai bẫy hay gặp khi viết tay

```mermaid
flowchart TB
  subgraph S1["Tráo cả ma trận"]
    direction LR
    A1["i, j chạy hết<br/>không chỉ i < j"] ~~~ A2["mỗi cặp tráo<br/>hai lần: về chỗ cũ"]
  end
  subgraph S2["Đảo cả khối hàng"]
    direction LR
    B1["dùng reverse() trên<br/>cả ma trận"] ~~~ B2["lật trên-dưới<br/>không phải xoay"]
  end
  S1 ~~~ S2
```

- **Tráo cả ma trận** (vòng `j` chạy từ 0 thay vì từ `i + 1`): mỗi cặp bị tráo hai lần, transpose coi như không đổi gì, rồi chỉ còn bước đảo hàng chạy một mình — sai trên 2.999/3.000 ma trận ngẫu nhiên mình thử (n từ 2 đến 8).
- **Đảo thứ tự các hàng** thay vì đảo từng hàng (gọi `reverse()` trên cả `matrix`): lật ma trận trên-dưới, không xoay — sai cả 3.000/3.000 ca.
- **Đảo cột thay vì đảo hàng** sau transpose: không sai theo nghĩa "crash", nhưng ra đúng ảnh xoay **ngược** chiều kim đồng hồ ở cả 3.000/3.000 ca mình thử, chứ không phải cùng chiều đề yêu cầu.

### Đo: bộ nhớ phụ ở n = 50

Đề chỉ cho n ≤ 20 nên sự khác biệt về bộ nhớ không đáng kể, nhưng để thấy nó tăng theo n², mình dựng một ma trận n = 50 theo công thức cố định rồi đếm trực tiếp trong code (không phải đo thời gian, không cần "trên máy mình"): cách tại chỗ làm 2.475 phép tráo và dùng 0 ô nhớ phụ; vét cạn làm 5.000 lần viết (2.500 lúc dựng ma trận mới, 2.500 lúc copy lại) và cấp phát 2.500 ô nhớ phụ cho ma trận mới (= n²). Số phép tráo của cách tại chỗ đúng bằng công thức `n(n-1)/2` (transpose) `+ n·⌊n/2⌋` (đảo hàng) = 1.225 + 1.250 = 2.475.

## Ví dụ chạy được

[TypeScript](../code/neetcode-rotate-image/rotate.ts) · [Python](../code/neetcode-rotate-image/rotate.py) · [Go](../code/neetcode-rotate-image/rotate.go) · [Java](../code/neetcode-rotate-image/rotate.java) · [JavaScript](../code/neetcode-rotate-image/rotate.js) · [PHP](../code/neetcode-rotate-image/rotate.php) · [Rust](../code/neetcode-rotate-image/rotate.rs)

```ts
// Cách chính: lật qua đường chéo chính (transpose, chỉ nửa trên tam giác), rồi đảo từng hàng — O(n²) thời gian, O(1) bộ nhớ phụ
function rotate(matrix: Mat, counter = { swaps: 0 }): void {
    const n = matrix.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const t = matrix[i][j]
            matrix[i][j] = matrix[j][i]
            matrix[j][i] = t
            counter.swaps++ // tráo a[i][j] và a[j][i], chỉ nửa tam giác trên
        }
    }
    for (let i = 0; i < n; i++) {
        for (let lo = 0, hi = n - 1; lo < hi; lo++, hi--) {
            const t = matrix[i][lo]
            matrix[i][lo] = matrix[i][hi]
            matrix[i][hi] = t
            counter.swaps++ // đảo hàng i
        }
    }
}
```

```python
# Cách chính: lật qua đường chéo chính (transpose, chỉ nửa trên tam giác), rồi đảo từng hàng — O(n²) thời gian, O(1) bộ nhớ phụ
def rotate(matrix, counter=None):
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]  # tráo a[i][j] và a[j][i], chỉ nửa tam giác trên
            if counter is not None:
                counter["swaps"] += 1
    for row in matrix:
        lo, hi = 0, n - 1
        while lo < hi:
            row[lo], row[hi] = row[hi], row[lo]  # đảo hàng
            if counter is not None:
                counter["swaps"] += 1
            lo += 1
            hi -= 1
```

```go
// Cách chính: lật qua đường chéo chính (transpose, chỉ nửa trên tam giác), rồi đảo từng hàng — O(n²) thời gian, O(1) bộ nhớ phụ
func rotate(matrix [][]int, swaps *int64) {
	n := len(matrix)
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j] // tráo a[i][j] và a[j][i], chỉ nửa tam giác trên
			*swaps++
		}
	}
	for i := 0; i < n; i++ {
		for lo, hi := 0, n-1; lo < hi; lo, hi = lo+1, hi-1 {
			matrix[i][lo], matrix[i][hi] = matrix[i][hi], matrix[i][lo] // đảo hàng i
			*swaps++
		}
	}
}
```

```java
// Cách chính: lật qua đường chéo chính (transpose, chỉ nửa trên tam giác), rồi đảo từng hàng — O(n²) thời gian, O(1) bộ nhớ phụ
static void rotate(int[][] matrix) {
    int n = matrix.length;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int t = matrix[i][j];
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = t; // tráo a[i][j] và a[j][i], chỉ nửa tam giác trên
            swaps++;
        }
    }
    for (int i = 0; i < n; i++) {
        for (int lo = 0, hi = n - 1; lo < hi; lo++, hi--) {
            int t = matrix[i][lo];
            matrix[i][lo] = matrix[i][hi];
            matrix[i][hi] = t; // đảo hàng i
            swaps++;
        }
    }
}
```

```js
// Cách chính: lật qua đường chéo chính (transpose, chỉ nửa trên tam giác), rồi đảo từng hàng — O(n²) thời gian, O(1) bộ nhớ phụ
function rotate(matrix, counter = { swaps: 0 }) {
    const n = matrix.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const t = matrix[i][j]
            matrix[i][j] = matrix[j][i]
            matrix[j][i] = t
            counter.swaps++ // tráo a[i][j] và a[j][i], chỉ nửa tam giác trên
        }
    }
    for (let i = 0; i < n; i++) {
        for (let lo = 0, hi = n - 1; lo < hi; lo++, hi--) {
            const t = matrix[i][lo]
            matrix[i][lo] = matrix[i][hi]
            matrix[i][hi] = t
            counter.swaps++ // đảo hàng i
        }
    }
}
```

```php
// Cách chính: lật qua đường chéo chính (transpose, chỉ nửa trên tam giác), rồi đảo từng hàng — O(n²) thời gian, O(1) bộ nhớ phụ
// PHP truyền mảng theo giá trị, nên hàm nhận tham chiếu &$matrix mới sửa được ma trận của người gọi
function rotate(array &$matrix): void {
    global $swaps;
    $n = count($matrix);
    for ($i = 0; $i < $n; $i++) {
        for ($j = $i + 1; $j < $n; $j++) {
            [$matrix[$i][$j], $matrix[$j][$i]] = [$matrix[$j][$i], $matrix[$i][$j]]; // tráo a[i][j] và a[j][i], chỉ nửa tam giác trên
            $swaps++;
        }
    }
    for ($i = 0; $i < $n; $i++) {
        $lo = 0;
        $hi = $n - 1;
        while ($lo < $hi) {
            [$matrix[$i][$lo], $matrix[$i][$hi]] = [$matrix[$i][$hi], $matrix[$i][$lo]]; // đảo hàng i
            $swaps++;
            $lo++;
            $hi--;
        }
    }
}
```

```rust
// Cách chính: lật qua đường chéo chính (transpose, chỉ nửa trên tam giác), rồi đảo từng hàng — O(n²) thời gian, O(1) bộ nhớ phụ
fn rotate(matrix: &mut Mat, swaps: &mut u64) {
    let n = matrix.len();
    for i in 0..n {
        for j in (i + 1)..n {
            let t = matrix[i][j];
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = t; // tráo a[i][j] và a[j][i], chỉ nửa tam giác trên
            *swaps += 1;
        }
    }
    for row in matrix.iter_mut() {
        let (mut lo, mut hi) = (0, n - 1);
        while lo < hi {
            row.swap(lo, hi); // đảo hàng
            *swaps += 1;
            lo += 1;
            hi -= 1;
        }
    }
}
```

Các tab trích cách chính (`Mat` trong bản TypeScript là `number[][]`); tham số đếm (`swaps`/`counter`) chỉ để phục vụ phép đo ở trên, không cần khi nộp bài. File tải về còn có hàm vét cạn (`rotateBrute`/`rotate_brute`) dùng làm trọng tài. Tám ca kiểm tra tự dựng gồm ma trận 1×1, 2×2, 3×3, một ma trận 4×4 có số âm, một ma trận toàn số giống nhau (2×2), một ma trận 5×5 có giá trị chạm biên −1000/1000, một ca "xoay bốn lần phải về đúng ma trận gốc" (360°), và một ca đối chiếu cách chính với vét cạn trên một ma trận 6×6 khác các ca trên. File còn đối chiếu cách chính với vét cạn trên 3.000 ma trận ngẫu nhiên kích thước 1 đến 8 (cùng công thức sinh số ngẫu nhiên Park-Miller ở cả bảy ngôn ngữ, nên số ca ra giống nhau), rồi đo số phép tráo và số lần viết ở n = 50.

```text
8/8 ca đúng
3000/3000 ca đúng (đối chiếu vét cạn)
n = 50: tại chỗ 2475 phép tráo, bộ nhớ phụ 0 ô; vét cạn 5000 lần viết, bộ nhớ phụ 2500 ô (ma trận mới)
```

Cả bảy ngôn ngữ in đúng ba dòng trên, với cùng số liệu ở từng dòng (đây là số của TypeScript).

## Hiểu lầm và bẫy hay gặp

- Tráo cả ma trận (vòng `j` chạy từ 0 thay vì từ `i + 1`): mỗi cặp bị tráo hai lần nên transpose coi như không đổi gì. Mình chạy thử trên 3.000 ma trận ngẫu nhiên (n từ 2 đến 8): sai 2.999/3.000 (một ca đúng "may rủi" là ma trận mà xoay 90° tình cờ trùng với bản gốc).
- Gọi hàm đảo cả mảng ngoài (`matrix.reverse()` trong TS/JS, `matrix[::-1]` gán lại biến ngoài trong Python...) để "đảo hàng", nhưng hàm đó đảo **thứ tự các hàng**, không đảo phần tử trong từng hàng. Mình chạy thử: sai cả 3.000/3.000 ca.
- Đảo cột thay vì đảo hàng sau transpose: không lỗi cú pháp, nhưng ra đúng ảnh xoay ngược chiều kim đồng hồ ở cả 3.000/3.000 ca mình thử, không phải chiều đề yêu cầu.
- Quên rằng chỉ cần nửa trên tam giác (`i < j`): tráo luôn cả `i > j` sẽ tráo lại đúng cặp đã tráo, coi như transpose bị hủy.
- Với n = 1, không có cặp nào để tráo và không có gì để đảo trong hàng duy nhất, nên cả bản đúng và các bẫy trên đều "đúng" một cách vô nghĩa — n = 1 không phải bằng chứng cho thấy code đúng.
- TypeScript, JavaScript: `const t = matrix[i][j]; matrix[i][j] = matrix[j][i]; matrix[j][i] = t` cần đúng ba dòng theo thứ tự; gán tắt kiểu `matrix[i][j] = matrix[j][i] = matrix[i][j]` chạy vế phải trước: `matrix[j][i] = matrix[i][j]` ghi đè `matrix[j][i]` bằng giá trị cũ của `matrix[i][j]` (mất luôn giá trị cũ của `matrix[j][i]`), rồi gán đúng kết quả đó ngược lại cho `matrix[i][j]` — tức `matrix[i][j]` không hề đổi. Mình chạy thử trên ma trận 2×2 `[[1,2],[3,4]]`: sau bước này ma trận thành `[[1,2],[2,4]]` (mất giá trị 3), đảo hàng cho `[[2,1],[4,2]]` thay vì đúng `[[3,1],[4,2]]`.
- Python: `matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]` an toàn vì vế phải được tính xong trước khi gán (tuple tạm). Nhưng viết tay hai dòng riêng như TypeScript ở trên cũng bị lỗi tương tự.
- Go: `matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]` cũng an toàn nhờ Go tính hết vế phải trước khi gán. Nhầm `row := matrix[i]` rồi sửa `row[k]` tưởng là bản sao: `row` chỉ là một slice header trỏ vào cùng mảng nền, nên sửa `row` sửa luôn `matrix[i]` — ở đây lại là điều mình muốn, nhưng cần hiểu rõ để không sợ "mất" thay đổi.
- Java: ba dòng tráo phải viết tay như C, Java không có cú pháp tráo một dòng; viết `matrix[i][j] = matrix[j][i]` rồi `matrix[j][i] = matrix[i][j]` (thiếu biến tạm `t`) làm dòng thứ hai đọc lại giá trị `matrix[i][j]` vừa bị dòng đầu ghi đè, nên cả hai ô cùng mang giá trị cũ của `matrix[j][i]`, mất hẳn giá trị cũ của `matrix[i][j]`. Mình chạy thử trên `[[1,2],[3,4]]`: sau bước "transpose" này ma trận thành `[[1,3],[3,4]]` (đúng ra phải là `[[1,3],[2,4]]`), đảo hàng cho `[[3,1],[4,3]]` thay vì đúng `[[3,1],[4,2]]`.
- PHP: mảng truyền vào hàm theo giá trị, nên `function rotate(array $matrix)` (thiếu `&`) sửa bản sao local, ma trận của người gọi không đổi gì — mình chạy thử: bỏ `&` thì `matrix` ở ngoài hàm vẫn giữ nguyên bản gốc sau khi gọi `rotate($m)`.
- Rust: `row.swap(lo, hi)` tự xử lý mượn (borrow) an toàn; viết tay `let t = row[lo]; row[lo] = row[hi]; row[hi] = t` cũng được nhưng dài hơn. Riêng bước transpose, viết bằng `std::mem::swap` kiểu `let (a, b) = (&mut matrix[i][j], &mut matrix[j][i]); std::mem::swap(a, b)` mượn `matrix` làm mutable hai lần cùng lúc trong một biểu thức — mình chạy thử: lỗi biên dịch `error[E0499]: cannot borrow *matrix as mutable more than once at a time`. Code trong file tránh được vì chỉ gán tuần tự qua biến tạm (`let t = matrix[i][j]; matrix[i][j] = matrix[j][i]; matrix[j][i] = t`), không giữ hai borrow mutable cùng lúc.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao bước transpose chỉ cần tráo các cặp `i < j`, không cần tráo hết cả ma trận?
> Mỗi cặp ô đối xứng qua đường chéo chỉ cần tráo một lần. Nếu lặp cả `i` và `j` từ 0 đến n−1, mỗi cặp `(i, j)` và `(j, i)` sẽ bị tráo hai lần (một lần khi xét `(i,j)`, một lần khi xét `(j,i)`), coi như không đổi gì — mình chạy thử: sai 2.999/3.000 ma trận ngẫu nhiên.

> [!question]- Vì sao transpose rồi đảo hàng lại ra đúng xoay 90° theo chiều kim đồng hồ, không phải ngược chiều?
> Gọi ma trận cũ là `matrix_cũ`. Sau transpose, `t[i][j] = matrix_cũ[j][i]`. Đảo hàng `i` cho `r[i][j] = t[i][n-1-j] = matrix_cũ[n-1-j][i]`. Đó đúng là công thức xoay 90° theo chiều kim đồng hồ: ô mới `(i,j)` lấy từ ô cũ `(n-1-j, i)`.

> [!question]- Nếu đảo cột thay vì đảo hàng sau transpose thì ra kết quả gì?
> Ra đúng ảnh xoay 90° theo chiều **ngược** kim đồng hồ, không phải cùng chiều đề yêu cầu — mình chạy thử: khớp công thức ngược chiều kim đồng hồ ở cả 3.000/3.000 ca.

> [!question]- Vì sao cách vét cạn (dựng ma trận mới) đúng nhưng không được chấp nhận làm cách nộp bài?
> Đề yêu cầu rõ "không cấp phát ma trận thứ hai" (sửa tại chỗ). Vét cạn dựng một ma trận mới có cùng cấp độ lớn n² để chứa kết quả rồi copy lại, tức cấp phát đúng thứ đề cấm, dù kết quả cuối vẫn đúng.

> [!question]- Với n = 1, các bẫy "tráo cả ma trận" hay "đảo thứ tự các hàng" có bị lộ ra không?
> Không. Với n = 1 không có cặp `i < j` nào để tráo và hàng duy nhất chỉ có một phần tử nên không có gì để đảo, nên mọi biến thể (đúng và sai) đều trả về đúng ma trận gốc một cách vô nghĩa. n = 1 không kiểm tra được gì về logic transpose hay đảo hàng.

## Tham khảo

- [LeetCode 48: Rotate Image](https://leetcode.com/problems/rotate-image/)
