---
title: "Khoảng"
description: "Bốn bài trên các khoảng [đầu, cuối] chỉ khác nhau ở khóa sắp và ở một giá trị cần nhớ khi quét, nên chọn đúng khóa sắp là xong nửa lời giải."
date: 2026-11-28T19:00:00+07:00
tags: [algorithms, neetcode, intervals]
type: learn
level: intermediate
series: neetcode-misc
part: 5
draft: false
sources:
  - https://leetcode.com/problems/merge-intervals/
  - https://leetcode.com/problems/insert-interval/
  - https://leetcode.com/problems/non-overlapping-intervals/
  - https://leetcode.com/problems/meeting-rooms-ii/
  - https://leetcode.com/problems/minimum-interval-to-include-each-query/
  - https://github.com/neetcode-gh/leetcode/blob/main/articles/meeting-schedule-ii.md
  - https://github.com/neetcode-gh/leetcode/blob/main/articles/meeting-schedule.md
---

> [!tldr] Đọc nhanh
> - Bài nào trên khoảng `[đầu, cuối]` cũng bắt đầu bằng một câu hỏi: **sắp theo điểm đầu hay điểm cuối?** Chọn đúng khóa thì một lượt quét từ trái sang phải chỉ cần so với **một giá trị đang nhớ**, không phải so mọi cặp.
> - Gộp và chèn (Merge Intervals, Insert Interval) sắp theo điểm đầu và nhớ điểm cuối của khoảng đang gộp. Giữ nhiều khoảng rời nhau nhất (Non-overlapping Intervals) sắp theo điểm cuối và nhớ điểm cuối của khoảng vừa giữ. Đếm phòng họp (Meeting Rooms II) biến khoảng thành sự kiện +1/−1 và nhớ số khoảng đang mở.
> - Phép thử giao nhau chỉ có một vế sau khi sắp: khoảng mới bắt đầu trước khi khoảng đang giữ kết thúc không. Dấu `≤` hay `<` do quy ước quyết định: khoảng đóng thì `[1, 4]` và `[4, 5]` là giao, giờ họp kiểu nửa mở thì không.
> - Khi gộp, điểm cuối mới là `max(end, next.end)`, không phải `next.end`: một khoảng nằm gọn bên trong như `[4, 5]` trong `[1, 6]` sẽ kéo lùi điểm cuối nếu gán thẳng.

> [!info] Bối cảnh
> Đây là ga thứ năm của [[series/neetcode-misc|tuyến NeetCode: Kỹ thuật tổng hợp]], ngay sau [[posts/2026-11-28-neetcode-greedy-grouping|ga MISC-04: Tham lam theo nhóm]]. Bạn chỉ cần biết mảng và sắp xếp với hàm so sánh tự viết. Không cần đọc ga trước, dù bài Non-overlapping Intervals dùng lại lý lẽ đổi chỗ của [[posts/2026-11-28-neetcode-greedy-array|ga MISC-03]].

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Khoảng** (interval) là một cặp `[start, end]` với `start ≤ end`. **Khoảng đóng** gồm cả hai đầu mút; [[concepts/half-open-interval|khoảng nửa mở]] `[start, end)` gồm `start` nhưng không gồm `end`.
> - [[concepts/interval-overlap|Interval Overlap]] (giao nhau) là phép thử hai khoảng có chung ít nhất một điểm. Với khoảng đóng `[a, b]` và `[c, d]`: giao khi `a ≤ d` và `c ≤ b`.
> - [[concepts/sort-then-scan|Sort Then Scan]] (sắp rồi quét) là sắp trước để những thứ liên quan nằm liền nhau, rồi chỉ so phần tử kề.
> - [[concepts/interval-merging|Interval Merging]] (gộp khoảng) là giữ một khoảng đang gộp và kéo điểm cuối của nó ra bằng `max` khi khoảng kế tiếp giao.
> - [[concepts/earliest-end-first|Earliest End First]] (kết thúc sớm nhất trước) là luật tham lam: sắp theo điểm cuối, giữ mỗi khoảng bắt đầu từ điểm cuối vừa giữ trở đi.
> - [[concepts/sweep-line|Sweep Line]] (đường quét) là biến mỗi khoảng thành hai sự kiện, +1 lúc bắt đầu và −1 lúc kết thúc, rồi đi qua các sự kiện theo thời gian với một biến đếm.
> - **Lý lẽ đổi chỗ** (exchange argument) là chứng minh một lựa chọn tham lam an toàn bằng cách đổi nó vào một lời giải tốt nhất bất kỳ mà lời giải không tệ đi; xem [[concepts/greedy-choice|Greedy Choice]].

## Hình dung trước: cuốn lịch của quầy lễ tân

Mình trực quầy lễ tân ở một văn phòng chia sẻ, và cả ngày chỉ làm việc với những khung giờ. Sáng ra, sếp đưa một xấp giấy ghi các khung giờ sếp bận, lộn xộn, có khung trùng nhau, và hỏi "rốt cuộc anh bận những khối nào?". Mình xếp giấy theo giờ bắt đầu, rồi tô liền trên lịch: tờ nào bắt đầu trước khi khối đang tô kết thúc thì tô tiếp vào khối đó. Buổi trưa có một cuộc hẹn mới; lịch đã gọn sẵn, nên mình chỉ chép những khối kết thúc trước giờ hẹn, nuốt những khối đụng vào nó, rồi chép nốt phần sau. Buổi chiều, một khách muốn dự được nhiều buổi nói chuyện nhất trong số các buổi chồng chéo nhau; mình chọn buổi **tan sớm nhất** trước, vì nó chừa nhiều thời gian nhất cho các buổi sau. Cuối ngày, mình đếm cần mấy phòng họp: đi dọc trục giờ, ai vào phòng thì cộng một, ai ra thì trừ một. Cuộc họp 9–10 xong lúc 10 thì cuộc 10–11 vào ngay phòng đó được.

