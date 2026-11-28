---
title: "Minimum Interval to Include Each Query"
description: "Trả lời ngoại tuyến từng truy vấn bằng cách sắp truy vấn tăng dần, sắp khoảng theo điểm trái, và giữ các khoảng đang mở trong một min-heap theo kích thước — không theo điểm phải."
date: 2026-11-28
tags: [algorithms, neetcode, intervals, heap]
type: problem
level: advanced
lc: 1851
draft: false
sources:
  - https://leetcode.com/problems/minimum-interval-to-include-each-query/
---

> [!tldr] Đọc nhanh
> - Mỗi truy vấn q hỏi: khoảng `[left, right]` **nhỏ nhất** nào chứa q (`left ≤ q ≤ right`)? Trả về kích thước của nó (`right − left + 1`), hoặc −1 nếu không khoảng nào chứa q.
> - Trả lời **ngoại tuyến** (offline): sắp truy vấn tăng dần, nhớ chỉ số gốc để ghi đáp án đúng ô, rồi chỉ quét khoảng một lần theo điểm trái.
> - Mẹo cốt lõi: heap phải theo **kích thước**, không theo điểm phải. Heap theo điểm phải chỉ biết khoảng nào sắp hết hạn, không biết khoảng nào nhỏ nhất; heap theo kích thước cho đỉnh là đáp án ngay khi đỉnh còn sống, và việc xoá khoảng hết hạn ở đỉnh (xoá lười) là đủ, nhờ tính chất đỉnh heap luôn là giá trị nhỏ nhất trong toàn heap.
> - Vét cạn (mỗi truy vấn quét hết khoảng) là O(q·n); cách tối ưu là O((n + q) log n).
> - Đề là Hard, giới hạn tới 10⁵ khoảng và 10⁵ truy vấn. Mình thử trên một bộ dữ liệu đúng cỡ đó và bấm giờ thật, không ước lượng.

