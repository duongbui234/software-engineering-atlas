---
title: "Non-overlapping Intervals"
description: "Bỏ ít khoảng nhất để phần còn lại không chồng nhau, tức giữ được nhiều khoảng nhất: sắp theo đầu phải rồi giữ mọi khoảng bắt đầu không sớm hơn khoảng vừa giữ, kèm chứng minh đổi chỗ và phép đo DP O(n²) với tham lam O(n log n)."
date: 2026-11-28
tags: [algorithms, neetcode, greedy, intervals, dynamic-programming]
level: intermediate
draft: false
type: problem
lc: 435
sources:
  - https://leetcode.com/problems/non-overlapping-intervals/
---

> [!tldr] Đọc nhanh
> - Bỏ ít khoảng nhất cũng là giữ nhiều khoảng nhất: đáp án = n − (số khoảng giữ được tối đa). Hai khoảng chỉ chạm đầu mút, như [1, 2] và [2, 3], **không** tính là chồng.
> - Cách chính là [[concepts/earliest-end-first|kết thúc sớm nhất trước]]: sắp theo đầu phải, đi một lượt, giữ khoảng nào có đầu trái ≥ đầu phải của khoảng vừa giữ. O(n log n) vì phép sắp.
> - Lý do đúng là một chứng minh đổi chỗ: trong một đáp án tốt nhất bất kỳ, thay khoảng đầu tiên bằng khoảng kết thúc sớm nhất vẫn hợp lệ và không mất khoảng nào.
> - Sắp theo đầu trái rồi luôn giữ khoảng đến trước là sai (sai 6.078/54.240 bộ thử), giữ khoảng ngắn nhất trước cũng sai (162/54.240). Sắp theo đầu trái mà gặp chồng thì bỏ khoảng có đầu phải lớn hơn lại đúng.
> - DP kiểu LIS O(n²) mất 49.995.000 bước khi n = 10.000; vòng quét tham lam mất 10.000 bước cộng phép sắp.