| Đời thường | Khái niệm |
|---|---|
| Một tờ giấy ghi khung giờ bận | Một khoảng `[start, end]` |
| Hai tờ có giờ trùng nhau | [[concepts/interval-overlap\|Interval Overlap]] |
| Xếp giấy theo giờ bắt đầu rồi tô liền các khối bận | [[concepts/interval-merging\|Interval Merging]], Merge Intervals |
| Tờ ngắn nằm gọn trong khối đang tô thì khối không ngắn lại | `end = max(end, next.end)` |
| Chen một cuộc hẹn vào lịch đã gọn | Insert Interval: trước, giao, sau |
| Khách chọn buổi tan sớm nhất trước | [[concepts/earliest-end-first\|Earliest End First]], Non-overlapping Intervals |
| Đi dọc trục giờ, vào cộng một, ra trừ một | [[concepts/sweep-line\|Sweep Line]], Meeting Rooms II |
| Cuộc 9–10 trả phòng cho cuộc 10–11 | [[concepts/half-open-interval\|Khoảng nửa mở]]: −1 trước +1 ở cùng giờ |

```mermaid
flowchart TB
  A["Các khoảng<br/>hỏi gì?"]
  B["Gộp chỗ<br/>chồng nhau?"]
  C["Sắp theo đầu<br/>nhớ end khối"]
  D["Chèn vào<br/>lịch đã gọn?"]
  E["Trước, giao,<br/>sau"]
  F["Giữ nhiều<br/>khoảng rời nhất?"]
  G["Sắp theo cuối<br/>nhớ end vừa giữ"]
  H["Cần mấy<br/>phòng?"]
  I["Sự kiện ±1<br/>nhớ số đang mở"]
  A --> B
  B -- "có" --> C
  B -- "không" --> D
  D -- "có" --> E
  D -- "không" --> F
  F -- "có" --> G
  F -- "không" --> H
  H --> I
```

Bốn hộp kết quả là bốn bài của ga. Hộp nào cũng là cùng một nhịp: một khóa sắp, một lượt quét, một giá trị nhớ.

## Vấn đề: so mọi cặp khoảng thì quá chậm

Mình từng nghĩ muốn biết khoảng nào chồng khoảng nào thì phải so từng cặp: n khoảng là n(n − 1)/2 cặp. Với Non-overlapping Intervals có tới 10⁵ khoảng, đó là khoảng 5 tỷ cặp, chưa kể sau khi so xong vẫn chưa biết bỏ khoảng nào. Gộp cũng vậy: hai khoảng `[1, 3]` và `[5, 7]` không giao nhau, nhưng thêm `[2, 6]` vào thì cả ba thành một khối. Giao nhau không bắc cầu theo từng cặp, nên so cặp rồi gộp theo cặp dễ sót.

Thứ làm mọi việc đơn giản lại là **thứ tự**. Khi các khoảng đã nằm theo điểm đầu tăng dần, mọi khoảng giao với khối đang gộp đều đứng liền ngay sau nó, nên mình chỉ cần nhớ điểm cuối của khối. Câu hỏi của ga là: sắp theo khóa nào để giá trị cần nhớ chỉ còn **một con số**?

## Cơ chế

<figure class="figure-map" style="--ar: 3 / 5">
<div class="frame"><iframe data-archify="../diagrams/neetcode-intervals/merge.html" title="Merge Intervals trên [8,10] [1,3] [15,18] [4,5] [10,12] [2,6]" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Merge Intervals với <code>[8,10] [1,3] [15,18] [4,5] [10,12] [2,6]</code>: sau khi sắp theo điểm đầu, mỗi bước chỉ so điểm đầu của khoảng kế với điểm cuối đang nhớ. <code>[4,5]</code> nằm gọn bên trong nên điểm cuối giữ ở 6; <code>[10,12]</code> chạm đúng 10 nên vẫn gộp. Kết quả là <code>[1,6] [8,12] [15,18]</code>.</span><a href="../diagrams/neetcode-intervals/merge.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Khuôn chung: một khóa sắp, một giá trị nhớ

Cả bốn lời giải đi theo cùng một hình dạng:

1. Quyết quy ước: khoảng đóng (chạm nhau là giao) hay nửa mở (chạm nhau là rời).
2. Chọn khóa sắp. Điểm đầu khi cần gom những gì chồng nhau thành khối; điểm cuối khi cần chừa chỗ cho khoảng sau.
3. Quét từ trái sang phải và chỉ nhớ một giá trị: điểm cuối của khối đang gộp, điểm cuối của khoảng vừa giữ, hoặc số khoảng đang mở.
4. Mỗi bước là một phép thử [[concepts/interval-overlap|Interval Overlap]] một vế giữa khoảng mới và giá trị đang nhớ.

Vì sao chỉ một vế? Hai khoảng đóng `[a, b]` và `[c, d]` giao khi `a ≤ d` và `c ≤ b`. Sau khi sắp theo điểm đầu thì `a ≤ c ≤ d`, nên vế đầu luôn đúng, chỉ còn `c ≤ b`: khoảng mới bắt đầu trước khi khoảng đang giữ kết thúc không. Đây là [[concepts/sort-then-scan|Sort Then Scan]] áp vào khoảng. Chi phí của cả ga nằm ở bước sắp, O(n log n); lượt quét là O(n).

Quy ước của từng bài, theo đề mình đọc: Merge Intervals và Insert Interval dùng khoảng đóng, `[1, 4]` và `[4, 5]` được gộp. Non-overlapping Intervals nói rõ hai khoảng chỉ chạm nhau ở một điểm thì **không** chồng. Meeting Rooms II là giờ họp, nên coi như [[concepts/half-open-interval|khoảng nửa mở]]: cuộc họp kết thúc lúc t trả phòng cho cuộc bắt đầu lúc t. Đề 253 là bài premium nên mình không đọc được trên LeetCode; quy ước này mình lấy từ bài viết của NeetCode cho cùng bài.

### Merge Intervals: sắp theo điểm đầu, kéo điểm cuối bằng max