> [!info] Bối cảnh
> Đây là bài LeetCode 1851 (Hard), tại [[posts/2026-11-28-neetcode-intervals|ga MISC-05: Khoảng]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Bài không phải premium nên mình đọc được đề gốc đầy đủ. Bạn chỉ cần biết mảng, sắp xếp và heap cơ bản; [[problems/meeting-rooms-ii|Meeting Rooms II]] cùng ga dùng một min-heap theo cách gần giống, nhưng không bắt buộc đọc trước.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Khoảng đóng** `[left, right]`: gồm cả hai đầu mút. Khác với [[concepts/half-open-interval|khoảng nửa mở]] mà các bài giờ họp trong ga này dùng.
> - **Kích thước khoảng**: số nguyên nó chứa, `right − left + 1`.
> - **Truy vấn** (query): một điểm cần tìm khoảng chứa nó.
> - **Trả lời ngoại tuyến** (offline): xử lý mọi truy vấn theo một thứ tự mình chọn (ở đây là tăng dần), rồi trả về đúng theo thứ tự người hỏi đưa vào — khác với xử lý tuần tự ngay khi mỗi truy vấn tới (online).
> - [[concepts/sweep-line|Sweep Line]] (đường quét): đi qua các mốc theo thứ tự tăng dần, mỗi mốc chỉ mở hoặc đóng, không quét lại từ đầu.
> - [[concepts/heap|Heap]] (min-heap): cấu trúc luôn cho phần tử nhỏ nhất ở đỉnh, thêm và lấy đỉnh mất O(log n).
> - **Xoá lười** (lazy deletion): không xoá một phần tử ngay khi nó hết hiệu lực, mà chỉ xoá khi nó cản đường — ở đây là khi nó trồi lên đỉnh heap.

## Hình dung trước: cửa hàng áo xếp theo cm chiều cao

Mình hình dung một cửa hàng bán áo đã may sẵn theo "size": mỗi size có một tag ghi dải chiều cao nó mặc vừa, ví dụ tag `[150, 160]` nghĩa là ai cao từ 150 đến 160 cm đều mặc được. Size nào có dải hẹp hơn thì ôm người hơn, nên nếu một khách cao 155 cm mặc được cả size `[150, 160]` (rộng 11 cm) và size `[152, 158]` (rộng 7 cm), nhân viên luôn đưa size hẹp hơn trước — nó vừa khít hơn.

Cửa hàng đông, khách tới hỏi suốt ngày không theo thứ tự chiều cao nào cả. Nhân viên thông minh: ghi hết câu hỏi của khách trong ngày vào một cuốn sổ, **sắp khách theo chiều cao tăng dần** trước khi đi tìm (đó là trả lời ngoại tuyến), nhưng vẫn nhớ khách nào hỏi thứ mấy để trả đúng người. Rồi nhân viên đi một lượt qua các size đã xếp theo cm bắt đầu trên giá: size nào bắt đầu che được chiều cao khách đang xét thì đem ra một **giá tạm**; size nào đã quá cm kết thúc so với khách đang xét thì cất lại kho, vì không khách nào (của những khách còn lại, toàn cao hơn hoặc bằng) còn mặc được nó nữa. Giá tạm được xếp theo **độ rộng dải** (hẹp nhất ở ngay trước mặt), không phải theo cm kết thúc, nên nhân viên chỉ cần nhìn thứ đầu tiên trên giá là biết ngay size vừa khít nhất.

| Đời thường | Khái niệm |
|---|---|
| Một size áo, tag ghi `[cm bắt đầu, cm kết thúc]` | Một khoảng `[left, right]` |
| Độ rộng dải cm mà size đó che (`cm kết thúc − cm bắt đầu + 1`) | Kích thước khoảng |
| Chiều cao của một khách | Truy vấn |
| Ghi hết câu hỏi vào sổ, sắp khách theo chiều cao trước khi tìm | Trả lời ngoại tuyến, sắp truy vấn tăng dần |
| Xếp các size trên giá theo cm bắt đầu | Sắp khoảng theo điểm trái |
| Đem size ra giá tạm khi cm bắt đầu ≤ chiều cao khách | Mở khoảng vào heap |
| Cất size đã quá cm kết thúc so với khách đang xét | Khoảng hết hạn, xoá khỏi heap |
| Giá tạm xếp theo độ rộng, size hẹp nhất ở ngay trước mặt | [[concepts/heap\|Min-heap]] theo kích thước |
| Không size nào che được chiều cao khách | Trả −1 |

```mermaid
flowchart TB
  A["Khách cao h<br/>(đã sắp tăng dần)"]
  B["Đem thêm size có<br/>cm bắt đầu ≤ h"]
  C["Cất size đã hết<br/>hạn che (kết thúc &lt; h)"]
  D["Giá tạm<br/>còn size nào?"]
  E["Trả độ rộng của<br/>size hẹp nhất"]
  F["Trả −1"]
  A --> B --> C --> D
  D -- "có" --> E
  D -- "không" --> F
```

## Vấn đề: tìm khoảng nhỏ nhất chứa từng truy vấn

Cho một danh sách khoảng, mỗi khoảng là `[left, right]` (đóng cả hai đầu, `left ≤ right`), và một danh sách truy vấn. Với mỗi truy vấn q, trả về kích thước (`right − left + 1`) của khoảng **nhỏ nhất** trong số các khoảng có `left ≤ q ≤ right`; nếu không khoảng nào chứa q thì trả −1. Giới hạn: 1 ≤ số khoảng, số truy vấn ≤ 10⁵; 1 ≤ left ≤ right ≤ 10⁷; 1 ≤ truy vấn ≤ 10⁷. [Đề gốc LeetCode 1851](https://leetcode.com/problems/minimum-interval-to-include-each-query/) (Hard); LeetCode gắn thẻ chủ đề Array, Binary Search, Sweep Line, Sorting, Heap (Priority Queue) cho bài này — mình chỉ dùng cách sweep-line kết hợp heap, không triển khai nhánh binary search.

Ví dụ tự dựng (không phải ví dụ trong đề): khoảng `[[1, 10], [1, 5]]`, truy vấn `3`. Cả hai khoảng đều chứa 3, nhưng `[1, 5]` hẹp hơn (kích thước 5) nên thắng `[1, 10]` (kích thước 10). Đáp án là 5, không phải 10.

Cách nghĩ đầu tiên: với mỗi truy vấn, quét hết mọi khoảng, giữ kích thước nhỏ nhất trong số khoảng chứa nó. Đúng, nhưng là O(q·n); với q = n = 10⁵ là 10¹⁰ phép so (tính ra, không đo) — quá chậm. Mình giữ cách này làm trọng tài trong file, chạy trên input nhỏ.

## Cơ chế

### Vì sao phải trả lời ngoại tuyến

Nếu giữ truy vấn theo đúng thứ tự đưa vào mà vẫn muốn quét khoảng theo điểm trái tăng dần chỉ một lần, con trỏ quét sẽ phải nhảy tới nhảy lui mỗi khi truy vấn sau nhỏ hơn truy vấn trước. Cách gỡ: tách "xử lý theo thứ tự nào" khỏi "trả lời theo thứ tự nào" — sắp truy vấn tăng dần để quét một lần, nhưng **nhớ chỉ số gốc** của từng truy vấn, rồi ghi đáp án vào đúng ô chỉ số đó. Đây cùng một mẹo ga này đã dùng ở Meeting Rooms II (sắp sự kiện theo thời gian, không theo thứ tự cuộc họp).

### Vì sao heap theo kích thước, không theo điểm phải

Tại mỗi truy vấn q (đã sắp tăng dần), tập khoảng "đang sống" là những khoảng đã mở (`left ≤ q`) và chưa hết hạn (`right ≥ q`). Trong tập đó mình cần khoảng **nhỏ nhất**. Một heap theo điểm phải luôn cho khoảng sắp hết hạn sớm nhất — biết để xoá đúng lúc, nhưng không nói gì về kích thước: khoảng sắp hết hạn có thể lớn hơn một khoảng khác đang sống, hẹp hơn, nằm sâu trong heap.

Heap theo kích thước giải quyết đúng câu hỏi, với một chỗ cần làm rõ: làm sao biết đỉnh (nhỏ nhất theo kích thước) còn sống hay đã hết hạn? Tính chất của heap trả lời luôn: đỉnh là giá trị nhỏ nhất trong **toàn bộ** heap, hết hạn hay chưa. Nếu đỉnh đã hết hạn (`right < q`), thì không phần tử nào khác trong heap nhỏ hơn mà còn sống — nếu có, chính nó đã phải là đỉnh. Nên **xoá lười** ở đỉnh: bỏ đỉnh khi nó hết hạn, hỏi lại đỉnh mới, lặp tới khi đỉnh còn sống hoặc heap rỗng. Và vì truy vấn chỉ tăng dần, một khoảng hết hạn ở truy vấn này (`right < q`) hết hạn vĩnh viễn với mọi truy vấn sau (điểm phải không đổi, q chỉ lớn hơn), nên xoá nó là an toàn, không cần giữ lại.

File chạy có một biến thể sai `minIntervalWrongKey`, đúng kiểu heap theo điểm phải, để đo cụ thể: trên 2.000 bộ dữ liệu ngẫu nhiên nhỏ, nó sai 1.420 ca (71%).

```mermaid
flowchart TB
  A["Sắp truy vấn tăng dần<br/>nhớ chỉ số gốc"]
  B["Sắp khoảng theo<br/>điểm trái"]
  C["Mở khoảng có<br/>trái ≤ q vào heap"]
  D["Xoá đỉnh nếu<br/>phải &lt; q"]
  E["Heap còn<br/>phần tử?"]
  F["Đỉnh = kích thước<br/>nhỏ nhất, ghi đáp án"]
  G["Ghi −1 cho<br/>truy vấn này"]
  A --> B --> C --> D --> E
  E -- "có" --> F
  E -- "không" --> G
```

### Khuôn thuật toán

1. Đánh chỉ số gốc cho từng truy vấn, sắp truy vấn tăng dần theo giá trị.
2. Sắp khoảng tăng dần theo điểm trái.
3. Dùng một con trỏ đi một lượt qua khoảng đã sắp: với mỗi truy vấn (theo thứ tự tăng dần), mở hết khoảng có điểm trái ≤ q vào heap, khóa so sánh là kích thước, giá trị kèm theo là điểm phải.
4. Xoá lười: bỏ khỏi đỉnh mọi khoảng có điểm phải < q.
5. Heap còn phần tử thì đỉnh là đáp án (kích thước nhỏ nhất); không thì ghi −1 — luôn ghi vào ô chỉ số gốc của truy vấn đó.

Độ phức tạp: hai lần sắp mất O(n log n) và O(q log q); con trỏ quét khoảng chạy tổng O(n); mỗi khoảng vào heap đúng một lần và ra heap tối đa một lần, O(n log n); mỗi truy vấn tốn O(log n) để xoá lười và đọc đỉnh. Tổng O((n + q) log(n + q)) thời gian, O(n) bộ nhớ cho heap cộng O(n + q) cho các mảng chỉ số và kết quả.

### Đo trên bộ dữ liệu cỡ thật

Giới hạn đề cho tới n, q ≤ 10⁵. Mình dựng n = q = 100.000: khoảng thứ i có điểm trái `1 + (i·9973) mod 9.000.000` và kích thước `1 + (i·7919) mod 1.000`; truy vấn thứ j là `1 + (j·15485) mod 9.500.000`. Công thức giữ mọi giá trị trong giới hạn đề (trái, phải, truy vấn đều ≤ 10⁷) và cho cùng một bộ dữ liệu ở cả bảy ngôn ngữ, nên cả bảy bản in cùng một số truy vấn không khớp khoảng nào (5.257) và cùng tổng kích thước hợp lệ (31.837.196) — chỉ thời gian chạy khác nhau:

| Ngôn ngữ | Heap (cách chính) |
|---|---|
| TypeScript (Node) | 61,46 ms |
| Python | 84,21 ms |
| Go | 43,05 ms |
| Java | 38,33 ms |
| JavaScript (Node) | 66,27 ms |
| PHP | 301,65 ms |
| Rust | 12,96 ms |

Đây là một lần đo trên máy mình cho mỗi ngôn ngữ, không lặp lại để lấy trung bình, nên không dùng để so sánh tuyệt đối giữa hai ngôn ngữ — chỉ cho thấy cách heap chạy xong ở đúng cỡ giới hạn đề trong dưới một giây ở cả bảy. Mình không chạy vét cạn ở cỡ này: q·n = 10¹⁰ phép so, ước lượng sẽ mất nhiều phút tới hàng giờ tùy ngôn ngữ (tính ra, không đo).

## Ví dụ chạy được

[TypeScript](../code/neetcode-minimum-interval-to-include-each-query/interval.ts) · [Python](../code/neetcode-minimum-interval-to-include-each-query/interval.py) · [Go](../code/neetcode-minimum-interval-to-include-each-query/interval.go) · [Java](../code/neetcode-minimum-interval-to-include-each-query/interval.java) · [JavaScript](../code/neetcode-minimum-interval-to-include-each-query/interval.js) · [PHP](../code/neetcode-minimum-interval-to-include-each-query/interval.php) · [Rust](../code/neetcode-minimum-interval-to-include-each-query/interval.rs)

```ts
// Cách chính: sắp truy vấn tăng dần (nhớ chỉ số gốc để trả lời đúng thứ tự), sắp khoảng theo điểm trái,
// mở khoảng vào heap theo kích thước khi điểm trái của nó không vượt q, bỏ khoảng đã hết hạn (điểm phải < q)
function minInterval(intervals: Interval[], queries: number[]): number[] {
    const order = queries.map((_, i) => i).sort((a, b) => queries[a] - queries[b])
    const sorted = [...intervals].sort((a, b) => a[0] - b[0])
    const answer = new Array(queries.length).fill(-1)
    const heap = new MinHeap() // mỗi phần tử [kích thước, điểm phải] của một khoảng đang mở
    let i = 0
    for (const idx of order) {
        const q = queries[idx]
        while (i < sorted.length && sorted[i][0] <= q) {
            const [l, r] = sorted[i]
            heap.push([r - l + 1, r]) // mở khoảng này: ghi kích thước (khóa so sánh) và điểm phải
            i++
        }
        while (heap.size > 0 && heap.peek()[1] < q) heap.pop() // hết hạn: điểm phải đã lùi lại sau truy vấn
        if (heap.size > 0) answer[idx] = heap.peek()[0]
    }
    return answer
}
```

```python
# Cách chính: sắp truy vấn tăng dần (nhớ chỉ số gốc để trả lời đúng thứ tự), sắp khoảng theo điểm trái,
# mở khoảng vào heap theo kích thước khi điểm trái của nó không vượt q, bỏ khoảng đã hết hạn (điểm phải < q)
def min_interval(intervals, queries):
    order = sorted(range(len(queries)), key=lambda i: queries[i])
    sorted_intervals = sorted(intervals, key=lambda iv: iv[0])
    answer = [-1] * len(queries)
    heap = []  # mỗi phần tử (kích thước, điểm phải) của một khoảng đang mở; tuple so theo phần tử đầu trước
    i = 0
    n = len(sorted_intervals)
    for idx in order:
        q = queries[idx]
        while i < n and sorted_intervals[i][0] <= q:
            l, r = sorted_intervals[i]
            heapq.heappush(heap, (r - l + 1, r))  # mở khoảng này: ghi kích thước (khóa so sánh) và điểm phải
            i += 1
        while heap and heap[0][1] < q:  # hết hạn: điểm phải đã lùi lại sau truy vấn
            heapq.heappop(heap)
        if heap:
            answer[idx] = heap[0][0]
    return answer
```

```go
// Cách chính: sắp truy vấn tăng dần (nhớ chỉ số gốc để trả lời đúng thứ tự), sắp khoảng theo điểm trái,
// mở khoảng vào heap theo kích thước khi điểm trái của nó không vượt q, bỏ khoảng đã hết hạn (điểm phải < q)
func minInterval(intervals [][2]int, queries []int) []int {
	order := make([]int, len(queries))
	for i := range order {
		order[i] = i
	}
	sort.Slice(order, func(a, b int) bool { return queries[order[a]] < queries[order[b]] })
	sorted := slices.Clone(intervals)
	sort.Slice(sorted, func(a, b int) bool { return sorted[a][0] < sorted[b][0] })
	answer := make([]int, len(queries))
	for i := range answer {
		answer[i] = -1
	}
	h := &PairHeap{} // mỗi phần tử Pair{kích thước, điểm phải} của một khoảng đang mở
	i := 0
	for _, idx := range order {
		q := queries[idx]
		for i < len(sorted) && sorted[i][0] <= q {
			l, r := sorted[i][0], sorted[i][1]
			heap.Push(h, Pair{r - l + 1, r}) // mở khoảng này: ghi kích thước (khóa so sánh) và điểm phải
			i++
		}
		for h.Len() > 0 && (*h)[0][1] < q { // hết hạn: điểm phải đã lùi lại sau truy vấn
			heap.Pop(h)
		}
		if h.Len() > 0 {
			answer[idx] = (*h)[0][0]
		}
	}
	return answer
}
```

```java
// Cách chính: sắp truy vấn tăng dần (nhớ chỉ số gốc để trả lời đúng thứ tự), sắp khoảng theo điểm trái,
// mở khoảng vào heap theo kích thước khi điểm trái của nó không vượt q, bỏ khoảng đã hết hạn (điểm phải < q)
static int[] minInterval(int[][] intervals, int[] queries) {
    int n = queries.length;
    Integer[] order = new Integer[n];
    for (int i = 0; i < n; i++) order[i] = i;
    Arrays.sort(order, (a, b) -> Integer.compare(queries[a], queries[b]));
    int[][] sorted = intervals.clone();
    Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
    int[] answer = new int[n];
    Arrays.fill(answer, -1);
    PriorityQueue<int[]> heap = new PriorityQueue<>(PAIR_CMP); // mỗi phần tử {kích thước, điểm phải} của một khoảng đang mở
    int i = 0;
    for (int idx : order) {
        int q = queries[idx];
        while (i < sorted.length && sorted[i][0] <= q) {
            int l = sorted[i][0], r = sorted[i][1];
            heap.offer(new int[] {r - l + 1, r}); // mở khoảng này: ghi kích thước (khóa so sánh) và điểm phải
            i++;
        }
        while (!heap.isEmpty() && heap.peek()[1] < q) heap.poll(); // hết hạn: điểm phải đã lùi lại sau truy vấn
        if (!heap.isEmpty()) answer[idx] = heap.peek()[0];
    }
    return answer;
}
```

```js
// Cách chính: sắp truy vấn tăng dần (nhớ chỉ số gốc để trả lời đúng thứ tự), sắp khoảng theo điểm trái,
// mở khoảng vào heap theo kích thước khi điểm trái của nó không vượt q, bỏ khoảng đã hết hạn (điểm phải < q)
function minInterval(intervals, queries) {
    const order = queries.map((_, i) => i).sort((a, b) => queries[a] - queries[b])
    const sorted = [...intervals].sort((a, b) => a[0] - b[0])
    const answer = new Array(queries.length).fill(-1)
    const heap = new MinHeap() // mỗi phần tử [kích thước, điểm phải] của một khoảng đang mở
    let i = 0
    for (const idx of order) {
        const q = queries[idx]
        while (i < sorted.length && sorted[i][0] <= q) {
            const [l, r] = sorted[i]
            heap.push([r - l + 1, r]) // mở khoảng này: ghi kích thước (khóa so sánh) và điểm phải
            i++
        }
        while (heap.size > 0 && heap.peek()[1] < q) heap.pop() // hết hạn: điểm phải đã lùi lại sau truy vấn
        if (heap.size > 0) answer[idx] = heap.peek()[0]
    }
    return answer
}
```

```php
// Cách chính: sắp truy vấn tăng dần (nhớ chỉ số gốc để trả lời đúng thứ tự), sắp khoảng theo điểm trái,
// mở khoảng vào heap theo kích thước khi điểm trái của nó không vượt q, bỏ khoảng đã hết hạn (điểm phải < q)
function minInterval(array $intervals, array $queries): array {
    $n = count($queries);
    $order = range(0, $n - 1);
    usort($order, fn($a, $b) => $queries[$a] <=> $queries[$b]);
    $sorted = $intervals;
    usort($sorted, fn($a, $b) => $a[0] <=> $b[0]);
    $answer = array_fill(0, $n, -1);
    $heap = new PairMinHeap(); // mỗi phần tử [kích thước, điểm phải] của một khoảng đang mở
    $i = 0;
    $m = count($sorted);
    foreach ($order as $idx) {
        $q = $queries[$idx];
        while ($i < $m && $sorted[$i][0] <= $q) {
            [$l, $r] = $sorted[$i];
            $heap->insert([$r - $l + 1, $r]); // mở khoảng này: ghi kích thước (khóa so sánh) và điểm phải
            $i++;
        }
        while (!$heap->isEmpty() && $heap->top()[1] < $q) $heap->extract(); // hết hạn: điểm phải đã lùi lại sau truy vấn
        if (!$heap->isEmpty()) $answer[$idx] = $heap->top()[0];
    }
    return $answer;
}
```

```rust
// Cách chính: sắp truy vấn tăng dần (nhớ chỉ số gốc để trả lời đúng thứ tự), sắp khoảng theo điểm trái,
// mở khoảng vào heap theo kích thước khi điểm trái của nó không vượt q, bỏ khoảng đã hết hạn (điểm phải < q).
// BinaryHeap là max-heap, nên bọc Reverse((kích thước, điểm phải)): tuple so lexicographic — giống Python —
// nên kết quả của biến thể sai không phụ thuộc cách mỗi ngôn ngữ phá hòa.
fn min_interval(intervals: &[(i64, i64)], queries: &[i64]) -> Vec<i64> {
    let n = queries.len();
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by_key(|&i| queries[i]);
    let mut sorted = intervals.to_vec();
    sorted.sort_by_key(|&(l, _)| l);
    let mut answer = vec![-1i64; n];
    let mut heap: BinaryHeap<Reverse<(i64, i64)>> = BinaryHeap::new(); // mỗi phần tử (kích thước, điểm phải) của một khoảng đang mở
    let mut i = 0;
    for idx in order {
        let q = queries[idx];
        while i < sorted.len() && sorted[i].0 <= q {
            let (l, r) = sorted[i];
            heap.push(Reverse((r - l + 1, r))); // mở khoảng này: ghi kích thước (khóa so sánh) và điểm phải
            i += 1;
        }
        while let Some(&Reverse((_, r))) = heap.peek() {
            if r < q {
                heap.pop(); // hết hạn: điểm phải đã lùi lại sau truy vấn
            } else {
                break;
            }
        }
        if let Some(&Reverse((size, _))) = heap.peek() {
            answer[idx] = size;
        }
    }
    answer
}
```

Các tab trích cách chính. File tải về còn có `bruteMinInterval` (trọng tài) và `minIntervalWrongKey` (biến thể sai heap theo điểm phải, dùng để đo ở phần Cơ chế). Mỗi file tự kiểm 8 ca tay — hai ví dụ gốc của đề, một khoảng chỉ một điểm, một truy vấn không khoảng nào chứa, hai khoảng trùng nhau cộng một khoảng hẹp hơn để kiểm việc chọn khoảng nhỏ nhất, một danh sách truy vấn không sắp sẵn để kiểm việc ghi đúng chỉ số gốc, một cặp khoảng chạm đúng biên, và ba truy vấn trùng giá trị — rồi đối chiếu `minInterval` với `bruteMinInterval` trên 2.000 bộ (khoảng, truy vấn) nhỏ sinh ngẫu nhiên bằng một LCG (Park–Miller) dùng chung công thức ở cả bảy ngôn ngữ, và đếm `minIntervalWrongKey` sai bao nhiêu ca trên cùng 2.000 bộ đó. Cuối cùng, mỗi file tự dựng một bộ dữ liệu n = q = 100.000 bằng công thức ở phần Cơ chế và bấm giờ `minInterval` một lần.

```text
8/8 ca đúng
2000/2000 ca đúng (đối chiếu vét cạn)
Heap theo điểm phải thay vì kích thước: sai 1420/2000 ca
n = 100000, q = 100000: heap 61.46 ms (trên máy mình), 5257 truy vấn không khớp khoảng nào, tổng kích thước hợp lệ 31837196
```

Chạy bằng `node interval.ts`, `python3 -B interval.py`, `go run interval.go`, `java interval.java`, `node interval.js`, `php -d xdebug.mode=off interval.php` hoặc `rustc --edition 2021 -O interval.rs -o /tmp/interval && /tmp/interval`. Cả bảy bản in cùng ba dòng đầu và cùng hai số cuối (5.257 và 31.837.196); chỉ số ms khác nhau, như bảng ở phần Cơ chế.

## Hiểu lầm và bẫy hay gặp

- Heap theo điểm phải (end) thay vì kích thước. Đỉnh cho khoảng sắp hết hạn sớm nhất, không phải khoảng nhỏ nhất đang sống. Biến thể này (`minIntervalWrongKey`) sai 1.420/2.000 ca thử ngẫu nhiên, khoảng 71%.
- Trả kết quả theo thứ tự đã sắp truy vấn, quên ánh xạ ngược qua chỉ số gốc. Mảng trả về sẽ đúng về giá trị nhưng sai về vị trí bất cứ khi nào truy vấn vào không tăng dần — ca tay thứ sáu (`[[1, 10]]`, truy vấn `[9, 1, 10, 11]`, muốn `[10, 10, 10, -1]`) chỉ đúng khi ghi vào `answer[idx]`, không phải nối thêm vào cuối theo thứ tự đã sắp.
- Trong TypeScript và JavaScript, gọi `.sort()` không có hàm so sánh. Mình chạy `[10, 9, 2].sort()` ra `[10, 2, 9]`, so theo chuỗi. Cả việc sắp truy vấn theo chỉ số gốc và sắp khoảng theo điểm trái đều cần tự truyền hàm so sánh số.
- Trong Python, `heapq.heappop([])` và `h[0]` trên một heap rỗng đều ném lỗi. Mình chạy cả hai: `heapq.heappop([])` ném `IndexError: index out of range`, còn `h[0]` ném `IndexError: list index out of range`. Vì heap ở bài này có lúc rỗng thật (không khoảng nào còn sống), phải kiểm `if heap:` trước khi đọc đỉnh.
- Trong Go, gọi thẳng `h.Push(x)` thay vì `heap.Push(h, x)` của gói `container/heap`. Mình đẩy 9, 5, 2 theo hai cách: gọi thẳng để đỉnh là 9 (chỉ append, không vun lên); qua `heap.Push` thì đỉnh là 2.
- Trong Java, tạo `new PriorityQueue<int[]>()` không truyền `Comparator`. Mình chạy thử và nhận `ClassCastException: class [I cannot be cast to class java.lang.Comparable`, vì `int[]` không implement `Comparable`. Phải tự truyền comparator so theo kích thước.
- Trong PHP, gọi `->top()` trên `SplHeap` rỗng. Mình chạy thử và nhận `RuntimeException: Can't peek at an empty heap`. Vì heap ở bài này có lúc rỗng thật, phải gọi `isEmpty()` trước khi đọc đỉnh.
- Trong Rust, `BinaryHeap` là max-heap. Mình đẩy 9, 5, 2: `peek()` không bọc `Reverse` ra `Some(9)`; bọc `Reverse` mới ra `Some(2)`. Quên `Reverse` thì đỉnh là khoảng lớn nhất, không phải nhỏ nhất.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao chỉ cần xoá khoảng hết hạn ở đỉnh heap, không cần dò sâu vào các nhánh khác?
> Tính chất heap bảo đảm đỉnh luôn là giá trị nhỏ nhất trong toàn bộ heap, hết hạn hay chưa. Nếu đỉnh hết hạn thì không phần tử nào khác trong heap nhỏ hơn mà còn sống — nếu có, chính nó đã phải là đỉnh. Xoá đỉnh rồi hỏi lại đỉnh mới là đủ.

> [!question]- Vì sao bỏ một khoảng đã hết hạn (điểm phải < q) là an toàn vĩnh viễn, không cần giữ lại cho truy vấn sau?
> Truy vấn đi theo thứ tự tăng dần, nên mọi truy vấn sau đều ≥ q. Điểm phải của khoảng không đổi; nếu nó đã nhỏ hơn q thì cũng nhỏ hơn mọi truy vấn sau, hết hạn vĩnh viễn.

> [!question]- Vì sao phải nhớ chỉ số gốc của từng truy vấn?
> Mình xử lý truy vấn theo thứ tự đã sắp để quét khoảng một lần, nhưng phải trả lời theo đúng thứ tự truy vấn ban đầu được hỏi. Ghi đáp án vào `answer[idx]` với `idx` là chỉ số gốc thì thứ tự xử lý không ảnh hưởng tới thứ tự trả về.

> [!question]- Khoảng `[[1, 4], [4, 8]]`, truy vấn 4: đáp án là mấy, vì sao không phải khoảng `[4, 8]`?
> Cả hai khoảng đều chứa 4 (đóng cả hai đầu). Kích thước `[1, 4]` là 4, kích thước `[4, 8]` là 5. Khoảng nhỏ hơn thắng: đáp án 4.

> [!question]- Heap theo điểm phải khác heap theo kích thước ở phép xoá lười thế nào?
> Cả hai xoá lười giống nhau: bỏ đỉnh khi nó hết hạn. Khác là ý nghĩa của đỉnh sau khi xoá xong — heap theo kích thước cho đỉnh là khoảng nhỏ nhất còn sống (đúng câu hỏi); heap theo điểm phải chỉ cho khoảng sắp hết hạn sớm nhất còn sống, chưa chắc là khoảng nhỏ nhất.

## Tham khảo

- [LeetCode 1851: Minimum Interval to Include Each Query](https://leetcode.com/problems/minimum-interval-to-include-each-query/), đề gốc, ví dụ, giới hạn đầu vào và các thẻ chủ đề (Array, Binary Search, Sweep Line, Sorting, Heap (Priority Queue))