> [!info] Bối cảnh
> Đây là bài LeetCode 435 tại [[posts/2026-11-28-neetcode-intervals|ga MISC-05: Khoảng]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình hình dung một sân bóng mini chỉ có một sân, nhận cả chồng phiếu đặt giờ trùng nhau, và người quản lý muốn từ chối ít phiếu nhất. Bạn chỉ cần biết mảng, phép sắp xếp và vòng lặp; đọc [[problems/merge-intervals|Merge Intervals]] trước sẽ quen cách sắp khoảng rồi quét.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Khoảng `[start, end]`: một đoạn thời gian từ `start` tới `end`, với `start < end`. Ở bài này, hai khoảng [a, b] và [c, d] [[concepts/interval-overlap|chồng nhau]] khi `a < d` và `c < b`. Dấu `<` chặt nghĩa là chạm đầu mút không tính, nên trong thực tế khoảng ở đây cư xử như [[concepts/half-open-interval|khoảng nửa mở]] `[start, end)`.
> - [[concepts/sort-then-scan|Sắp rồi quét]]: sắp dữ liệu theo một khóa, sau đó một vòng lặp là đủ quyết định.
> - [[concepts/greedy-choice|Lựa chọn tham lam]]: ở mỗi bước chọn ngay một quyết định cục bộ, không quay lại, rồi chứng minh quyết định đó không làm mất đáp án.
> - Chứng minh đổi chỗ (exchange argument): lấy một đáp án tốt nhất bất kỳ, đổi một phần tử của nó thành phần tử tham lam chọn, rồi chỉ ra đáp án mới vẫn hợp lệ và không tệ hơn.
> - DP (quy hoạch động): lưu đáp án của bài con để dựng đáp án bài lớn. Ở đây bài con là "chuỗi khoảng dài nhất kết thúc ở khoảng i", giống [[problems/longest-increasing-subsequence|Longest Increasing Subsequence]].

## Hình dung trước: một sân bóng, nhiều phiếu đặt

Khu mình có một sân bóng mini duy nhất. Tối thứ Sáu, chủ sân nhận một chồng phiếu đặt giờ, mỗi phiếu ghi giờ vào và giờ ra. Hai đội không thể đá cùng lúc, nhưng đội trước ra lúc 8 giờ thì đội sau vào lúc 8 giờ vẫn được. Chủ sân muốn nhận nhiều phiếu nhất, tức từ chối ít phiếu nhất.

Mẹo của chủ sân: xếp các phiếu theo **giờ ra**, nhận phiếu ra sớm nhất, gạch mọi phiếu vào trước giờ đó, rồi lặp lại. Lý do: phiếu ra sớm nhất trả sân sớm nhất, nên nó để lại nhiều thời gian nhất cho các đội sau. Một phiếu ngắn mà nằm chắn giữa hai phiếu khác chưa chắc là lựa chọn tốt; một phiếu vào sớm nhất mà kéo dài tới khuya lại càng tệ.

| Đời thường | Khái niệm |
|---|---|
| Một phiếu đặt sân | một khoảng `[start, end]` |
| Hai đội đá trùng giờ | hai khoảng chồng nhau (`a < d` và `c < b`) |
| Đội trước ra 8 giờ, đội sau vào 8 giờ | chạm đầu mút: không chồng |
| Xếp phiếu theo giờ ra | sắp theo `end` |
| "Sân trống từ lúc mấy giờ" | `lastEnd`, đầu phải của khoảng vừa giữ |
| Nhận phiếu vào không sớm hơn giờ đó | `start >= lastEnd`: giữ |
| Từ chối ít phiếu nhất | đáp án = n − số khoảng giữ |

Với năm phiếu [2, 6], [1, 3], [4, 5], [5, 9], [7, 8], xếp theo giờ ra thành [1, 3], [4, 5], [2, 6], [7, 8], [5, 9]:

```mermaid
flowchart TB
  A["Sân trống từ đầu"]
  B["[1, 3]: nhận<br/>sân trống từ 3"]
  C["[4, 5]: 4 ≥ 3, nhận<br/>sân trống từ 5"]
  D["[2, 6]: 2 < 5, từ chối"]
  E["[7, 8]: 7 ≥ 5, nhận<br/>sân trống từ 8"]
  F["[5, 9]: 5 < 8, từ chối"]
  G["Nhận 3, từ chối 2<br/>đáp án: 2"]
  A --> B --> C --> D --> E --> F --> G
```

## Vấn đề: bỏ ít khoảng nhất

Cho một mảng n khoảng `[start, end]`, 1 ≤ n ≤ 100.000, mỗi đầu mút là số nguyên trong [−50.000, 50.000] và `start < end`. Hãy trả về số khoảng ít nhất cần bỏ đi để các khoảng còn lại đôi một không chồng nhau. Quy ước của đề: hai khoảng chỉ chạm nhau ở một điểm, như [1, 2] và [2, 3], không tính là chồng. Ví dụ của mình: `[[1, 10], [2, 3], [4, 5]]` cho 1 (bỏ [1, 10]), còn `[[1, 3], [3, 5]]` cho 0. [Đề gốc LeetCode 435](https://leetcode.com/problems/non-overlapping-intervals/)

Lần đầu mình làm như ở Merge Intervals: sắp theo đầu trái, gặp khoảng chồng với khoảng đang giữ thì bỏ khoảng mới. Với `[[1, 10], [2, 3], [4, 5]]` cách đó giữ [1, 10] và bỏ cả hai khoảng sau, ra 2. Đáp án đúng là 1. Khoảng đến trước chưa chắc là khoảng nên giữ: nó có thể chiếm sân tới khuya.

## Cơ chế

### Vét cạn: thử mọi tập con

Mỗi khoảng được giữ hoặc bỏ, nên có 2ⁿ tập con. Với mỗi tập, so mọi cặp xem có cặp nào chồng không (O(n²)), và nhớ tập hợp lệ lớn nhất. Đáp án là n trừ cỡ tập đó. Tổng O(2ⁿ · n²), chỉ dùng được khi n rất nhỏ. Mình giữ nó làm trọng tài cho các bộ thử 1 tới 4 khoảng.

### DP: chuỗi khoảng dài nhất, như LIS

Một tập khoảng không chồng nhau, khi xếp theo đầu trái, là một chuỗi mà khoảng trước kết thúc trước (hoặc đúng lúc) khoảng sau bắt đầu. Vậy bài toán thành: tìm chuỗi dài nhất như thế. Sắp theo đầu trái, đặt `keep[i]` = độ dài chuỗi dài nhất kết thúc ở khoảng i:

`keep[i] = 1 + max(keep[j])` trên mọi `j < i` có `end[j] ≤ start[i]` (không có j nào thì `keep[i] = 1`).

Đáp án là `n − max(keep)`. Đây đúng là khung của [[problems/longest-increasing-subsequence|Longest Increasing Subsequence]], chỉ thay "nhỏ hơn" bằng "kết thúc trước khi bắt đầu". Hai vòng lặp lồng nhau cho O(n²) thời gian, O(n) bộ nhớ. Với n = 100.000 của đề, đó là khoảng 5 tỷ phép so (ước tính n²/2), quá chậm cho LeetCode.

### Tham lam: kết thúc sớm nhất trước

Sắp theo đầu phải. Đặt `lastEnd = −∞`. Đi lần lượt: khoảng nào có `start ≥ lastEnd` thì giữ và đặt `lastEnd = end`; còn lại thì bỏ. Đáp án là n − số khoảng giữ. Phép sắp tốn O(n log n), vòng quét O(n), bộ nhớ phụ O(n) cho bản sao đã sắp (hoặc O(1) nếu sắp tại chỗ).

Vì sao chọn khoảng kết thúc sớm nhất không làm mất đáp án? Đây là chứng minh đổi chỗ:

```mermaid
flowchart TB
  A["Gọi g là khoảng có<br/>đầu phải nhỏ nhất"]
  B["Lấy một đáp án tốt nhất O<br/>xếp theo đầu phải"]
  C["Khoảng đầu của O là o<br/>end(g) ≤ end(o)"]
  D["Mọi khoảng khác của O<br/>bắt đầu từ end(o) trở đi"]
  E["Nên chúng cũng bắt đầu<br/>từ end(g) trở đi"]
  F["Thay o bằng g: vẫn hợp lệ<br/>và cùng số khoảng"]
  G["Lặp lại với các khoảng<br/>bắt đầu từ end(g)"]
  A --> B --> C --> D --> E --> F --> G
```

Bước F là chỗ mấu chốt: g kết thúc không muộn hơn o, nên nó không thể chồng với khoảng nào mà o không chồng. Sau khi giữ g, phần còn lại là cùng bài toán trên các khoảng bắt đầu từ `end(g)` trở đi, đúng thứ vòng quét làm tiếp với `lastEnd = end(g)`. Quy nạp theo số khoảng giữ cho thấy tham lam giữ đúng bằng số khoảng của đáp án tốt nhất. Đây cũng là bài chọn hoạt động (activity selection) kinh điển.

### Biến thể sắp theo đầu trái

Nếu đã quen sắp theo đầu trái như Merge Intervals, vẫn giải được, miễn sửa luật lúc gặp chồng. Giữ `prevEnd` là đầu phải của khoảng đang giữ. Khoảng mới có `start < prevEnd` thì hai khoảng chồng nhau, chắc chắn phải bỏ một: bỏ khoảng có **đầu phải lớn hơn**, tức đặt `prevEnd = min(prevEnd, end)`, và đếm một lần bỏ. Không chồng thì đặt `prevEnd = end`.

Lý do vẫn là đổi chỗ: các khoảng về sau đều có đầu trái từ `start` hiện tại trở đi, nên trong hai khoảng chồng nhau, khoảng kết thúc sớm hơn luôn để lại nhiều chỗ hơn cho phần sau. Hai cách cho cùng đáp án trên mọi bộ thử (dòng thứ hai của file chạy).

### Hai luật sai và phản ví dụ

```mermaid
flowchart TB
  subgraph S1["Giữ khoảng đến trước"]
    direction LR
    A1["[1, 10]"] ~~~ A2["[2, 3]"] ~~~ A3["[4, 5]"]
  end
  subgraph S2["Giữ khoảng ngắn nhất"]
    direction LR
    B1["[1, 5]"] ~~~ B2["[4, 7]"] ~~~ B3["[6, 10]"]
  end
  S1 ~~~ S2
```

- **Sắp theo đầu trái, luôn giữ khoảng đến trước.** Với [1, 10], [2, 3], [4, 5]: nó giữ [1, 10], bỏ hai khoảng còn lại, ra 2. Tốt nhất là bỏ mỗi [1, 10], ra 1. Khoảng đến trước kéo dài nên chắn hết các khoảng sau.
- **Giữ khoảng ngắn nhất trước.** Với [1, 5], [4, 7], [6, 10]: khoảng ngắn nhất là [4, 7] (dài 3), nhưng nó chồng cả [1, 5] lẫn [6, 10], nên luật này giữ 1 khoảng và bỏ 2. Tốt nhất là bỏ mỗi [4, 7], vì [1, 5] và [6, 10] không chồng nhau. Ngắn không có nghĩa là trả sân sớm.

Kết thúc sớm nhất thì không có phản ví dụ, đúng như chứng minh trên. Ở hai ví dụ này, tham lam theo đầu phải giữ [2, 3], [4, 5] và [1, 5], [6, 10].

| Cách | Thời gian | Bộ nhớ phụ | Ghi chú |
|---|---|---|---|
| Vét cạn mọi tập con | O(2ⁿ · n²) | O(n) | Trọng tài, n ≤ 4 trong file |
| DP chuỗi dài nhất | O(n²) | O(n) | Đúng, nhưng chậm khi n = 100.000 |
| Tham lam theo đầu phải | O(n log n) | O(n) bản sao | Cách chính |
| Theo đầu trái, bỏ đầu phải lớn hơn | O(n log n) | O(n) bản sao | Tương đương cách chính |

### Đo: DP và tham lam

Mình dựng n = 10.000 khoảng theo công thức cố định: khoảng thứ i bắt đầu ở `(37·i) mod 10007` và dài `1 + (13·i) mod 50`. Hai cách cùng ra 8.604 khoảng phải bỏ. DP đếm mỗi lần so cặp (j, i): n(n − 1)/2 = 49.995.000 bước. Tham lam đếm mỗi vòng quét: 10.000 bước; phép sắp không được đếm, cỡ n·log₂n ≈ 133.000 phép so (ước tính). Thời gian dưới đây gồm cả phép sắp, mỗi ngôn ngữ đo một lần trên máy mình:

| Ngôn ngữ | DP | Tham lam |
|---|---|---|
| TypeScript (Node) | 163,3 ms | 1,23 ms |
| Python | 5.165,1 ms | 1,99 ms |
| Go | 90,7 ms | 0,77 ms |
| Java | 96,6 ms | 3,43 ms |
| JavaScript (Node) | 163,6 ms | 0,70 ms |
| PHP | 1.436,6 ms | 10,76 ms |
| Rust | 91,1 ms | 0,55 ms |

Số bước của DP tăng theo bình phương: gấp đôi n thì gấp bốn. Ở n = 100.000 của đề, DP cần khoảng 5 tỷ bước (ước tính, mình không đo).

## Ví dụ chạy được

[TypeScript](../code/neetcode-non-overlapping-intervals/erase.ts) · [Python](../code/neetcode-non-overlapping-intervals/erase.py) · [Go](../code/neetcode-non-overlapping-intervals/erase.go) · [Java](../code/neetcode-non-overlapping-intervals/erase.java) · [JavaScript](../code/neetcode-non-overlapping-intervals/erase.js) · [PHP](../code/neetcode-non-overlapping-intervals/erase.php) · [Rust](../code/neetcode-non-overlapping-intervals/erase.rs)

```ts
// Cách chính: sắp theo đầu phải, giữ khoảng nào bắt đầu không sớm hơn đầu phải của khoảng vừa giữ
function eraseOverlapIntervals(iv: Iv[], counter = { steps: 0 }): number {
    const a = [...iv].sort((x, y) => x[1] - y[1] || x[0] - y[0])
    let kept = 0
    let lastEnd = -Infinity // đầu phải của khoảng giữ gần nhất
    for (const [s, e] of a) {
        counter.steps++
        if (s >= lastEnd) {
            kept++ // kết thúc sớm nhất trong số còn chọn được: giữ
            lastEnd = e
        }
    }
    return a.length - kept
}
```

```python
# Cách chính: sắp theo đầu phải, giữ khoảng nào bắt đầu không sớm hơn đầu phải của khoảng vừa giữ
def erase_overlap_intervals(iv, counter=None):
    a = sorted(iv, key=lambda x: (x[1], x[0]))
    kept = 0
    last_end = -math.inf  # đầu phải của khoảng giữ gần nhất
    for s, e in a:
        if counter is not None:
            counter["steps"] += 1
        if s >= last_end:
            kept += 1  # kết thúc sớm nhất trong số còn chọn được: giữ
            last_end = e
    return len(a) - kept
```

```go
// Cách chính: sắp theo đầu phải, giữ khoảng nào bắt đầu không sớm hơn đầu phải của khoảng vừa giữ
func eraseOverlapIntervals(iv [][]int, steps *int64) int {
	a := slices.Clone(iv) // SortFunc sắp tại chỗ: chép trước
	slices.SortFunc(a, func(x, y []int) int {
		if x[1] != y[1] {
			return x[1] - y[1]
		}
		return x[0] - y[0]
	})
	kept := 0
	lastEnd := math.MinInt // đầu phải của khoảng giữ gần nhất
	for _, x := range a {
		*steps++
		if x[0] >= lastEnd {
			kept++ // kết thúc sớm nhất trong số còn chọn được: giữ
			lastEnd = x[1]
		}
	}
	return len(a) - kept
}
```

```java
// Cách chính: sắp theo đầu phải, giữ khoảng nào bắt đầu không sớm hơn đầu phải của khoảng vừa giữ
static int eraseOverlapIntervals(int[][] iv) {
    int[][] a = iv.clone(); // sort sắp tại chỗ: chép trước
    Arrays.sort(a, Comparator.<int[]>comparingInt(x -> x[1]).thenComparingInt(x -> x[0]));
    int kept = 0;
    int lastEnd = Integer.MIN_VALUE; // đầu phải của khoảng giữ gần nhất
    for (int[] x : a) {
        steps++;
        if (x[0] >= lastEnd) {
            kept++; // kết thúc sớm nhất trong số còn chọn được: giữ
            lastEnd = x[1];
        }
    }
    return a.length - kept;
}
```

```js
// Cách chính: sắp theo đầu phải, giữ khoảng nào bắt đầu không sớm hơn đầu phải của khoảng vừa giữ
function eraseOverlapIntervals(iv, counter = { steps: 0 }) {
    const a = [...iv].sort((x, y) => x[1] - y[1] || x[0] - y[0])
    let kept = 0
    let lastEnd = -Infinity // đầu phải của khoảng giữ gần nhất
    for (const [s, e] of a) {
        counter.steps++
        if (s >= lastEnd) {
            kept++ // kết thúc sớm nhất trong số còn chọn được: giữ
            lastEnd = e
        }
    }
    return a.length - kept
}
```

```php
// Cách chính: sắp theo đầu phải, giữ khoảng nào bắt đầu không sớm hơn đầu phải của khoảng vừa giữ
function eraseOverlapIntervals(array $a): int {
    global $steps;
    usort($a, fn($x, $y) => [$x[1], $x[0]] <=> [$y[1], $y[0]]);
    $kept = 0;
    $lastEnd = PHP_INT_MIN; // đầu phải của khoảng giữ gần nhất
    foreach ($a as [$s, $e]) {
        $steps++;
        if ($s >= $lastEnd) {
            $kept++; // kết thúc sớm nhất trong số còn chọn được: giữ
            $lastEnd = $e;
        }
    }
    return count($a) - $kept;
}
```

```rust
// Cách chính: sắp theo đầu phải, giữ khoảng nào bắt đầu không sớm hơn đầu phải của khoảng vừa giữ
fn erase_overlap_intervals(intervals: Vec<Vec<i32>>, steps: &mut u64) -> i32 {
    let mut a = intervals;
    a.sort_unstable_by_key(|x| (x[1], x[0]));
    let mut kept = 0;
    let mut last_end = i32::MIN; // đầu phải của khoảng giữ gần nhất
    for x in &a {
        *steps += 1;
        if x[0] >= last_end {
            kept += 1; // kết thúc sớm nhất trong số còn chọn được: giữ
            last_end = x[1];
        }
    }
    a.len() as i32 - kept
}
```

Các tab trích cách tham lam theo đầu phải (`Iv` trong bản TypeScript là `[number, number]`); dòng tăng `steps` chỉ để đếm cho phép đo. File tải về còn có vét cạn, DP, biến thể sắp theo đầu trái và hai luật sai. Chín ca kiểm tra tự dựng gồm một khoảng, hai khoảng chỉ chạm nhau, bốn khoảng giống hệt nhau, một khoảng dài chắn hai khoảng ngắn, khoảng ngắn nhất chắn giữa, bốn khoảng lệch nhau một đơn vị, đầu mút âm, một khoảng dài phủ ba khoảng rời nhau, và một mảng chưa sắp. Mỗi ca, vét cạn, DP, tham lam và biến thể theo đầu trái phải ra đúng đáp án mong đợi.

Dòng thứ hai đối chiếu trên mọi dãy 1 tới 4 khoảng có hai đầu mút trong 0..5 (15 khoảng khác nhau, tính cả thứ tự và lặp lại): 54.240 dãy. Một dãy tính là đúng khi DP, tham lam và biến thể theo đầu trái cùng ra đúng số của vét cạn. Hai dòng sau chạy hai luật sai trên cùng 54.240 dãy. Dòng cuối là phép đo ở trên (đây là số của TypeScript).

```text
9/9 ca đúng
54240/54240 ca đúng (đối chiếu vét cạn)
Sắp theo đầu trái, giữ khoảng đến trước: sai 6078/54240 ca
Giữ khoảng ngắn nhất trước: sai 162/54240 ca
n = 10000, bỏ 8604 khoảng (khớp): DP 49995000 bước (163.3 ms), tham lam 10000 bước (1.23 ms)
```

Cả bảy ngôn ngữ in đúng bốn dòng đầu và cùng số bước ở dòng cuối; chỉ thời gian khác nhau, như bảng ở phần Cơ chế.

## Hiểu lầm và bẫy hay gặp

- Coi chạm đầu mút là chồng: viết `start > lastEnd` thay vì `start >= lastEnd`. Với `[[1, 3], [3, 5]]` nó bỏ một khoảng thay vì 0. Một lần chạy ngoài file trên cùng 54.240 dãy: sai 22.730 dãy.
- Khởi tạo `lastEnd = 0`. Đầu mút có thể âm, nên `[[-5, -1], [-3, 2], [0, 4]]` ra 2 thay vì 1 (mình chạy thử ngoài file). Dùng −∞ hoặc giá trị nhỏ nhất của kiểu số.
- Sắp theo đầu trái rồi giữ khoảng đến trước, như lúc gộp khoảng. Dòng thứ ba ở trên: sai 6.078/54.240 dãy.
- Tưởng khoảng ngắn nhất là an toàn nhất. Dòng thứ tư: sai 162/54.240 dãy, ít hơn nhưng vẫn sai; phản ví dụ [1, 5], [4, 7], [6, 10].
- Trả về số khoảng giữ thay vì số khoảng bỏ. Đề hỏi số bỏ: n − kept.
- TypeScript, JavaScript: `sort()` không truyền hàm so sánh sẽ đổi phần tử thành chuỗi rồi so chữ. `[[10, 20], [9, 12]].sort()` giữ nguyên thứ tự, vì chuỗi `"10,20"` đứng trước `"9,12"`. Luôn truyền `(x, y) => x[1] - y[1]`.
- Python: `list.sort()` sắp tại chỗ và trả `None`. Viết `a = iv.sort(key=...)` rồi `for s, e in a` ném `TypeError: 'NoneType' object is not iterable`. Dùng `sorted(iv, key=...)` khi cần danh sách mới.
- Go: `a := iv` chỉ chép phần đầu slice, cùng mảng bên dưới, nên `slices.SortFunc(a, ...)` sắp luôn mảng của người gọi (mình chạy thử: `iv` từ `[[3 4] [1 2]]` cũng thành `[[1 2] [3 4]]`). File dùng `slices.Clone` trước khi sắp.
- Java: hàm so sánh `(p, q) -> p[1] - q[1]` tràn số khi hai giá trị cách nhau quá `Integer.MAX_VALUE`. Mình chạy thử với đầu phải 1 và `Integer.MIN_VALUE`: phép trừ tràn thành số dương và thứ tự bị đảo. Trong giới hạn ±50.000 của đề thì không tràn, nhưng `Comparator.comparingInt` hoặc `Integer.compare` không có rủi ro đó.
- PHP: `usort` sắp tại chỗ và trả `bool`. Viết `$a = usort($a, ...)` làm `$a` thành `true` (mình chạy thử: `bool(true)`). Mảng PHP truyền vào hàm theo giá trị, nên sắp trong hàm không đụng mảng của người gọi.
- Rust: `for x in a` lấy quyền sở hữu `a`, nên `a.len()` sau vòng lặp báo lỗi biên dịch `error[E0382]: borrow of moved value` (mình chạy thử). Lặp qua `&a`. LeetCode cho Rust ở bài này, chữ ký nhận `Vec<Vec<i32>>` và trả `i32`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao bỏ ít khoảng nhất lại cùng một bài với giữ nhiều khoảng nhất?
> Mỗi khoảng hoặc giữ hoặc bỏ, nên số bỏ = n − số giữ. Số giữ lớn nhất thì số bỏ nhỏ nhất.

> [!question]- Trong chứng minh đổi chỗ, vì sao thay khoảng đầu o bằng g không tạo ra chồng mới?
> g có đầu phải không lớn hơn o, và mọi khoảng khác trong đáp án bắt đầu từ `end(o)` trở đi, tức cũng từ `end(g)` trở đi. Nên chúng không chồng với g.

> [!question]- Với `[[1, 4], [2, 3], [3, 6], [5, 7]]`, tham lam theo đầu phải trả gì?
> Sắp theo đầu phải: [2, 3], [1, 4], [3, 6], [5, 7]. Giữ [2, 3] (lastEnd 3), bỏ [1, 4] (1 < 3), giữ [3, 6] (3 ≥ 3, chạm không tính là chồng), bỏ [5, 7] (5 < 6). Giữ 2, đáp án 2.

> [!question]- Ở biến thể sắp theo đầu trái, gặp hai khoảng chồng nhau thì bỏ khoảng nào, và vì sao?
> Bỏ khoảng có đầu phải lớn hơn (`prevEnd = min(prevEnd, end)`). Các khoảng sau đều bắt đầu từ đầu trái hiện tại trở đi, nên khoảng kết thúc sớm hơn luôn chừa nhiều chỗ hơn.

> [!question]- DP ở đây giống LIS ở điểm nào?
> Cả hai tìm chuỗi dài nhất trong một thứ tự cố định: `keep[i] = 1 + max(keep[j])` trên các j đứng trước và "khớp" với i. Ở LIS khớp là `nums[j] < nums[i]`, ở đây là `end[j] ≤ start[i]`.

## Tham khảo

- [LeetCode 435: Non-overlapping Intervals](https://leetcode.com/problems/non-overlapping-intervals/)