Đề cho tới 10⁴ khoảng, mỗi đầu mút từ 0 tới 10⁴, không sắp sẵn, và muốn trả về các khối rời nhau phủ đúng phần mà các khoảng phủ. Đó là [[concepts/interval-merging|Interval Merging]]: sắp theo điểm đầu, giữ khối đang gộp `cur`. Khoảng kế `[s, e]` có `s ≤ cur.end` thì giao, mình kéo `cur.end = max(cur.end, e)`. Ngược lại có chỗ hở: khối hiện tại xong, đưa vào kết quả và mở khối mới.

Hình 1 chạy đúng luật đó. Có hai chỗ đáng nhìn kỹ. `[4, 5]` nằm gọn trong `[1, 6]`, và nếu mình gán thẳng `cur.end = 5` thì khối co lại thành `[1, 5]`, sai; `max` giữ nó ở 6. `[10, 12]` bắt đầu đúng ở điểm cuối 10 của `[8, 10]`; với khoảng đóng thì `10 ≤ 10` là giao, nên hai khoảng thành `[8, 12]`.

Vì sao chốt khối ở chỗ hở là an toàn? Mọi khoảng phía sau có điểm đầu ≥ `s > cur.end`, nên không khoảng nào còn chạm được khối cũ. O(n log n) thời gian, O(n) cho kết quả.

### Insert Interval: danh sách đã gọn thì khỏi sắp lại

Ở đây danh sách tới 10⁴ khoảng đã **sắp theo điểm đầu và rời nhau**, đầu mút tới 10⁵, và có thêm một khoảng mới `[s, e]`. Sắp lại cả danh sách rồi gộp vẫn đúng, nhưng tốn O(n log n) cho một việc chỉ cần O(n). Danh sách gọn chia làm ba đoạn liền nhau:

| Đoạn | Điều kiện | Làm gì |
|---|---|---|
| trước | `iv.end < s` | chép nguyên |
| giao | `iv.start ≤ e` | nuốt vào: `s = min(s, iv.start)`, `e = max(e, iv.end)` |
| sau | phần còn lại | chép nguyên |

Ba đoạn này liền nhau vì danh sách đã sắp và rời nhau: khi gặp khoảng đầu tiên có `iv.end ≥ s`, mọi khoảng sau nó cũng có điểm cuối ≥ s; và khi gặp khoảng đầu tiên có `iv.start > e`, mọi khoảng sau nó cũng bắt đầu sau e. Khoảng đóng nên chạm cũng nuốt: chèn `[3, 6]` vào `[1, 3], [6, 8]` ra một khối `[1, 8]`. Đó vẫn là [[concepts/interval-merging|Interval Merging]], chỉ là bước sắp đã có sẵn.

### Non-overlapping Intervals: sắp theo điểm cuối để chừa chỗ

Đề cho tới 10⁵ khoảng với `start < end`, đầu mút từ −5·10⁴ tới 5·10⁴, và hỏi phải bỏ ít nhất bao nhiêu khoảng để phần còn lại không chồng nhau; chạm nhau ở một điểm thì không tính là chồng. Bỏ ít nhất cũng là giữ nhiều nhất, nên mình đếm số khoảng giữ được rồi lấy n trừ đi.

Ở bài này khóa sắp là **điểm cuối**. Đó là [[concepts/earliest-end-first|Earliest End First]]: đi theo điểm cuối tăng dần, giữ một khoảng nếu `start ≥ lastEnd` (dấu `≥` vì chạm nhau được phép), rồi cập nhật `lastEnd`. Lý lẽ đổi chỗ: lấy một cách giữ tốt nhất bất kỳ, thay khoảng đầu tiên của nó bằng khoảng kết thúc sớm nhất. Khoảng mới kết thúc không muộn hơn, nên không đụng thêm khoảng nào phía sau, và số khoảng giữ nguyên. Lặp lại cho phần còn lại thì ra đúng lời giải tham lam.

Sắp theo điểm đầu rồi giữ khoảng đầu tiên thì sai: với `[1, 10], [2, 3], [4, 5]`, `[1, 10]` bắt đầu sớm nhất nhưng chặn cả hai khoảng kia, nên hàm bỏ 2 khoảng thay vì 1. Sắp theo điểm cuối thì `[2, 3]` và `[4, 5]` được giữ, chỉ bỏ `[1, 10]`. O(n log n) thời gian, O(1) bộ nhớ thêm ngoài bước sắp.

### Meeting Rooms II: sự kiện +1, −1 và số đang mở

Đề hỏi cần ít nhất bao nhiêu phòng để mọi cuộc họp diễn ra. Số đó bằng **số cuộc họp chồng nhau nhiều nhất tại một thời điểm**: k cuộc cùng diễn ra ở một lúc thì cần k phòng, và xếp theo giờ bắt đầu, mỗi cuộc vào phòng nào vừa trống thì cũng không cần nhiều hơn. Để đếm số cuộc chồng nhau, mình dùng [[concepts/sweep-line|Sweep Line]]: mỗi cuộc thành hai sự kiện `(start, +1)` và `(end, −1)`, sắp theo thời gian, rồi cộng dồn; giá trị lớn nhất của tổng là đáp án.

Chỗ dễ sai là thứ tự ở cùng một giờ. Giờ họp là [[concepts/half-open-interval|khoảng nửa mở]], nên ở giờ t, sự kiện kết thúc (−1) phải đi trước sự kiện bắt đầu (+1). Sắp theo cặp `(giờ, dấu)` làm đúng việc đó, vì −1 < +1. Sơ đồ dưới chạy cho `[9, 12], [10, 11], [11, 13], [12, 14]`:

