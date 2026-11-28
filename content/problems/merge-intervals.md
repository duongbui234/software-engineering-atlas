---
title: "Merge Intervals"
description: "Gộp mọi khoảng chồng nhau thành các khoảng rời bằng cách sắp theo đầu trái rồi quét một lượt, chỉ so mỗi khoảng với khoảng vừa gộp cuối cùng và kéo đầu phải bằng max."
date: 2026-11-28
tags: [algorithms, neetcode, intervals, sorting]
level: intermediate
draft: false
type: problem
lc: 56
sources:
  - https://leetcode.com/problems/merge-intervals/
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  - https://pkg.go.dev/sort#Slice
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepEquals(java.lang.Object%5B%5D,java.lang.Object%5B%5D)
  - https://www.php.net/manual/en/function.end.php
  - https://doc.rust-lang.org/error_codes/E0499.html
---

> [!tldr] Đọc nhanh
> - Sắp các khoảng theo đầu trái, rồi đi một lượt: khoảng mới bắt đầu trước hoặc đúng lúc khoảng đang gộp kết thúc thì gộp vào, không thì chốt khoảng đang gộp và mở khoảng mới. Đây là [[concepts/interval-merging|gộp khoảng]].
> - Sau khi sắp, mỗi khoảng chỉ cần so với **khoảng gộp cuối cùng**: mọi khoảng gộp trước đó đã kết thúc trước khi khoảng cuối bắt đầu.
> - Phải viết `end = max(end, next.end)`, không phải `end = next.end`: khoảng sau có thể nằm gọn trong khoảng trước, như `[1, 10]` rồi `[2, 3]`.
> - Khoảng ở đây là khoảng **đóng**, nên `[2, 5]` và `[5, 9]` chạm nhau ở 5 vẫn gộp thành `[2, 9]`. Điều kiện là `next.start <= end`, có dấu bằng.
> - Vét cạn gộp từng cặp tốn O(n³) trường hợp xấu; sắp rồi quét tốn O(n log n). Với 5.000 khoảng rời, vét cạn so 12.497.500 cặp.

