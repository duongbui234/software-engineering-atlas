---
title: "Insert Interval"
description: "Chèn một khoảng mới vào danh sách khoảng đã sắp và rời nhau, gộp mọi khoảng nó chạm, bằng một lượt ba pha O(n): chép phần đứng trước, nuốt phần chồng bằng min/max, chép phần đứng sau."
date: 2026-11-28
tags: [algorithms, neetcode, intervals]
level: intermediate
draft: false
type: problem
lc: 57
sources:
  - https://leetcode.com/problems/insert-interval/
  - https://docs.python.org/3/howto/sorting.html
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html
  - https://v8.dev/blog/array-sort
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  - https://pkg.go.dev/builtin#append
  - https://doc.rust-lang.org/std/primitive.slice.html#method.sort_by
  - https://www.php.net/manual/en/function.usort.php
---

> [!tldr] Đọc nhanh
> - Danh sách đã sắp theo đầu trái và các khoảng không chồng nhau, nên đầu phải cũng tăng dần. Nhờ vậy khoảng mới chia danh sách thành đúng ba đoạn liền nhau: **trước**, **chồng**, **sau**.
> - Pha 1 chép mọi khoảng có `end < start mới`. Pha 2 nuốt mọi khoảng có `start ≤ end mới` bằng `min` đầu trái và `max` đầu phải. Pha 3 chép phần còn lại. Một lượt, O(n).
> - Khoảng ở bài này là **khoảng đóng**: chạm nhau ở một điểm (`[1, 3]` và `[3, 6]`) là chồng, phải gộp. Bản so sánh chặt (`<` thay cho `≤`) sai 4.216/20.000 bộ thử ngẫu nhiên.
> - Thêm vào cuối rồi sắp lại và gộp cũng đúng, O(n log n) trong trường hợp xấu. Tìm nhị phân hai mép cửa sổ chồng chỉ cần 34 lần dò khi n = 200.000, nhưng vẫn O(n) vì phải chép kết quả ra mảng mới.