```mermaid
flowchart TB
  S["Bắt đầu<br/>đang mở 0"]
  A["9: +1<br/>đang mở 1"]
  B["10: +1<br/>đang mở 2"]
  C["11: −1 trước<br/>đang mở 1"]
  D["11: +1<br/>đang mở 2"]
  E["12: −1 trước<br/>đang mở 1"]
  F["12: +1<br/>đang mở 2"]
  G["13: −1, 14: −1<br/>đang mở 0"]
  H["Lớn nhất là 2<br/>cần 2 phòng"]
  S --> A --> B --> C --> D --> E --> F --> G --> H
```

Nếu +1 đi trước −1 ở giờ 11, tổng sẽ chạm 3 trong một khoảnh khắc không có thật, và hàm trả 3 phòng. Với hai cuộc `[1, 5], [5, 10]`, thứ tự sai cho 2 phòng thay vì 1; mình đã chạy thử để chắc. Cách tương đương là giữ một [[concepts/heap|heap]] nhỏ nhất các giờ kết thúc: xếp cuộc họp theo giờ bắt đầu, nếu giờ kết thúc nhỏ nhất ≤ giờ bắt đầu thì dùng lại phòng đó. Cả hai đều O(n log n).

### Bảy bài trên cùng một ga

| Bài | Điểm khác |
|---|---|
| [[problems/merge-intervals\|Merge Intervals]] | Bài neo. Sắp theo điểm đầu, nhớ điểm cuối khối đang gộp, kéo bằng `max`; chạm nhau là gộp. |
| [[problems/insert-interval\|Insert Interval]] | Danh sách đã sắp và rời nhau nên không sắp lại: ba đoạn trước, giao, sau, tổng O(n). |
| [[problems/non-overlapping-intervals\|Non-overlapping Intervals]] | Sắp theo điểm cuối, giữ khoảng có `start ≥ lastEnd`; đáp án là n trừ số giữ được. Chạm nhau không tính là chồng. |
| [[problems/meeting-rooms\|Meeting Rooms]] | Chỉ hỏi một người dự hết được không: sắp theo điểm đầu, kiểm từng cặp kề nhau có cuộc sau bắt đầu trước khi cuộc trước kết thúc không. |
| [[problems/meeting-rooms-ii\|Meeting Rooms II]] | Sự kiện +1/−1 sắp theo `(giờ, dấu)`, −1 trước +1 ở cùng giờ; max của số đang mở là số phòng. |
| [[problems/minimum-interval-to-include-each-query\|Minimum Interval to Include Each Query]] | Sắp truy vấn offline theo giá trị và khoảng theo điểm đầu; đẩy khoảng đã mở vào min-heap theo độ dài, bỏ khoảng đã kết thúc trước truy vấn. |
| [[problems/car-pooling\|Car Pooling]] | Meeting Rooms II có trọng số: sự kiện `(from, +p)`, `(to, −p)`, khách xuống trước khách lên. Vị trí chỉ tới 1000 nên khỏi sắp: dùng mảng hiệu rồi cộng dồn. |

Car Pooling là đường quét của Meeting Rooms II, chỉ thay "+1 phòng" bằng "+p khách". Vì vị trí nhỏ và dày, trang bài còn bỏ được bước sắp bằng [[concepts/difference-array|Difference Array]]: ghi `+p`, `−p` vào ô của từng cây số rồi cộng dồn một lượt.

## Ví dụ chạy được

[TypeScript](../code/neetcode-intervals/intervals.ts) · [Python](../code/neetcode-intervals/intervals.py) · [Go](../code/neetcode-intervals/intervals.go) · [Java](../code/neetcode-intervals/intervals.java) · [JavaScript](../code/neetcode-intervals/intervals.js) · [PHP](../code/neetcode-intervals/intervals.php) · [Rust](../code/neetcode-intervals/intervals.rs)

```ts
// Merge Intervals: sắp theo điểm đầu, giữ khoảng đang gộp, kéo điểm cuối bằng max khi giao.
function merge(intervals: number[][]): number[][] {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]) // so sánh số, không phải chuỗi
    const out: number[][] = []
    for (const [s, e] of sorted) {
        const cur = out[out.length - 1]
        if (cur && s <= cur[1]) cur[1] = Math.max(cur[1], e) // giao (chạm cũng tính): kéo dài, max vì có thể nằm gọn bên trong
        else out.push([s, e]) // chỗ hở: khoảng mới, chép ra để không sửa input
    }
    return out
}

// Insert Interval: danh sách đã sắp và rời nhau, nên đi ba đoạn: trước, giao, sau.
function insert(intervals: number[][], newInterval: number[]): number[][] {
    const out: number[][] = []
    let [s, e] = newInterval
    let i = 0
    while (i < intervals.length && intervals[i][1] < s) out.push([...intervals[i++]]) // kết thúc trước khi khoảng mới bắt đầu
    while (i < intervals.length && intervals[i][0] <= e) { // giao với khoảng mới: nuốt vào
        s = Math.min(s, intervals[i][0])
        e = Math.max(e, intervals[i][1])
        i++
    }
    out.push([s, e])
    while (i < intervals.length) out.push([...intervals[i++]]) // phần còn lại nằm hẳn bên phải
    return out
}

// Non-overlapping Intervals: sắp theo điểm cuối, giữ khoảng nào bắt đầu từ điểm cuối vừa giữ trở đi.
function eraseOverlapIntervals(intervals: number[][]): number {
    const sorted = [...intervals].sort((a, b) => a[1] - b[1])
    let kept = 0
    let lastEnd = -Infinity // điểm cuối của khoảng vừa giữ
    for (const [s, e] of sorted) {
        if (s >= lastEnd) { // chỉ chạm nhau thì không tính là chồng
            kept++
            lastEnd = e
        }
    }
    return intervals.length - kept
}

// Meeting Rooms II: sự kiện +1 lúc bắt đầu, −1 lúc kết thúc; ở cùng giờ thì trừ trước cộng sau.
function minMeetingRooms(intervals: number[][]): number {
    const events: [number, number][] = []
    for (const [s, e] of intervals) events.push([s, 1], [e, -1])
    events.sort((a, b) => a[0] - b[0] || a[1] - b[1]) // cùng giờ: −1 đứng trước +1 (họp nửa mở)
    let open = 0
    let best = 0
    for (const [, d] of events) {
        open += d
        best = Math.max(best, open)
    }
    return best
}
```