> [!info] Bối cảnh
> Đây là bài LeetCode 56, bài neo của [[posts/2026-11-28-neetcode-intervals|ga MISC-05: Khoảng]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình hình dung một hàng rào đánh số cọc, nhiều người chia nhau sơn từng đoạn, và cần biết hàng rào có những đoạn sơn liền nào. Bạn chỉ cần biết mảng, sắp xếp và vòng lặp. Nếu đã đọc [[problems/partition-labels|Partition Labels]] ở ga trước, bạn đã gặp đúng phép gộp này dưới dạng "mỗi chữ là một khoảng".

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Khoảng đóng `[a, b]`: mọi số từ a tới b, **gồm cả hai đầu**. Khác với [[concepts/half-open-interval|khoảng nửa mở]] `[a, b)` không gồm b.
> - [[concepts/interval-overlap|Hai khoảng chồng nhau]]: có ít nhất một điểm chung. Với khoảng đóng, `[a, b]` và `[c, d]` chồng nhau khi `a <= d` và `c <= b`.
> - Đầu trái, đầu phải: số nhỏ và số lớn của một khoảng (`start`, `end`).
> - Comparator: hàm so hai phần tử mà hàm sắp xếp gọi để biết phần tử nào đứng trước. Ở đây nó so đầu trái.
> - [[concepts/sort-then-scan|Sắp rồi quét]]: sắp trước để những thứ liên quan nằm liền nhau, rồi chỉ cần nhìn phần tử kề bên.

## Hình dung trước: sơn hàng rào

Một hàng rào dài có các cọc đánh số 0, 1, 2… Nhiều người tình nguyện chia nhau sơn, mỗi người nộp một phiếu "tôi sơn từ cọc a tới cọc b", sơn luôn cả hai cọc đầu mút. Phiếu nộp lộn xộn, có đoạn trùng nhau, có người sơn lại một đoạn nằm gọn trong đoạn người khác đã sơn. Người quản lý muốn một danh sách gọn: những đoạn hàng rào sơn liền một mạch.

Anh xếp phiếu theo cọc bắt đầu, rồi đi dọc hàng rào. Anh cầm một đoạn "đang sơn liền". Phiếu tiếp theo bắt đầu ở cọc đã sơn (kể cả đúng cọc cuối của đoạn đang cầm), thì đoạn đó nối dài ra, nhưng chỉ dài ra nếu phiếu mới kéo xa hơn. Phiếu tiếp theo bắt đầu ở cọc chưa sơn, thì giữa hai đoạn có chỗ trống: đoạn đang cầm đã xong, anh ghi lại và cầm đoạn mới.

| Đời thường | Khái niệm |
|---|---|
| Hàng rào đánh số cọc | trục số nguyên |
| Phiếu "sơn từ cọc a tới cọc b" | khoảng đóng `[a, b]` |
| Hai đoạn dùng chung ít nhất một cọc | hai khoảng chồng nhau |
| Đoạn sau bắt đầu đúng ở cọc cuối của đoạn trước | chạm nhau ở một đầu: vẫn gộp |
| Xếp phiếu theo cọc bắt đầu | sắp theo đầu trái |
| Đoạn "đang sơn liền" anh đang cầm | khoảng gộp cuối cùng `out[-1]` |
| Phiếu sơn đoạn nằm gọn trong đoạn đã có | khoảng bị chứa: cần `max` |
| Có cọc chưa sơn giữa hai đoạn | khe hở: chốt khoảng đang gộp |
| Danh sách đoạn sơn liền | kết quả |

Với năm phiếu `[4, 6]`, `[1, 2]`, `[9, 12]`, `[5, 7]`, `[11, 11]`, sau khi xếp theo cọc bắt đầu:

```mermaid
flowchart TB
  A["Xếp: [1,2] [4,6] [5,7]<br/>[9,12] [11,11]"]
  B["Cầm [1,2]"]
  C["[4,6]: 4 > 2, có khe<br/>chốt [1,2], cầm [4,6]"]
  D["[5,7]: 5 ≤ 6, gộp<br/>end = max(6, 7) = 7"]
  E["[9,12]: 9 > 7, có khe<br/>chốt [4,7], cầm [9,12]"]
  F["[11,11]: 11 ≤ 12, gộp<br/>end = max(12, 11) = 12"]
  G["Hết phiếu: chốt [9,12]<br/>Đáp án [1,2] [4,7] [9,12]"]
  A --> B --> C --> D --> E --> F --> G
```

Bước F là chỗ `max` cứu mình: nếu gán thẳng `end = 11` thì đoạn `[9, 12]` bị cắt cụt còn `[9, 11]`.

## Vấn đề: gộp các khoảng chồng nhau

Cho một mảng `intervals` gồm từ 1 tới 10⁴ khoảng, mỗi khoảng là một cặp `[start, end]` với `0 <= start <= end <= 10⁴`. Các khoảng chưa được sắp. Hãy gộp mọi khoảng chồng nhau và trả về các khoảng không còn chồng nhau mà phủ đúng những điểm các khoảng ban đầu phủ. LeetCode coi hai khoảng chỉ chạm nhau ở một đầu là chồng nhau, nên các khoảng ở đây là khoảng đóng. Thứ tự kết quả không quan trọng. Ví dụ của mình: `[[6, 8], [1, 3], [2, 4]]` cho `[[1, 4], [6, 8]]`. [Đề gốc LeetCode 56](https://leetcode.com/problems/merge-intervals/)

Lần đầu mình nghĩ cứ đi theo thứ tự đầu vào, gặp khoảng nào chồng với khoảng vừa gộp thì gộp. Với `[[1, 3], [7, 9], [2, 8]]` cách đó giữ `[1, 3]`, thấy `[7, 9]` không chạm nên mở khoảng mới, rồi gộp `[2, 8]` vào `[7, 9]` thành `[2, 9]`, và trả về `[1, 3]`, `[2, 9]`: hai khoảng vẫn chồng nhau. Đáp án đúng là `[[1, 9]]`. Khoảng `[2, 8]` đến muộn nhưng nối hai khoảng trước lại. Phải sắp trước.

## Cơ chế

### Vét cạn: gộp từng cặp cho tới khi hết

Cách thẳng nhất: tìm một cặp khoảng bất kỳ chồng nhau, thay hai khoảng đó bằng `[min hai đầu trái, max hai đầu phải]`, rồi quét lại từ đầu. Khi không còn cặp nào chồng nhau thì dừng. Mỗi lần gộp bớt một khoảng nên có tối đa n − 1 lần gộp, mỗi lượt quét so tối đa n(n − 1)/2 cặp. Trường hợp xấu là O(n³) thời gian, O(n) bộ nhớ cho bản sao. Mình giữ nó làm trọng tài trong file chạy, vì nó không dựa vào thứ tự hay mẹo nào.

Một cách vét cạn khác là coi mỗi khoảng là một đỉnh, nối hai đỉnh khi hai khoảng chồng nhau, rồi mỗi [[concepts/connected-component|thành phần liên thông]] gộp thành một khoảng. Dựng đồ thị đã tốn O(n²) cặp. Mình không viết cách này trong file, chỉ ghi độ phức tạp.

Cái phí của vét cạn: nó so mọi cặp, kể cả hai khoảng nằm cách xa nhau trên trục số. Khi đã sắp theo đầu trái, những khoảng có thể chồng với nhau nằm liền nhau.

### Sắp theo đầu trái rồi quét một lượt

Sắp các khoảng theo `start` tăng dần. Đặt khoảng đầu tiên vào `out`. Với mỗi khoảng tiếp theo `[start, end]`, gọi `last` là khoảng cuối của `out`:

| Trường hợp | Điều kiện | Làm gì |
|---|---|---|
| Chồng hoặc chạm | `start <= last.end` | `last.end = max(last.end, end)` |
| Có khe hở | `start > last.end` | thêm `[start, end]` vào `out` |

Sắp tốn O(n log n), lượt quét tốn O(n), nên tổng là O(n log n), và gần như toàn bộ là của bước sắp. Bộ nhớ O(n) cho kết quả (và cho bản sao nếu không muốn sửa đầu vào).

### Vì sao chỉ cần so với khoảng cuối

Hai điều giữ cho cách quét đúng.

```mermaid
flowchart TB
  A["Bất biến: các khoảng trong out<br/>rời nhau, xếp theo đầu trái,<br/>giữa hai khoảng kề có khe"]
  B["Khoảng mới có start ≥<br/>start của mọi khoảng trong out"]
  C["Khoảng trước last kết thúc<br/>trước last.start ≤ start"]
  D["Nên khoảng mới chỉ có thể<br/>chồng với last"]
  A --> B --> C --> D
```

```mermaid
flowchart TB
  A["Gặp khe: start > last.end"]
  B["Mọi khoảng phía sau có<br/>start' ≥ start > last.end"]
  C["Không khoảng nào phía sau<br/>chạm được last"]
  D["Chốt last là an toàn"]
  A --> B --> C --> D
```

Điều thứ nhất nói khoảng mới không thể chạm một khoảng nằm sâu hơn trong `out`, nên so với `last` là đủ. Điều thứ hai nói khi đã gặp khe thì `last` không bao giờ phải mở lại. Cả hai đều cần đầu vào đã sắp theo đầu trái. Không sắp thì như ví dụ `[[1, 3], [7, 9], [2, 8]]` ở trên: khoảng đến sau vẫn có thể nối hai khoảng đã chốt.

Còn `max` cần vì sắp theo đầu trái không nói gì về đầu phải. `[1, 10]` đứng trước `[2, 3]`, và gán `end = 3` sẽ làm mất đoạn từ 4 tới 10. Với khoảng đóng, điều kiện chồng là `start <= last.end`: `[2, 5]` và `[5, 9]` cùng chứa điểm 5 nên gộp. Còn `[0, 0]` và `[1, 1]` thì không gộp, dù 0 và 1 là hai số nguyên liền nhau: không có điểm chung.

### Đếm theo đầu trái khi giá trị nhỏ

Vì mọi giá trị nằm trong 0…10⁴, có thể bỏ bước sắp bằng một mảng `far` dài V + 1 (V là đầu phải lớn nhất): `far[v]` giữ đầu phải xa nhất trong các khoảng bắt đầu ở v. Đi v từ 0 tới V là đi qua các đầu trái theo thứ tự tăng dần, đúng như sau khi sắp, rồi gộp y hệt. Đây là ý của [[concepts/bucket-sort|bucket sort]]: dùng chính giá trị làm chỉ số. Thời gian O(n + V), bộ nhớ O(V). Cách này chỉ dùng được vì đề giới hạn giá trị; với đầu mút tới 10⁹ thì mảng `far` không vừa bộ nhớ.

| Cách | Thời gian | Bộ nhớ phụ | Ghi chú |
|---|---|---|---|
| Vét cạn gộp từng cặp | O(n³) xấu nhất | O(n) | Trọng tài trong file |
| Đồ thị chồng nhau + thành phần liên thông | O(n²) | O(n²) | Không viết trong file |
| Sắp theo đầu trái + quét | O(n log n) | O(n) | Cách chính |
| Đếm theo đầu trái | O(n + V) | O(V) | Chỉ khi giá trị nhỏ, V ≤ 10⁴ |

### Đo: vét cạn, sắp rồi quét, đếm theo đầu trái

Mình dựng n = 5.000 khoảng rời `[2k, 2k + 1]` (giá trị lớn nhất 9.999, vẫn trong giới hạn), xáo theo `k = i · 2003 mod 5000`. Không cặp nào chồng nhau, nên vét cạn quét đúng một lượt đủ n(n − 1)/2 = 12.497.500 cặp rồi dừng; đây chưa phải trường hợp O(n³) xấu nhất của nó. Sắp rồi quét làm khoảng n log₂ n ≈ 61.000 phép so sánh (ước lượng, mình không đếm). Mỗi ngôn ngữ đo một lần trên máy mình:

| Ngôn ngữ | Vét cạn | Sắp + quét | Đếm theo đầu trái |
|---|---|---|---|
| TypeScript (Node) | 21,8 ms | 0,50 ms | 0,80 ms |
| Python | 679,4 ms | 1,11 ms | 0,99 ms |
| Go | 13,5 ms | 0,58 ms | 0,13 ms |
| Java | 54,8 ms | 2,04 ms | 0,05 ms |
| JavaScript (Node) | 23,4 ms | 0,98 ms | 0,84 ms |
| PHP | 431,4 ms | 2,36 ms | 0,69 ms |
| Rust | 8,8 ms | 0,23 ms | 0,14 ms |

Vét cạn chậm hơn sắp + quét từ khoảng 23 lần (Go) tới khoảng 610 lần (Python) ở đây. Còn giữa sắp + quét và đếm theo đầu trái, cả hai đều dưới 2,5 ms, và ở TypeScript thì đếm còn chậm hơn. Với một lần đo và n = 5.000, mình không kết luận cách nào nhanh hơn; mình chọn sắp + quét làm cách chính vì nó không phụ thuộc giới hạn giá trị.

## Ví dụ chạy được

[TypeScript](../code/neetcode-merge-intervals/merge.ts) · [Python](../code/neetcode-merge-intervals/merge.py) · [Go](../code/neetcode-merge-intervals/merge.go) · [Java](../code/neetcode-merge-intervals/merge.java) · [JavaScript](../code/neetcode-merge-intervals/merge.js) · [PHP](../code/neetcode-merge-intervals/merge.php) · [Rust](../code/neetcode-merge-intervals/merge.rs)

```ts
// Cách chính: sắp theo đầu trái, mỗi khoảng chỉ cần so với khoảng vừa gộp cuối cùng
function merge(intervals: Interval[]): Interval[] {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]) // so số, không so chuỗi
    const out: Interval[] = [[sorted[0][0], sorted[0][1]]]
    for (const [start, end] of sorted.slice(1)) {
        const last = out[out.length - 1]
        if (start <= last[1]) {
            last[1] = Math.max(last[1], end) // khoảng sau có thể nằm gọn trong khoảng trước
        } else {
            out.push([start, end]) // có khe hở: khoảng đang gộp đã xong
        }
    }
    return out
}
```

```python
# Cách chính: sắp theo đầu trái, mỗi khoảng chỉ cần so với khoảng vừa gộp cuối cùng
def merge(intervals):
    ordered = sorted(intervals, key=lambda iv: iv[0])
    out = [[ordered[0][0], ordered[0][1]]]  # chép ra, không sửa list của đầu vào
    for start, end in ordered[1:]:
        last = out[-1]
        if start <= last[1]:
            last[1] = max(last[1], end)  # khoảng sau có thể nằm gọn trong khoảng trước
        else:
            out.append([start, end])  # có khe hở: khoảng đang gộp đã xong
    return out
```

```go
// Cách chính: sắp theo đầu trái, mỗi khoảng chỉ cần so với khoảng vừa gộp cuối cùng
func merge(intervals [][]int) [][]int {
	sorted := copyAll(intervals) // sort.Slice sắp tại chỗ: chép ra để không đảo đầu vào
	sort.Slice(sorted, func(i, j int) bool { return sorted[i][0] < sorted[j][0] })
	out := [][]int{sorted[0]}
	for _, iv := range sorted[1:] {
		last := out[len(out)-1]
		if iv[0] <= last[1] {
			last[1] = max(last[1], iv[1]) // khoảng sau có thể nằm gọn trong khoảng trước
		} else {
			out = append(out, iv) // có khe hở: khoảng đang gộp đã xong
		}
	}
	return out
}
```

```java
// Cách chính: sắp theo đầu trái, mỗi khoảng chỉ cần so với khoảng vừa gộp cuối cùng
static int[][] mergeIntervals(int[][] intervals) {
    int[][] sorted = copyAll(intervals);
    Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0])); // không dùng a[0] - b[0]: có thể tràn số
    List<int[]> out = new ArrayList<>();
    out.add(sorted[0]);
    for (int i = 1; i < sorted.length; i++) {
        int[] last = out.get(out.size() - 1);
        if (sorted[i][0] <= last[1]) {
            last[1] = Math.max(last[1], sorted[i][1]); // khoảng sau có thể nằm gọn trong khoảng trước
        } else {
            out.add(sorted[i]); // có khe hở: khoảng đang gộp đã xong
        }
    }
    return out.toArray(new int[0][]);
}
```

```js
// Cách chính: sắp theo đầu trái, mỗi khoảng chỉ cần so với khoảng vừa gộp cuối cùng
function merge(intervals) {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]) // so số, không so chuỗi
    const out = [[sorted[0][0], sorted[0][1]]]
    for (const [start, end] of sorted.slice(1)) {
        const last = out[out.length - 1]
        if (start <= last[1]) {
            last[1] = Math.max(last[1], end) // khoảng sau có thể nằm gọn trong khoảng trước
        } else {
            out.push([start, end]) // có khe hở: khoảng đang gộp đã xong
        }
    }
    return out
}
```

```php
// Cách chính: sắp theo đầu trái, mỗi khoảng chỉ cần so với khoảng vừa gộp cuối cùng
function mergeIntervals(array $intervals): array {
    usort($intervals, fn($a, $b) => $a[0] <=> $b[0]); // usort đánh lại chỉ số 0..n-1
    $out = [$intervals[0]];
    $n = count($intervals);
    for ($i = 1; $i < $n; $i++) {
        $last = count($out) - 1;
        if ($intervals[$i][0] <= $out[$last][1]) {
            $out[$last][1] = max($out[$last][1], $intervals[$i][1]); // khoảng sau có thể nằm gọn trong khoảng trước
        } else {
            $out[] = $intervals[$i]; // có khe hở: khoảng đang gộp đã xong
        }
    }
    return $out;
}
```

```rust
// Cách chính: sắp theo đầu trái, mỗi khoảng chỉ cần so với khoảng vừa gộp cuối cùng
fn merge(mut intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    intervals.sort_unstable_by_key(|iv| iv[0]);
    let mut out: Vec<Vec<i32>> = Vec::with_capacity(intervals.len());
    for iv in intervals {
        if let Some(last) = out.last_mut() {
            if iv[0] <= last[1] {
                last[1] = last[1].max(iv[1]); // khoảng sau có thể nằm gọn trong khoảng trước
                continue;
            }
        }
        out.push(iv); // có khe hở: khoảng đang gộp đã xong
    }
    out
}
```

Các tab trích cách sắp rồi quét. File tải về còn có vét cạn gộp từng cặp (trọng tài), cách đếm theo đầu trái, và ba bản sai: không sắp xếp, bỏ `max`, và so bằng `<`. Mười ca kiểm tra tự dựng gồm một khoảng một điểm, hai khoảng có khe, hai khoảng chạm nhau ở một đầu, một khoảng chứa hai khoảng khác, đầu vào lộn xộn, hai khoảng trùng hệt, hai điểm nguyên liền nhau không gộp, một khoảng đến sau nối hai khoảng trước, khoảng chạm biên 0 và 10⁴, và một ca năm khoảng như hình ở trên. Mỗi ca, cả vét cạn, sắp + quét và đếm theo đầu trái phải ra đúng danh sách mong đợi.

Dòng thứ hai đối chiếu trên mọi danh sách 1 tới 4 khoảng `[s, e]` với `0 <= s <= e <= 3`: có 10 khoảng như vậy, nên 10 + 100 + 1.000 + 10.000 = 11.110 danh sách. Một danh sách tính là đúng khi sắp + quét và đếm theo đầu trái ra đúng kết quả của vét cạn. Ba dòng tiếp theo chạy ba bản sai trên cùng 11.110 danh sách. Dòng cuối là phép đo ở trên (đây là số của TypeScript).

```text
10/10 ca đúng
11110/11110 ca đúng (đối chiếu vét cạn)
Không sắp xếp: sai 3278/11110 ca
Bỏ max (gán end của khoảng sau): sai 5525/11110 ca
So bằng < (khoảng chạm nhau không gộp): sai 6648/11110 ca
n = 5000, 5000 khoảng (khớp): vét cạn 12497500 lần so cặp (21.8 ms), sắp + quét 0.50 ms, đếm theo đầu trái 0.80 ms
```

Cả bảy ngôn ngữ in đúng năm dòng đầu và cùng số cặp ở dòng cuối; chỉ thời gian khác nhau, như bảng ở phần Cơ chế.

## Hiểu lầm và bẫy hay gặp

- Không sắp, chỉ so với khoảng vừa gộp: một khoảng đến muộn có thể nối hai khoảng đã chốt. Sai 3.278/11.110 danh sách.
- Bỏ `max`, gán `end = next.end`: hỏng khi khoảng sau nằm gọn trong khoảng trước, như `[1, 10]` rồi `[2, 3]`. Sai 5.525/11.110 danh sách.
- Dùng `<` thay vì `<=`: hai khoảng đóng chạm nhau ở một đầu như `[2, 5]`, `[5, 9]` không được gộp. Sai 6.648/11.110 danh sách. Ngược lại, khoảng nửa mở như giờ họp ở Meeting Rooms thì chạm nhau không tính là chồng; đọc kỹ đề xem khoảng đóng hay nửa mở.
- Gộp `[0, 0]` và `[1, 1]` vì "liền nhau": hai khoảng đóng này không có điểm chung, nên kết quả vẫn là hai khoảng.
- Quên chốt khoảng cuối cùng. Trong cách viết của file, khoảng đang gộp luôn nằm sẵn trong `out`, nên không có bước chốt riêng ở cuối vòng lặp; nếu giữ khoảng đang gộp trong biến riêng thì phải nhớ thêm nó vào sau vòng lặp.
- Tưởng cần sắp theo cả đầu phải. Không cần: hai khoảng cùng đầu trái chắc chắn chồng nhau, và `max` lo phần đầu phải bất kể thứ tự.
- TypeScript, JavaScript: `sort()` không có comparator so phần tử như chuỗi. Mình chạy `[[10,11],[9,12],[2,3]].sort()` và được `[[10,11],[2,3],[9,12]]`, vì chuỗi `"10,11"` đứng trước `"2,3"`. Luôn truyền `(a, b) => a[0] - b[0]` ([MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)).
- Python: lấy thẳng list con của đầu vào làm khoảng gộp (`out = [ordered[0]]`) rồi sửa `out[-1][1]` là sửa luôn đầu vào. Mình chạy với `[[1, 3], [2, 6]]` và đầu vào thành `[[1, 6], [2, 6]]`. File chép `[ordered[0][0], ordered[0][1]]`.
- Go: `sort.Slice` sắp tại chỗ ([tài liệu](https://pkg.go.dev/sort#Slice)), và `out := [][]int{iv[0]}` dùng chung mảng con với đầu vào. Mình chạy không chép thì đầu vào `[[2 6] [1 3]]` thành `[[1 6] [2 6]]`: vừa bị đảo thứ tự, vừa bị sửa số. File gọi `copyAll` trước.
- Java: comparator `(a, b) -> a[0] - b[0]` tràn số với số âm lớn. Mình chạy với `Integer.MIN_VALUE` và `1` thì được thứ tự `[[1, 2], [-2147483648, 0]]`, sai. Ở bài này giá trị chỉ tới 10⁴ nên chưa tràn, nhưng `Integer.compare` không tốn gì thêm. Còn so hai `int[][]` thì phải dùng `Arrays.deepEquals`; `Arrays.equals` so từng mảng con bằng tham chiếu và trả `false` cho hai mảng cùng nội dung ([tài liệu](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepEquals(java.lang.Object%5B%5D,java.lang.Object%5B%5D))).
- PHP: `end($out)` trả **giá trị** của phần tử cuối, không phải tham chiếu tới nó ([tài liệu](https://www.php.net/manual/en/function.end.php)), nên gán vào biến là được một bản sao. Mình chạy `$last = end($out); $last[1] = 9;` và `$out` vẫn là `[[1,3]]`. File sửa qua chỉ số `$out[$last][1]`.
- Rust: giữ `let last = out.last_mut().unwrap();` rồi gọi `out.push(...)` trong lúc `last` còn được dùng sẽ không biên dịch: lỗi `E0499: cannot borrow out as mutable more than once at a time` ([tài liệu](https://doc.rust-lang.org/error_codes/E0499.html)). File chỉ mượn `last_mut()` trong nhánh gộp rồi `continue`. LeetCode cho Rust ở bài này, chữ ký nhận `Vec<Vec<i32>>` theo giá trị, nên sắp tại chỗ với `mut intervals` là được.

## Câu hỏi tự kiểm tra

> [!question]- Sau khi sắp theo đầu trái, vì sao khoảng mới chỉ cần so với khoảng gộp cuối cùng?
> Các khoảng trong `out` rời nhau và xếp theo đầu trái, nên mọi khoảng trước `last` kết thúc trước `last.start`. Khoảng mới có `start >= last.start`, nên nó không thể chạm khoảng nào trước `last`.

> [!question]- Đầu vào `[[1, 10], [2, 3], [11, 12]]` cho gì, và bản bỏ `max` cho gì?
> Đúng: `[1, 10]` nuốt `[2, 3]`, rồi `11 > 10` nên mở khoảng mới, kết quả `[[1, 10], [11, 12]]`. Bản bỏ `max` gán `end = 3` khi gặp `[2, 3]`, nên ra `[[1, 3], [11, 12]]`, làm mất đoạn 4 tới 10.

> [!question]- `[[1, 4], [4, 5]]` có gộp không? Nếu đây là hai cuộc họp `[1, 4)` và `[4, 5)` thì sao?
> Với khoảng đóng thì có, vì cả hai chứa điểm 4: kết quả `[[1, 5]]`. Với khoảng nửa mở thì hai cuộc họp không có thời điểm chung, nên điều kiện phải là `start < last.end` và chúng không chồng nhau.

> [!question]- Khi nào cách đếm theo đầu trái dùng được, và nó tốn gì?
> Khi mọi đầu mút là số nguyên không âm và nhỏ, như ở đây (≤ 10⁴). Nó tốn O(n + V) thời gian và O(V) bộ nhớ, với V là giá trị lớn nhất. Với đầu mút tới 10⁹ thì mảng không vừa bộ nhớ, và sắp + quét O(n log n) là lựa chọn.

## Tham khảo

- [LeetCode 56: Merge Intervals](https://leetcode.com/problems/merge-intervals/)
- [MDN: Array.prototype.sort()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
- [Go: sort.Slice](https://pkg.go.dev/sort#Slice)
- [Java SE 21: Arrays.deepEquals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepEquals(java.lang.Object%5B%5D,java.lang.Object%5B%5D))
- [PHP: end()](https://www.php.net/manual/en/function.end.php)
- [Rust error code E0499](https://doc.rust-lang.org/error_codes/E0499.html)