> [!info] Bối cảnh
> Đây là bài LeetCode 57 tại [[posts/2026-11-28-neetcode-intervals|ga MISC-05: Khoảng]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình hình dung những mẩu băng keo đã dán trên một cây thước, và một mẩu mới cần dán thêm. Bạn chỉ cần biết mảng, vòng lặp và so sánh số; đọc [[problems/merge-intervals|Merge Intervals]] trước sẽ thấy ngay bước gộp quen thuộc.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Khoảng (interval) `[start, end]`: mọi số từ start tới end, gồm cả hai đầu. Ở bài này là khoảng đóng, khác với [[concepts/half-open-interval|khoảng nửa mở]] `[lo, hi)` của nhiều thư viện.
> - [[concepts/interval-overlap|Hai khoảng chồng nhau]] khi có chung ít nhất một điểm: `[a, b]` và `[s, e]` chồng khi `a ≤ e` và `s ≤ b`.
> - [[concepts/interval-merging|Gộp khoảng]]: thay một nhóm khoảng chồng nhau bằng một khoảng duy nhất, đầu trái là đầu trái nhỏ nhất, đầu phải là đầu phải lớn nhất.
> - Rời nhau (non-overlapping): không có hai khoảng nào trong danh sách chồng nhau.
> - [[concepts/binary-search|Tìm nhị phân]]: trên dãy đã sắp, mỗi lần dò bỏ đi một nửa, nên tìm một mốc chỉ tốn khoảng log₂ n lần so sánh.
> - Sắp xếp thích nghi (adaptive sort): thuật toán sắp tận dụng thứ tự có sẵn trong dữ liệu, dãy gần như đã sắp thì tốn ít phép so sánh hơn n log n.

## Hình dung trước: dán thêm một mẩu băng keo lên thước

Trên một cây thước có vạch số nguyên, đã có vài mẩu băng keo dán từ trái sang phải, không mẩu nào đè lên mẩu nào. Giờ phải dán thêm một mẩu mới. Băng keo dính vào nhau: mẩu mới chạm hoặc đè lên mẩu cũ nào, dù chỉ chung một vạch, thì hai mẩu thành một mẩu lớn. Cuối cùng trên thước vẫn phải là các mẩu rời nhau, xếp từ trái sang phải.

Mình lướt tay từ đầu thước. Các mẩu nằm hẳn bên trái chỗ mẩu mới bắt đầu thì để yên. Tới mẩu đầu tiên chạm mẩu mới, mình bắt đầu vo chúng lại: mẩu lớn kéo từ đầu trái xa nhất tới đầu phải xa nhất trong nhóm. Gặp một mẩu bắt đầu sau đầu phải của mẩu lớn thì dừng vo, và từ đó về sau mọi mẩu đều để yên.

| Đời thường | Khái niệm |
|---|---|
| Cây thước có vạch số nguyên | trục số, giá trị từ 0 tới 10⁵ |
| Các mẩu băng keo đã dán, rời nhau, từ trái sang phải | `intervals` đã sắp theo start, không chồng nhau |
| Mẩu mới cần dán | `newInterval = [s, e]` |
| Mẩu nằm hẳn bên trái chỗ mẩu mới bắt đầu | pha 1: `end < s`, chép nguyên |
| Mẩu chạm hoặc đè lên mẩu mới, dù chỉ một vạch | chồng nhau: `start ≤ e` và `end ≥ s` |
| Vo thành một mẩu lớn | `s = min(s, start)`, `e = max(e, end)` |
| Mẩu bắt đầu sau đầu phải của mẩu lớn | pha 3: `start > e`, chép nguyên |
| Gỡ hết ra, xếp lại rồi dán lại từ đầu | thêm vào cuối, sắp lại, gộp: O(n log n) |

Với các mẩu `[1, 2]`, `[4, 6]`, `[8, 10]`, `[13, 14]` và mẩu mới `[5, 9]`:

```mermaid
flowchart TB
  A["[1, 2]: đầu phải 2 < 5<br/>pha 1: để yên"]
  B["[4, 6]: 6 ≥ 5 và 4 ≤ 9<br/>pha 2: vo thành [4, 9]"]
  C["[8, 10]: 8 ≤ 9<br/>pha 2: vo thành [4, 10]"]
  D["[13, 14]: 13 > 10<br/>dán [4, 10], sang pha 3"]
  E["pha 3: để yên [13, 14]"]
  F["Kết quả:<br/>[1, 2], [4, 10], [13, 14]"]
  A --> B --> C --> D --> E --> F
```

## Vấn đề: chèn một khoảng và giữ danh sách rời nhau

Cho một danh sách `intervals` gồm 0 tới 10⁴ khoảng đóng `[start, end]` với 0 ≤ start ≤ end ≤ 10⁵, đã sắp tăng dần theo start và không có hai khoảng nào chồng nhau. Cho thêm một khoảng `newInterval` cũng trong giới hạn đó. Hãy trả về danh sách sau khi đưa khoảng mới vào, vẫn sắp theo start và vẫn rời nhau: khoảng nào chồng với khoảng mới thì gộp lại. Hai khoảng tính là chồng khi có chung ít nhất một điểm. Được phép trả về mảng mới thay vì sửa tại chỗ. Ví dụ của mình: `[[1, 3], [6, 8]]` chèn `[3, 6]` cho `[[1, 8]]`, vì khoảng mới chạm cả hai khoảng ở đúng đầu mút. [Đề gốc LeetCode 57](https://leetcode.com/problems/insert-interval/)

Lần đầu mình viết điều kiện pha 1 là `end <= s`, kiểu khoảng nửa mở quen tay. Với ví dụ trên, `[1, 3]` có `3 <= 3` nên bị chép nguyên, và kết quả ra `[[1, 3], [3, 6], [6, 8]]`: ba khoảng chung đầu mút từng đôi một, sai đề. Chỗ dấu bằng là toàn bộ bài này.

## Cơ chế

### Vì sao đầu phải cũng tăng dần

Hai khoảng liền nhau trong danh sách rời nhau, nên khoảng sau bắt đầu sau khi khoảng trước kết thúc: `end[i] < start[i+1] ≤ end[i+1]`. Vậy cả dãy start lẫn dãy end đều tăng. Đây là điều làm ba pha hoạt động: điều kiện `end < s` đúng ở một đoạn đầu rồi sai mãi về sau, và điều kiện `start ≤ e` cũng đúng ở một đoạn đầu rồi sai mãi.

### Phép thử chồng nhau với khoảng mới

Khoảng `[a, b]` và khoảng mới `[s, e]` có chung điểm khi và chỉ khi `a ≤ e` và `s ≤ b`. Phủ định của nó là `b < s` (nằm hẳn bên trái) hoặc `a > e` (nằm hẳn bên phải). Ba pha chính là ba vùng của phép thử này:

```mermaid
flowchart TB
  A["Xét khoảng [a, b] tiếp theo"]
  B["b < s ?"]
  C["có: hẳn bên trái<br/>pha 1: chép"]
  D["a ≤ e ?"]
  E["có: chung điểm<br/>pha 2: min, max"]
  F["không: hẳn bên phải<br/>đẩy [s, e]<br/>pha 3: chép phần còn lại"]
  A --> B
  B -- "có" --> C
  B -- "không" --> D
  D -- "có" --> E
  D -- "không" --> F
```

Ở pha 2 chỉ cần thử `a ≤ e`: pha 1 vừa dừng nghĩa là `b ≥ s`, và vì đầu phải tăng dần nên mọi khoảng sau cũng có `b ≥ s`. Còn `e` thì có thể lớn lên trong pha 2 (khoảng bị nuốt thò ra bên phải), nên phải so với `e` mới nhất chứ không phải `e` ban đầu.

### Cách 1: thêm vào cuối, sắp lại, gộp

Cách lười nhất: thêm khoảng mới vào cuối danh sách, sắp lại theo start, rồi chạy đúng thuật toán [[problems/merge-intervals|Merge Intervals]] (giữ một khoảng đang gộp, khoảng sau có `start ≤ end hiện tại` thì nới end, không thì chốt). Cách này đúng và tái dùng được code bài 56, nhưng tốn O(n log n) thời gian trong trường hợp xấu và O(n) bộ nhớ. Nó bỏ phí đúng thông tin đề cho sẵn: danh sách đã sắp và đã rời nhau. Đây là khuôn [[concepts/sort-then-scan|sắp rồi quét]] áp vào chỗ không cần sắp.

### Cách 2: một lượt ba pha

Đi một lượt với chỉ số `i`:

| Pha | Điều kiện lặp | Làm gì |
|---|---|---|
| 1 | `intervals[i].end < s` | chép `intervals[i]` vào kết quả |
| 2 | `intervals[i].start ≤ e` | `s = min(s, start)`, `e = max(e, end)` |
| giữa | (pha 2 vừa dừng) | đẩy `[s, e]` vào kết quả |
| 3 | còn phần tử | chép `intervals[i]` vào kết quả |

Mỗi khoảng được xét đúng một lần, nên thời gian O(n) và bộ nhớ O(n) cho mảng kết quả (O(1) ngoài nó). Truy vết với `[[1, 2], [4, 6], [8, 10], [13, 14]]` và `[5, 9]`:

| i | khoảng | thử | pha | s, e sau bước |
|---|---|---|---|---|
| 0 | [1, 2] | 2 < 5 | 1, chép | 5, 9 |
| 1 | [4, 6] | 6 < 5 sai; 4 ≤ 9 | 2, nuốt | 4, 9 |
| 2 | [8, 10] | 8 ≤ 9 | 2, nuốt | 4, 10 |
| 3 | [13, 14] | 13 ≤ 10 sai | đẩy [4, 10]; 3, chép | 4, 10 |

Các ca biên đều tự rơi vào ba pha, không cần nhánh riêng:

| Ca | Điều xảy ra | Ví dụ |
|---|---|---|
| Danh sách rỗng | ba vòng lặp không chạy, chỉ đẩy khoảng mới | `[]` + `[4, 7]` → `[[4, 7]]` |
| Khoảng mới đứng trước tất cả | pha 1, pha 2 không chạy; pha 3 chép hết | `[[5, 6]]` + `[1, 2]` → `[[1, 2], [5, 6]]` |
| Khoảng mới đứng sau tất cả | pha 1 chép hết | `[[1, 2]]` + `[5, 6]` → `[[1, 2], [5, 6]]` |
| Khoảng mới phủ tất cả | pha 2 nuốt hết | `[[2, 3], [5, 6], [8, 9]]` + `[1, 10]` → `[[1, 10]]` |
| Chạm đầu mút | `3 < 3` sai nên vào pha 2; `6 ≤ 6` đúng nên nuốt | `[[1, 3], [6, 8]]` + `[3, 6]` → `[[1, 8]]` |
| Số nguyên kề nhau | `[1, 1]` và `[2, 2]` không có điểm chung nên không gộp | `[[1, 1], [3, 3]]` + `[2, 2]` → giữ ba khoảng |

### Cách 3: tìm nhị phân hai mép cửa sổ chồng

Vì start và end đều tăng, hai mép của đoạn "chồng" tìm được bằng [[concepts/binary-search|tìm nhị phân]]: `left` là chỉ số đầu tiên có `end ≥ s`, `right` là chỉ số đầu tiên có `start > e`. Các khoảng từ `left` tới `right − 1` chồng với khoảng mới. Khoảng gộp có đầu trái `min(s, intervals[left].start)` và đầu phải `max(e, intervals[right − 1].end)`, vì trong đoạn đó khoảng đầu có start nhỏ nhất và khoảng cuối có end lớn nhất.

Hai lần tìm tốn O(log n). Nhưng kết quả là một mảng mới gồm `left` khoảng đầu, một khoảng gộp và `n − right` khoảng cuối, nên vẫn phải chép O(n) phần tử. Tổng thời gian vẫn là O(n), bằng cách 2. Kể cả khi được sửa tại chỗ trên mảng, xóa một đoạn giữa mảng cũng phải dời phần đuôi, vẫn O(n). Tìm nhị phân chỉ đáng khi danh sách nằm trong cấu trúc cho phép chèn và xóa mà không dời cả mảng.

| Cách | Thời gian | Bộ nhớ phụ | Ghi chú |
|---|---|---|---|
| Thêm vào cuối, sắp lại, gộp | O(n log n) trường hợp xấu | O(n) | Tái dùng Merge Intervals; bỏ phí việc đã sắp |
| Một lượt ba pha | O(n) | O(1) ngoài kết quả | Cách chính |
| Tìm nhị phân hai mép | O(log n) dò + O(n) chép | O(1) ngoài kết quả | Bớt phép so sánh, không bớt phép chép |
| Trọng tài: tô điểm trên trục số | O(n + giá trị lớn nhất) | O(giá trị lớn nhất) | Chỉ dùng để đối chiếu |

### Đo: sắp lại, một lượt, tìm nhị phân

Giới hạn của đề là n ≤ 10⁴. Để thấy khác biệt, mình dựng n = 200.000 khoảng `[3i, 3i + 1]` (gấp 20 lần giới hạn) và khoảng mới `[240002, 360000]` phủ 40.000 khoảng ở giữa; kết quả có 160.001 khoảng. File đếm số lần so sánh trong hàm so sánh của phép sắp, số khoảng mà cách một lượt đi qua, và số lần dò cùng số khoảng phải chép của cách tìm nhị phân. Mỗi ngôn ngữ đo một lần trên máy mình:

| Ngôn ngữ | Sắp lại: số lần so sánh | Sắp lại | Một lượt (200.000 bước) | Nhị phân (34 lần dò + 160.000 lần chép) |
|---|---|---|---|---|
| TypeScript (Node) | 200.035 | 33,9 ms | 4,3 ms | 1,0 ms |
| Python | 200.035 | 59,0 ms | 16,1 ms | 2,5 ms |
| Go | 320.012 | 20,8 ms | 6,8 ms | 0,4 ms |
| Java | 200.035 | 4,7 ms | 1,4 ms | 0,2 ms |
| JavaScript (Node) | 200.035 | 33,5 ms | 3,9 ms | 1,2 ms |
| PHP | 3.552.567 | 197,5 ms | 5,9 ms | 9,2 ms |
| Rust | 320.000 | 8,4 ms | 2,8 ms | 4,0 ms |

Số lần so sánh kể một chuyện mình không ngờ. Python, Java và V8 dùng Timsort, một kiểu sắp thích nghi: tài liệu Python nói nó "tận dụng mọi thứ tự có sẵn trong dữ liệu", và tài liệu Java nói nó cần "ít hơn nhiều so với n lg(n) phép so sánh khi mảng đã sắp một phần". Danh sách chỉ lệch đúng một phần tử ở cuối, nên Timsort chỉ tốn khoảng n + 35 lần so sánh. Go và Rust tốn khoảng 1,6n. PHP thì tốn 3.552.567 lần, xấp xỉ n log₂ n = 3,52 triệu: trên lần chạy này `usort` không tận dụng thứ tự có sẵn. Dù số so sánh gần bằng n, cách sắp lại vẫn chậm hơn cách một lượt ở cả bảy ngôn ngữ, vì nó chép toàn bộ danh sách, gọi hàm so sánh qua callback và chạy thêm một lượt gộp. Cách tìm nhị phân nhanh nhất ở năm ngôn ngữ (một phần nhờ chép theo khối bằng `slice`, `arraycopy`, `append`), nhưng chậm hơn cách một lượt ở PHP và Rust trên lần chạy này; dù sao nó vẫn phải chép 160.000 khoảng, nên không thể dưới O(n).

## Ví dụ chạy được

[TypeScript](../code/neetcode-insert-interval/insert.ts) · [Python](../code/neetcode-insert-interval/insert.py) · [Go](../code/neetcode-insert-interval/insert.go) · [Java](../code/neetcode-insert-interval/insert.java) · [JavaScript](../code/neetcode-insert-interval/insert.js) · [PHP](../code/neetcode-insert-interval/insert.php) · [Rust](../code/neetcode-insert-interval/insert.rs)

```ts
// Cách chính: một lượt, ba pha (trước, chồng, sau)
function insert(intervals: Iv[], nw: Iv, c: Counter = { cmp: 0, copy: 0 }): Iv[] {
    const out: Iv[] = []
    const n = intervals.length
    let i = 0
    let [s, e] = nw
    // Pha 1: kết thúc trước khi khoảng mới bắt đầu, không chạm: chép nguyên
    while (i < n && intervals[i][1] < s) {
        out.push(intervals[i])
        i++
        c.cmp++
    }
    // Pha 2: bắt đầu không muộn hơn e, tức có chung điểm: nuốt vào bằng min/max
    while (i < n && intervals[i][0] <= e) {
        s = Math.min(s, intervals[i][0])
        e = Math.max(e, intervals[i][1])
        i++
        c.cmp++
    }
    out.push([s, e])
    // Pha 3: bắt đầu sau e, nằm hẳn bên phải: chép nguyên
    while (i < n) {
        out.push(intervals[i])
        i++
        c.cmp++
    }
    return out
}
```

```python
# Cách chính: một lượt, ba pha (trước, chồng, sau)
def insert(intervals, nw, c=None):
    c = c if c is not None else {"cmp": 0, "copy": 0}
    out = []
    n = len(intervals)
    i = 0
    s, e = nw
    # Pha 1: kết thúc trước khi khoảng mới bắt đầu, không chạm: chép nguyên
    while i < n and intervals[i][1] < s:
        out.append(intervals[i])
        i += 1
        c["cmp"] += 1
    # Pha 2: bắt đầu không muộn hơn e, tức có chung điểm: nuốt vào bằng min/max
    while i < n and intervals[i][0] <= e:
        s = min(s, intervals[i][0])
        e = max(e, intervals[i][1])
        i += 1
        c["cmp"] += 1
    out.append([s, e])
    # Pha 3: bắt đầu sau e, nằm hẳn bên phải: chép nguyên
    while i < n:
        out.append(intervals[i])
        i += 1
        c["cmp"] += 1
    return out
```

```go
// Cách chính: một lượt, ba pha (trước, chồng, sau)
func insert(intervals [][]int, nw []int, c *counter) [][]int {
	out := [][]int{}
	n := len(intervals)
	i := 0
	s, e := nw[0], nw[1]
	// Pha 1: kết thúc trước khi khoảng mới bắt đầu, không chạm: chép nguyên
	for i < n && intervals[i][1] < s {
		out = append(out, intervals[i])
		i++
		c.cmp++
	}
	// Pha 2: bắt đầu không muộn hơn e, tức có chung điểm: nuốt vào bằng min/max
	for i < n && intervals[i][0] <= e {
		s = min(s, intervals[i][0])
		e = max(e, intervals[i][1])
		i++
		c.cmp++
	}
	out = append(out, []int{s, e})
	// Pha 3: bắt đầu sau e, nằm hẳn bên phải: chép nguyên
	for i < n {
		out = append(out, intervals[i])
		i++
		c.cmp++
	}
	return out
}
```

```java
// Cách chính: một lượt, ba pha (trước, chồng, sau)
static int[][] insertScan(int[][] intervals, int[] nw) {
    List<int[]> out = new ArrayList<>();
    int n = intervals.length;
    int i = 0;
    int s = nw[0], e = nw[1];
    // Pha 1: kết thúc trước khi khoảng mới bắt đầu, không chạm: chép nguyên
    while (i < n && intervals[i][1] < s) {
        out.add(intervals[i]);
        i++;
        cmp++;
    }
    // Pha 2: bắt đầu không muộn hơn e, tức có chung điểm: nuốt vào bằng min/max
    while (i < n && intervals[i][0] <= e) {
        s = Math.min(s, intervals[i][0]);
        e = Math.max(e, intervals[i][1]);
        i++;
        cmp++;
    }
    out.add(new int[] {s, e});
    // Pha 3: bắt đầu sau e, nằm hẳn bên phải: chép nguyên
    while (i < n) {
        out.add(intervals[i]);
        i++;
        cmp++;
    }
    return out.toArray(new int[0][]);
}
```

```js
// Cách chính: một lượt, ba pha (trước, chồng, sau)
function insert(intervals, nw, c = { cmp: 0, copy: 0 }) {
    const out = []
    const n = intervals.length
    let i = 0
    let [s, e] = nw
    // Pha 1: kết thúc trước khi khoảng mới bắt đầu, không chạm: chép nguyên
    while (i < n && intervals[i][1] < s) {
        out.push(intervals[i])
        i++
        c.cmp++
    }
    // Pha 2: bắt đầu không muộn hơn e, tức có chung điểm: nuốt vào bằng min/max
    while (i < n && intervals[i][0] <= e) {
        s = Math.min(s, intervals[i][0])
        e = Math.max(e, intervals[i][1])
        i++
        c.cmp++
    }
    out.push([s, e])
    // Pha 3: bắt đầu sau e, nằm hẳn bên phải: chép nguyên
    while (i < n) {
        out.push(intervals[i])
        i++
        c.cmp++
    }
    return out
}
```

```php
// Cách chính: một lượt, ba pha (trước, chồng, sau)
function insertScan(array $intervals, array $nw): array {
    global $cmp;
    $out = [];
    $n = count($intervals);
    $i = 0;
    [$s, $e] = $nw;
    // Pha 1: kết thúc trước khi khoảng mới bắt đầu, không chạm: chép nguyên
    while ($i < $n && $intervals[$i][1] < $s) {
        $out[] = $intervals[$i];
        $i++;
        $cmp++;
    }
    // Pha 2: bắt đầu không muộn hơn e, tức có chung điểm: nuốt vào bằng min/max
    while ($i < $n && $intervals[$i][0] <= $e) {
        $s = min($s, $intervals[$i][0]);
        $e = max($e, $intervals[$i][1]);
        $i++;
        $cmp++;
    }
    $out[] = [$s, $e];
    // Pha 3: bắt đầu sau e, nằm hẳn bên phải: chép nguyên
    while ($i < $n) {
        $out[] = $intervals[$i];
        $i++;
        $cmp++;
    }
    return $out;
}
```

```rust
// Cách chính: một lượt, ba pha (trước, chồng, sau)
fn insert(intervals: &[Vec<i32>], nw: &[i32], c: &mut Counter) -> Vec<Vec<i32>> {
    let mut out = Vec::with_capacity(intervals.len() + 1);
    let n = intervals.len();
    let mut i = 0;
    let (mut s, mut e) = (nw[0], nw[1]);
    // Pha 1: kết thúc trước khi khoảng mới bắt đầu, không chạm: chép nguyên
    while i < n && intervals[i][1] < s {
        out.push(intervals[i].clone());
        i += 1;
        c.cmp += 1;
    }
    // Pha 2: bắt đầu không muộn hơn e, tức có chung điểm: nuốt vào bằng min/max
    while i < n && intervals[i][0] <= e {
        s = s.min(intervals[i][0]);
        e = e.max(intervals[i][1]);
        i += 1;
        c.cmp += 1;
    }
    out.push(vec![s, e]);
    // Pha 3: bắt đầu sau e, nằm hẳn bên phải: chép nguyên
    while i < n {
        out.push(intervals[i].clone());
        i += 1;
        c.cmp += 1;
    }
    out
}
```

Các tab trích cách một lượt ba pha; dòng tăng `cmp` chỉ để đếm bước cho phép đo. File tải về còn có cách sắp lại, cách tìm nhị phân, bản sai so sánh chặt và trọng tài. Chín ca kiểm tra tự dựng gồm danh sách rỗng, khoảng mới đứng trước tất cả, đứng sau tất cả, phủ tất cả, chạm đầu mút ở cả hai bên, lọt vào khe, nuốt hai khoảng, nằm gọn bên trong một khoảng, và ba điểm nguyên kề nhau không chồng. Mỗi ca, cả ba cách và trọng tài phải ra đúng danh sách mong đợi.

Trọng tài không dùng phép thử chồng nhau nào: nó tô từng điểm của mọi khoảng lên một trục số nhân đôi (ô 2x là điểm x, ô 2x + 1 là đoạn giữa x và x + 1, chỉ được tô khi cả x lẫn x + 1 thuộc cùng một khoảng), rồi đọc ra các dải ô liền nhau. Nhờ ô lẻ ở giữa, `[1, 1]` và `[2, 2]` vẫn là hai dải riêng. Dòng thứ hai đối chiếu 20.000 bộ ngẫu nhiên (0 tới 5 khoảng, giá trị tới khoảng 30, cùng bộ sinh số MINSTD hạt giống 1 ở cả bảy ngôn ngữ): một bộ tính là đúng khi cả ba cách ra đúng danh sách của trọng tài. Dòng thứ ba chạy bản sai so sánh chặt trên cùng 20.000 bộ. Dòng cuối là phép đo ở trên (đây là số của TypeScript).

```text
9/9 ca đúng
20000/20000 ca đúng (đối chiếu trọng tài)
So sánh chặt (chạm một điểm không gộp): sai 4216/20000 ca
n = 200000, 160001 khoảng (khớp): sắp lại 200035 lần so sánh (33.9 ms), một lượt 200000 bước (4.3 ms), nhị phân 34 lần dò + 160000 lần chép (1.0 ms)
```

Cả bảy ngôn ngữ in đúng ba dòng đầu. Ở dòng cuối, số bước của cách một lượt và cách tìm nhị phân giống nhau ở mọi ngôn ngữ; số lần so sánh khi sắp lại và thời gian khác nhau, như bảng ở phần Cơ chế.

## Hiểu lầm và bẫy hay gặp

- Dùng so sánh chặt (`end <= s` ở pha 1, `start < e` ở pha 2), tức xử lý khoảng đóng như khoảng nửa mở. Hai khoảng chạm nhau ở một điểm sẽ không được gộp. Dòng thứ ba ở trên: sai 4.216/20.000 bộ. Bài [[problems/meeting-rooms-ii|Meeting Rooms II]] thì ngược lại, cuộc họp là nửa mở; mỗi bài phải đọc lại quy ước.
- Tưởng `[1, 2]` và `[3, 4]` "liền nhau" nên phải gộp. Với khoảng đóng trên số nguyên chúng không có điểm chung, đề yêu cầu giữ riêng.
- Ở pha 2 so với `e` ban đầu thay vì `e` mới nhất. Khoảng bị nuốt có thể thò ra bên phải và kéo theo khoảng kế tiếp.
- Quên đẩy khoảng gộp `[s, e]` vào kết quả khi pha 2 không nuốt gì (khoảng mới lọt vào khe), hoặc đẩy nó trong vòng lặp nên bị lặp lại.
- Nghĩ tìm nhị phân làm cả bài thành O(log n). Chỉ phần tìm là O(log n); kết quả là mảng mới nên vẫn chép O(n).
- TypeScript, JavaScript: `sort()` không truyền hàm so sánh sẽ đổi phần tử thành chuỗi rồi so (MDN). Mình chạy `[[10, 11], [9, 9], [2, 3]].sort()` và nhận `[[10,11],[2,3],[9,9]]`, vì chuỗi `"10,11"` đứng trước `"2,3"`. Cách 1 phải viết `sort((a, b) => a[0] - b[0])`.
- Python: kết quả của cách một lượt giữ chính các list con của đầu vào. Nếu cách sắp lại viết `out.append(iv)` rồi sửa `out[-1][1]`, nó sửa luôn đầu vào: mình chạy với `[[1, 3], [6, 8]]` chèn `[2, 5]` và sau lời gọi, biến đầu vào đã thành `[[1, 5], [6, 8]]`. File chép `[s, e]` mới trước khi nới.
- Go: `append(intervals, nw)` ghi thẳng vào mảng nền của người gọi nếu slice còn sức chứa (tài liệu `append`). Mình tạo slice dài 2, sức chứa 3, rồi gọi `append` hai lần với hai khoảng khác nhau: cả hai kết quả đều kết thúc bằng `[9 9]`, vì lần sau ghi đè ô của lần trước. File dựng slice mới bằng `make` rồi mới `append`.
- Java: `Arrays.equals` trên `int[][]` so các mảng con bằng `equals` của đối tượng, tức so tham chiếu; mình chạy `Arrays.equals(x, y)` với hai mảng `{{1, 2}}` và nhận `false`, còn `Arrays.deepEquals` cho `true`. File dùng `deepEquals`.
- PHP: `usort` sắp tại chỗ và luôn trả `true` (tài liệu PHP). Viết `$sorted = usort($all, ...)` sẽ nhận `bool(true)`, không phải mảng đã sắp.
- Rust: chỉ số là `usize`, nên `intervals[right - 1]` khi `right == 0` không ra −1 mà báo lỗi: bản build debug mình chạy dừng với `attempt to subtract with overflow`. File chỉ đọc `right - 1` bên trong `if left < right`. Thư viện chuẩn có sẵn `partition_point` cho hai lần tìm nhị phân: mình chạy `v.partition_point(|iv| iv[1] < 5)` trên `[[1, 3], [6, 8], [9, 12]]` và nhận 1. LeetCode cho Rust ở bài này, chữ ký nhận và trả `Vec<Vec<i32>>`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao trong danh sách đã sắp theo start và rời nhau, dãy end cũng tăng dần?
> Hai khoảng liền nhau không chồng, nên khoảng sau bắt đầu sau khi khoảng trước kết thúc: `end[i] < start[i+1]`, mà `start[i+1] ≤ end[i+1]`. Vậy `end[i] < end[i+1]`.

> [!question]- Ở pha 2 vì sao chỉ cần thử `start ≤ e` mà không thử `end ≥ s`?
> Pha 1 dừng ở khoảng đầu tiên có `end ≥ s`, và end tăng dần nên mọi khoảng sau cũng có `end ≥ s`. Vế còn lại của phép thử chồng nhau là `start ≤ e`.

> [!question]- Chèn `[4, 4]` vào `[[1, 3], [5, 7]]` thì ra gì? Còn chèn `[3, 5]`?
> `[4, 4]` không chung điểm với khoảng nào (3 < 4 và 5 > 4), nên kết quả là `[[1, 3], [4, 4], [5, 7]]`. `[3, 5]` chạm `[1, 3]` ở 3 và `[5, 7]` ở 5, nên nuốt cả hai: `[[1, 7]]`.

> [!question]- Tìm nhị phân hai mép cửa sổ chồng có làm bài nhanh hơn O(n) không?
> Không. Phần tìm chỉ O(log n), nhưng kết quả là một mảng mới nên phải chép mọi khoảng không bị nuốt, tức O(n). Sửa tại chỗ trên mảng cũng phải dời phần đuôi.

> [!question]- Vì sao trên phép đo, Timsort chỉ tốn khoảng n lần so sánh mà cách sắp lại vẫn chậm hơn cách một lượt?
> Danh sách chỉ lệch một phần tử ở cuối, nên Timsort nhận ra gần như cả mảng là một dãy đã sắp. Nhưng cách sắp lại còn chép cả danh sách, gọi hàm so sánh qua callback ở mỗi bước và chạy thêm một lượt gộp, trong khi cách một lượt chỉ đi qua danh sách đúng một lần.

## Tham khảo

- [LeetCode 57: Insert Interval](https://leetcode.com/problems/insert-interval/)
- [Python: Sorting Techniques](https://docs.python.org/3/howto/sorting.html) (Timsort tận dụng thứ tự có sẵn)
- [Java SE 21: `java.util.Arrays`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html) (`sort` với `Comparator`, `equals` và `deepEquals`)
- [V8: Getting things sorted in V8](https://v8.dev/blog/array-sort) (Timsort từ V8 v7.0)
- [MDN: `Array.prototype.sort()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort) (thứ tự mặc định theo chuỗi)
- [Go: `append`](https://pkg.go.dev/builtin#append) (dùng lại mảng nền khi còn sức chứa)
- [Rust: `slice::sort_by`](https://doc.rust-lang.org/std/primitive.slice.html#method.sort_by)
- [PHP: `usort`](https://www.php.net/manual/en/function.usort.php) (luôn trả `true`)