```python
def merge(intervals):
    """Sắp theo điểm đầu, giữ khoảng đang gộp, kéo điểm cuối bằng max khi giao."""
    out = []
    for s, e in sorted(intervals, key=lambda iv: iv[0]):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)  # giao (chạm cũng tính): kéo dài, max vì có thể nằm gọn bên trong
        else:
            out.append([s, e])  # chỗ hở: khoảng mới, chép ra để không sửa input
    return out


def insert(intervals, new_interval):
    """Danh sách đã sắp và rời nhau, nên đi ba đoạn: trước, giao, sau."""
    out = []
    s, e = new_interval
    i, n = 0, len(intervals)
    while i < n and intervals[i][1] < s:  # kết thúc trước khi khoảng mới bắt đầu
        out.append(list(intervals[i]))
        i += 1
    while i < n and intervals[i][0] <= e:  # giao với khoảng mới: nuốt vào
        s = min(s, intervals[i][0])
        e = max(e, intervals[i][1])
        i += 1
    out.append([s, e])
    out.extend(list(iv) for iv in intervals[i:])  # phần còn lại nằm hẳn bên phải
    return out


def erase_overlap_intervals(intervals):
    """Sắp theo điểm cuối, giữ khoảng nào bắt đầu từ điểm cuối vừa giữ trở đi."""
    kept = 0
    last_end = float("-inf")  # điểm cuối của khoảng vừa giữ
    for s, e in sorted(intervals, key=lambda iv: iv[1]):
        if s >= last_end:  # chỉ chạm nhau thì không tính là chồng
            kept += 1
            last_end = e
    return len(intervals) - kept


def min_meeting_rooms(intervals):
    """Sự kiện +1 lúc bắt đầu, -1 lúc kết thúc; ở cùng giờ thì trừ trước cộng sau."""
    events = []
    for s, e in intervals:
        events += [(s, 1), (e, -1)]
    events.sort()  # tuple so theo giờ rồi theo dấu: -1 đứng trước +1 (họp nửa mở)
    open_ = best = 0
    for _, d in events:
        open_ += d
        best = max(best, open_)
    return best
```

```go
// Merge Intervals: sắp theo điểm đầu, giữ khoảng đang gộp, kéo điểm cuối bằng max khi giao.
func merge(intervals [][]int) [][]int {
	sorted := slices.Clone(intervals)
	slices.SortFunc(sorted, func(a, b []int) int { return cmp.Compare(a[0], b[0]) })
	out := [][]int{}
	for _, iv := range sorted {
		if n := len(out); n > 0 && iv[0] <= out[n-1][1] {
			out[n-1][1] = max(out[n-1][1], iv[1]) // giao (chạm cũng tính): kéo dài, max vì có thể nằm gọn bên trong
		} else {
			out = append(out, []int{iv[0], iv[1]}) // chỗ hở: khoảng mới, chép ra để không sửa input
		}
	}
	return out
}

// Insert Interval: danh sách đã sắp và rời nhau, nên đi ba đoạn: trước, giao, sau.
func insert(intervals [][]int, newInterval []int) [][]int {
	out := [][]int{}
	s, e := newInterval[0], newInterval[1]
	i, n := 0, len(intervals)
	for ; i < n && intervals[i][1] < s; i++ { // kết thúc trước khi khoảng mới bắt đầu
		out = append(out, []int{intervals[i][0], intervals[i][1]})
	}
	for ; i < n && intervals[i][0] <= e; i++ { // giao với khoảng mới: nuốt vào
		s = min(s, intervals[i][0])
		e = max(e, intervals[i][1])
	}
	out = append(out, []int{s, e})
	for ; i < n; i++ { // phần còn lại nằm hẳn bên phải
		out = append(out, []int{intervals[i][0], intervals[i][1]})
	}
	return out
}

// Non-overlapping Intervals: sắp theo điểm cuối, giữ khoảng nào bắt đầu từ điểm cuối vừa giữ trở đi.
func eraseOverlapIntervals(intervals [][]int) int {
	sorted := slices.Clone(intervals)
	slices.SortFunc(sorted, func(a, b []int) int { return cmp.Compare(a[1], b[1]) })
	kept := 0
	lastEnd := math.MinInt // điểm cuối của khoảng vừa giữ
	for _, iv := range sorted {
		if iv[0] >= lastEnd { // chỉ chạm nhau thì không tính là chồng
			kept++
			lastEnd = iv[1]
		}
	}
	return len(intervals) - kept
}

// Meeting Rooms II: sự kiện +1 lúc bắt đầu, −1 lúc kết thúc; ở cùng giờ thì trừ trước cộng sau.
func minMeetingRooms(intervals [][]int) int {
	events := make([][2]int, 0, 2*len(intervals))
	for _, iv := range intervals {
		events = append(events, [2]int{iv[0], 1}, [2]int{iv[1], -1})
	}
	slices.SortFunc(events, func(a, b [2]int) int {
		return cmp.Or(cmp.Compare(a[0], b[0]), cmp.Compare(a[1], b[1])) // cùng giờ: −1 đứng trước +1 (họp nửa mở)
	})
	open, best := 0, 0
	for _, ev := range events {
		open += ev[1]
		best = max(best, open)
	}
	return best
}
```

```java
// Merge Intervals: sắp theo điểm đầu, giữ khoảng đang gộp, kéo điểm cuối bằng max khi giao.
static int[][] merge(int[][] intervals) {
    int[][] sorted = intervals.clone();
    Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
    List<int[]> out = new ArrayList<>();
    for (int[] iv : sorted) {
        int[] cur = out.isEmpty() ? null : out.get(out.size() - 1);
        if (cur != null && iv[0] <= cur[1]) cur[1] = Math.max(cur[1], iv[1]); // giao (chạm cũng tính): kéo dài, max vì có thể nằm gọn bên trong
        else out.add(new int[]{iv[0], iv[1]}); // chỗ hở: khoảng mới, chép ra để không sửa input
    }
    return out.toArray(new int[0][]);
}

// Insert Interval: danh sách đã sắp và rời nhau, nên đi ba đoạn: trước, giao, sau.
static int[][] insert(int[][] intervals, int[] newInterval) {
    List<int[]> out = new ArrayList<>();
    int s = newInterval[0], e = newInterval[1];
    int i = 0, n = intervals.length;
    while (i < n && intervals[i][1] < s) out.add(intervals[i++].clone()); // kết thúc trước khi khoảng mới bắt đầu
    while (i < n && intervals[i][0] <= e) { // giao với khoảng mới: nuốt vào
        s = Math.min(s, intervals[i][0]);
        e = Math.max(e, intervals[i][1]);
        i++;
    }
    out.add(new int[]{s, e});
    while (i < n) out.add(intervals[i++].clone()); // phần còn lại nằm hẳn bên phải
    return out.toArray(new int[0][]);
}

// Non-overlapping Intervals: sắp theo điểm cuối, giữ khoảng nào bắt đầu từ điểm cuối vừa giữ trở đi.
static int eraseOverlapIntervals(int[][] intervals) {
    int[][] sorted = intervals.clone();
    Arrays.sort(sorted, (a, b) -> Integer.compare(a[1], b[1]));
    int kept = 0;
    int lastEnd = Integer.MIN_VALUE; // điểm cuối của khoảng vừa giữ
    for (int[] iv : sorted) {
        if (iv[0] >= lastEnd) { // chỉ chạm nhau thì không tính là chồng
            kept++;
            lastEnd = iv[1];
        }
    }
    return intervals.length - kept;
}

// Meeting Rooms II: sự kiện +1 lúc bắt đầu, −1 lúc kết thúc; ở cùng giờ thì trừ trước cộng sau.
static int minMeetingRooms(int[][] intervals) {
    int[][] events = new int[2 * intervals.length][];
    for (int i = 0; i < intervals.length; i++) {
        events[2 * i] = new int[]{intervals[i][0], 1};
        events[2 * i + 1] = new int[]{intervals[i][1], -1};
    }
    Arrays.sort(events, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1])); // cùng giờ: −1 đứng trước +1 (họp nửa mở)
    int open = 0, best = 0;
    for (int[] ev : events) {
        open += ev[1];
        best = Math.max(best, open);
    }
    return best;
}
```

```js
// Merge Intervals: sắp theo điểm đầu, giữ khoảng đang gộp, kéo điểm cuối bằng max khi giao.
function merge(intervals) {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]) // so sánh số, không phải chuỗi
    const out = []
    for (const [s, e] of sorted) {
        const cur = out[out.length - 1]
        if (cur && s <= cur[1]) cur[1] = Math.max(cur[1], e) // giao (chạm cũng tính): kéo dài, max vì có thể nằm gọn bên trong
        else out.push([s, e]) // chỗ hở: khoảng mới, chép ra để không sửa input
    }
    return out
}

// Insert Interval: danh sách đã sắp và rời nhau, nên đi ba đoạn: trước, giao, sau.
function insert(intervals, newInterval) {
    const out = []
    let [s, e] = newInterval
    let i = 0
    while (i < intervals.length && intervals[i][1] < s) out.push([...intervals[i++]]) // kết thúc trước khi khoảng mới bắt đầu
    while (i < intervals.length && intervals[i][0] <= e) { // giao với khoảng mới: nuốt vào
        s = Math.min(s, intervals[i][0])
        e = Math.max(e, intervals[i][1])
        i++
    }
    out.push([s, e])
    while (i < intervals.length) out.push([...intervals[i++]]) // phần còn lại nằm hẳn bên phải
    return out
}

// Non-overlapping Intervals: sắp theo điểm cuối, giữ khoảng nào bắt đầu từ điểm cuối vừa giữ trở đi.
function eraseOverlapIntervals(intervals) {
    const sorted = [...intervals].sort((a, b) => a[1] - b[1])
    let kept = 0
    let lastEnd = -Infinity // điểm cuối của khoảng vừa giữ
    for (const [s, e] of sorted) {
        if (s >= lastEnd) { // chỉ chạm nhau thì không tính là chồng
            kept++
            lastEnd = e
        }
    }
    return intervals.length - kept
}

// Meeting Rooms II: sự kiện +1 lúc bắt đầu, −1 lúc kết thúc; ở cùng giờ thì trừ trước cộng sau.
function minMeetingRooms(intervals) {
    const events = []
    for (const [s, e] of intervals) events.push([s, 1], [e, -1])
    events.sort((a, b) => a[0] - b[0] || a[1] - b[1]) // cùng giờ: −1 đứng trước +1 (họp nửa mở)
    let open = 0
    let best = 0
    for (const [, d] of events) {
        open += d
        best = Math.max(best, open)
    }
    return best
}
```

```php
// Merge Intervals: sắp theo điểm đầu, giữ khoảng đang gộp, kéo điểm cuối bằng max khi giao.
function merge(array $intervals): array {
    usort($intervals, fn($a, $b) => $a[0] <=> $b[0]); // mảng truyền theo giá trị: input của người gọi không đổi
    $out = [];
    foreach ($intervals as [$s, $e]) {
        $last = count($out) - 1;
        if ($last >= 0 && $s <= $out[$last][1]) $out[$last][1] = max($out[$last][1], $e); // giao (chạm cũng tính): kéo dài, max vì có thể nằm gọn bên trong
        else $out[] = [$s, $e]; // chỗ hở: khoảng mới
    }
    return $out;
}

// Insert Interval: danh sách đã sắp và rời nhau, nên đi ba đoạn: trước, giao, sau.
function insert(array $intervals, array $newInterval): array {
    $out = [];
    [$s, $e] = $newInterval;
    $i = 0;
    $n = count($intervals);
    while ($i < $n && $intervals[$i][1] < $s) $out[] = $intervals[$i++]; // kết thúc trước khi khoảng mới bắt đầu
    while ($i < $n && $intervals[$i][0] <= $e) { // giao với khoảng mới: nuốt vào
        $s = min($s, $intervals[$i][0]);
        $e = max($e, $intervals[$i][1]);
        $i++;
    }
    $out[] = [$s, $e];
    while ($i < $n) $out[] = $intervals[$i++]; // phần còn lại nằm hẳn bên phải
    return $out;
}

// Non-overlapping Intervals: sắp theo điểm cuối, giữ khoảng nào bắt đầu từ điểm cuối vừa giữ trở đi.
function eraseOverlapIntervals(array $intervals): int {
    usort($intervals, fn($a, $b) => $a[1] <=> $b[1]);
    $kept = 0;
    $lastEnd = PHP_INT_MIN; // điểm cuối của khoảng vừa giữ
    foreach ($intervals as [$s, $e]) {
        if ($s >= $lastEnd) { // chỉ chạm nhau thì không tính là chồng
            $kept++;
            $lastEnd = $e;
        }
    }
    return count($intervals) - $kept;
}

// Meeting Rooms II: sự kiện +1 lúc bắt đầu, −1 lúc kết thúc; ở cùng giờ thì trừ trước cộng sau.
function minMeetingRooms(array $intervals): int {
    $events = [];
    foreach ($intervals as [$s, $e]) {
        $events[] = [$s, 1];
        $events[] = [$e, -1];
    }
    usort($events, fn($a, $b) => [$a[0], $a[1]] <=> [$b[0], $b[1]]); // cùng giờ: −1 đứng trước +1 (họp nửa mở)
    $open = 0;
    $best = 0;
    foreach ($events as [, $d]) {
        $open += $d;
        $best = max($best, $open);
    }
    return $best;
}
```

```rust
// Merge Intervals: sắp theo điểm đầu, giữ khoảng đang gộp, kéo điểm cuối bằng max khi giao.
fn merge(intervals: &[[i32; 2]]) -> Vec<[i32; 2]> {
    let mut sorted = intervals.to_vec();
    sorted.sort_by_key(|iv| iv[0]);
    let mut out: Vec<[i32; 2]> = Vec::new();
    for [s, e] in sorted {
        match out.last_mut() {
            Some(cur) if s <= cur[1] => cur[1] = cur[1].max(e), // giao (chạm cũng tính): kéo dài, max vì có thể nằm gọn bên trong
            _ => out.push([s, e]), // chỗ hở: khoảng mới
        }
    }
    out
}

// Insert Interval: danh sách đã sắp và rời nhau, nên đi ba đoạn: trước, giao, sau.
fn insert(intervals: &[[i32; 2]], new_interval: [i32; 2]) -> Vec<[i32; 2]> {
    let mut out = Vec::new();
    let [mut s, mut e] = new_interval;
    let mut i = 0;
    while i < intervals.len() && intervals[i][1] < s {
        out.push(intervals[i]); // kết thúc trước khi khoảng mới bắt đầu
        i += 1;
    }
    while i < intervals.len() && intervals[i][0] <= e {
        // giao với khoảng mới: nuốt vào
        s = s.min(intervals[i][0]);
        e = e.max(intervals[i][1]);
        i += 1;
    }
    out.push([s, e]);
    out.extend_from_slice(&intervals[i..]); // phần còn lại nằm hẳn bên phải
    out
}

// Non-overlapping Intervals: sắp theo điểm cuối, giữ khoảng nào bắt đầu từ điểm cuối vừa giữ trở đi.
fn erase_overlap_intervals(intervals: &[[i32; 2]]) -> i32 {
    let mut sorted = intervals.to_vec();
    sorted.sort_by_key(|iv| iv[1]);
    let mut kept = 0;
    let mut last_end = i32::MIN; // điểm cuối của khoảng vừa giữ
    for [s, e] in sorted {
        if s >= last_end {
            // chỉ chạm nhau thì không tính là chồng
            kept += 1;
            last_end = e;
        }
    }
    intervals.len() as i32 - kept
}

// Meeting Rooms II: sự kiện +1 lúc bắt đầu, −1 lúc kết thúc; ở cùng giờ thì trừ trước cộng sau.
fn min_meeting_rooms(intervals: &[[i32; 2]]) -> i32 {
    let mut events: Vec<(i32, i32)> = Vec::new();
    for &[s, e] in intervals {
        events.push((s, 1));
        events.push((e, -1));
    }
    events.sort(); // tuple so theo giờ rồi theo dấu: −1 đứng trước +1 (họp nửa mở)
    let (mut open, mut best) = (0, 0);
    for (_, d) in events {
        open += d;
        best = best.max(open);
    }
    best
}
```

Các tab trích cả bốn hàm của file. Mỗi file còn chạy 25 ca: sáu cho Merge Intervals (có ca nằm gọn, ca chạm nối tiếp và ca khoảng một điểm), bảy cho Insert Interval (có ca danh sách rỗng, ca chạm hai bên và ca bao hết), sáu cho Non-overlapping Intervals (có ca chỉ chạm, ca trùng hết và ca số âm) và sáu cho Meeting Rooms II (có ca 5 trả phòng cho 5 và ca không có cuộc họp nào). Đáp án mong đợi được tính trước bằng vét cạn độc lập: tô từng điểm trên một lưới nhân đôi tọa độ rồi đọc các đoạn liền (để `[1, 2]` và `[3, 4]` không bị nối), thử mọi tập con khoảng để giữ, và tô màu đồ thị xung đột bằng quay lui với số phòng tăng dần. Ngoài ra, mình chạy một script nháp đối chiếu bản Python và bản JavaScript với các vét cạn đó trên 12 000 input ngẫu nhiên nhỏ (3 000 mỗi bài), và không lệch ca nào.

```text
25/25 ca đúng
```

Chạy bằng `node intervals.ts`, `python3 intervals.py`, `go run intervals.go`, `java intervals.java`, `node intervals.js`, `php intervals.php` hoặc `rustc --edition 2021 -O intervals.rs -o /tmp/intervals && /tmp/intervals`. Cả bảy bản in cùng một dòng trên.

## Hiểu lầm và bẫy hay gặp

- Gộp bằng `cur.end = next.end` thay vì `max`. Với `[1, 10], [2, 3]`, hàm trả `[1, 3]`, làm mất phần `(3, 10]`.
- Trộn quy ước chạm nhau. Merge Intervals gộp `[1, 4]` và `[4, 5]`, nhưng Non-overlapping Intervals coi `[1, 2]` và `[2, 3]` là rời nhau. Viết `s > lastEnd` ở bài 435 thì `[1, 2], [2, 3], [3, 4]` bị bỏ 1 khoảng thay vì 0.
- Sắp theo điểm đầu ở Non-overlapping Intervals rồi giữ khoảng đầu tiên. `[1, 10], [2, 3], [4, 5]` cho 2 thay vì 1. Sắp theo điểm đầu chỉ đúng nếu, khi hai khoảng chồng, mình giữ khoảng có điểm cuối nhỏ hơn.
- Ở Meeting Rooms II, để +1 đi trước −1 ở cùng giờ. `[1, 5], [5, 10]` cho 2 phòng thay vì 1.
- Trong JavaScript và TypeScript, gọi `.sort()` không có hàm so sánh trên mảng các khoảng. Mỗi khoảng bị đổi thành chuỗi như `"10,12"`, nên `[[10, 12], [9, 9], [2, 6]].sort()` ra `[[10, 12], [2, 6], [9, 9]]`. Luôn truyền `(a, b) => a[0] - b[0]`.
- Trong Python và Go, đưa thẳng khoảng của input vào kết quả rồi sửa điểm cuối. `out.append(iv)` (Python) hay `append(out, iv)` (Go) chỉ chép tham chiếu, hay header của slice, nên `out[-1][1] = 6` sửa luôn input: gộp `[[1, 3], [2, 6]]` xong, input của người gọi thành `[[1, 6], [2, 6]]`. Code ở trên chép ra `[s, e]` mới. Trong PHP thì không gặp: mảng được chép theo giá trị khi gán, nên input vẫn là `[[1, 3], [2, 6]]`.
- Trong Java, so sánh bằng `(a, b) -> a[0] - b[0]`. Trong giới hạn của ba đề trên (đầu mút tối đa 10⁵ về trị tuyệt đối) thì phép trừ không tràn, nhưng với đầu mút như 2·10⁹ và −2·10⁹ thì nó tràn `int` và `Arrays.sort` xếp 2·10⁹ đứng trước −2·10⁹. `Integer.compare` không có bẫy này.

## Câu hỏi tự kiểm tra

> [!question]- Sau khi sắp theo điểm đầu, vì sao chỉ cần kiểm `next.start ≤ cur.end` để biết hai khoảng giao?
> Điều kiện đủ là `cur.start ≤ next.end` và `next.start ≤ cur.end`. Đã sắp nên `cur.start ≤ next.start ≤ next.end`, vế đầu luôn đúng, chỉ còn vế sau.

> [!question]- Gộp `[5, 8], [1, 2], [2, 4], [6, 7]` ra gì?
> Sắp: `[1, 2], [2, 4], [5, 8], [6, 7]`. `[2, 4]` chạm 2 nên gộp thành `[1, 4]`; `5 > 4` nên chốt và mở `[5, 8]`; `[6, 7]` nằm gọn, `max` giữ điểm cuối ở 8. Kết quả `[1, 4], [5, 8]`.

> [!question]- Insert Interval: vì sao không cần sắp lại khi thêm khoảng mới?
> Danh sách đã sắp và rời nhau, nên những khoảng giao với khoảng mới nằm liền một đoạn ở giữa. Đi một lượt: chép đoạn trước, nuốt đoạn giao, chép đoạn sau. Tổng O(n).

> [!question]- Vì sao Non-overlapping Intervals sắp theo điểm cuối chứ không theo độ dài?
> Khoảng ngắn nhất vẫn có thể chặn hai khoảng. Với `[1, 4], [3, 6], [5, 9]`, `[3, 6]` ngắn nhất nhưng chồng cả hai khoảng kia, giữ nó thì chỉ giữ được 1; sắp theo điểm cuối giữ `[1, 4]` và `[5, 9]`. Khoảng kết thúc sớm nhất luôn chừa nhiều chỗ nhất cho phần còn lại.

> [!question]- Ở Meeting Rooms II, các cuộc `[1, 3], [3, 5], [2, 4]` cần mấy phòng?
> Sự kiện theo `(giờ, dấu)`: 1 +1, 2 +1, 3 −1, 3 +1, 4 −1, 5 −1. Số đang mở đi 1, 2, 1, 2, 1, 0. Lớn nhất là 2, nên cần 2 phòng.

## Tham khảo

- [Merge Intervals](https://leetcode.com/problems/merge-intervals/) · [Insert Interval](https://leetcode.com/problems/insert-interval/) · [Non-overlapping Intervals](https://leetcode.com/problems/non-overlapping-intervals/) · [Minimum Interval to Include Each Query](https://leetcode.com/problems/minimum-interval-to-include-each-query/), đề gốc và giới hạn đầu vào
- [Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii/), đề gốc (bài premium, mình không đọc được nội dung)
- NeetCode, [Meeting Schedule II](https://github.com/neetcode-gh/leetcode/blob/main/articles/meeting-schedule-ii.md) và [Meeting Schedule](https://github.com/neetcode-gh/leetcode/blob/main/articles/meeting-schedule.md): quy ước cuộc họp kết thúc lúc t trả phòng cho cuộc bắt đầu lúc t, và thứ tự −1 trước +1 khi quét
