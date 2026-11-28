---
title: "Meeting Rooms"
description: "Một người có dự hết mọi cuộc họp không, tức là các khoảng có rời nhau hết không: sắp theo điểm đầu rồi chỉ cần so mỗi cuộc với cuộc liền trước, không cần đếm phòng."
date: 2026-11-28
tags: [algorithms, neetcode, intervals]
level: beginner
draft: false
type: problem
lc: 252
sources:
  - https://leetcode.com/problems/meeting-rooms/
  - https://github.com/neetcode-gh/leetcode/blob/main/articles/meeting-schedule.md
---

> [!tldr] Đọc nhanh
> - Câu hỏi chỉ có đúng/sai: một người có dự hết mọi cuộc họp không, tức là có hai cuộc nào [[concepts/interval-overlap|chồng nhau]] không.
> - Cuộc họp là [[concepts/half-open-interval|khoảng nửa mở]] `[start, end)`: cuộc xong lúc 10 và cuộc bắt đầu lúc 10 không tính là đụng giờ.
> - Sắp theo điểm đầu, rồi mỗi cuộc chỉ cần so với **cuộc liền trước**: còn đụng giờ cuộc trước không, không cần so với mọi cuộc đã qua. O(n log n).
> - Đây là trường hợp riêng, chỉ cần biết có vượt 1 hay không, của [[concepts/sweep-line|sweep line]] mà [[problems/meeting-rooms-ii|Meeting Rooms II]] dùng để đếm phòng.
> - Bẫy lớn nhất là `<=` thay cho `<` ở phép so sánh: chạm nhau cũng bị tính là đụng giờ, sai trên 86 trong 11.110 lịch nhỏ mình thử.

> [!info] Bối cảnh
> Đây là bài LeetCode 252 tại [[posts/2026-11-28-neetcode-intervals|ga MISC-05: Khoảng]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**, ngay cạnh [[problems/meeting-rooms-ii|Meeting Rooms II]] (hỏi cần bao nhiêu phòng) trên cùng ga. Bài này là bài **premium** trên LeetCode: mình không đọc được đề gốc. Bạn chỉ cần biết mảng, sắp xếp và vòng lặp; không cần biết Meeting Rooms II trước, dù hai bài cùng một họ.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Khoảng nửa mở `[s, e)`: gồm s, không gồm e. Cuộc họp `[9, 10)` đã xong đúng lúc 10.
> - [[concepts/interval-overlap|Chồng khoảng]]: hai cuộc `[a, b)` và `[c, d)` chồng nhau khi `a < d` và `c < b`.
> - [[concepts/sweep-line|Sweep Line]]: biến mỗi khoảng thành hai sự kiện +1 (bắt đầu) và −1 (kết thúc), quét theo thời gian. [[problems/meeting-rooms-ii|Meeting Rooms II]] dùng nó để đếm số đang mở; bài này chỉ cần biết số đó có bao giờ vượt 1 không.
> - Vét cạn (brute force): so mọi cặp, không bỏ sót nhưng chậm.

## Hình dung trước: lịch của một người duy nhất

Mình chỉ có một người, không có bãi gửi xe nhiều chỗ như ở Meeting Rooms II. Ai đó đưa một xấp giấy hẹn, mỗi giấy ghi giờ đến và giờ về của một cuộc gặp, và hỏi "có đi dự hết được không, hay có cái nào đụng giờ cái khác?". Mình xếp giấy theo giờ đến trước, rồi cầm từng giấy lên: so với giấy ngay trước nó thôi, vì nếu giấy trước không đụng giấy sau nó thì mọi giấy đến sớm hơn cũng chắc chắn không đụng được giấy này nữa (chúng đã "nhường đường" từ bước trước). Thấy đụng ở đâu là dừng luôn, báo "không dự hết được"; hết xấp giấy mà chưa đụng lần nào thì báo "được".

| Đời thường | Khái niệm |
|---|---|
| Một mình, không có nhiều chỗ như bãi gửi xe | Chỉ cần đúng/sai, không đếm phòng |
| Một giấy hẹn ghi giờ đến, giờ về | một cuộc họp `[start, end)` |
| Hai giấy đè giờ nhau | [[concepts/interval-overlap\|chồng khoảng]] |
| Xếp giấy theo giờ đến trước | sắp theo điểm đầu |
| Chỉ cần nhìn giấy ngay trước nó | so với cuộc liền trước, không phải mọi cuộc |
| Giấy mới đến đúng lúc giấy trước về | nửa mở: chạm nhau vẫn kịp |
| Thấy đụng là dừng, báo luôn | trả về `false` ngay khi gặp lần đụng đầu tiên |

```mermaid
flowchart TB
  A["Sắp giấy hẹn<br/>theo giờ đến"]
  B["Giấy kế đến trước<br/>khi giấy trước về?"]
  C["Có: đụng giờ<br/>trả false"]
  D["Còn giấy<br/>chưa xét?"]
  E["Hết giấy<br/>trả true"]
  A --> B
  B -- "có" --> C
  B -- "không" --> D
  D -- "có" --> B
  D -- "không" --> E
```

## Vấn đề: đi dự hết được không

Cho một danh sách cuộc họp, mỗi cuộc là một cặp `[start, end]` với `start < end`. Hỏi một người có thể dự được mọi cuộc họp không, tức là không có hai cuộc nào đụng giờ nhau. Danh sách không được sắp sẵn. Khác với bài anh em [[problems/meeting-rooms-ii|Meeting Rooms II]] (hỏi cần ít nhất bao nhiêu phòng, một con số), bài này chỉ hỏi có/không: độ chồng lớn nhất tại một thời điểm có vượt quá 1 hay không. [Đề gốc LeetCode 252](https://leetcode.com/problems/meeting-rooms/) (premium).

Mình tự tra qua GraphQL công khai của LeetCode (`leetcode.com/graphql`, không cần đăng nhập) và xác nhận bài này `isPaidOnly: true`, độ khó **Easy**, thẻ chủ đề Array/Sorting/Quicksort; trường `codeSnippets` trả về `null` vì bài premium, nên không có cách đọc đề hay chữ ký hàm trực tiếp từ LeetCode. Vì không đọc được giới hạn thật, mình **giả định** giống bài anh em Meeting Rooms II (cùng họ đề): 1 ≤ n ≤ 10⁴ và 0 ≤ start < end ≤ 10⁶. Đây là giả định, không phải số đọc từ LeetCode. Ví dụ của mình: `[[1, 3], [5, 8]]` dự hết được; `[[1, 5], [2, 6]]` thì không, vì lúc 2 cả hai cuộc đang diễn ra.

## Cơ chế

### Vét cạn: so mọi cặp

Cách chắc ăn nhất là so từng cặp cuộc họp: hai cuộc `[a, b)` và `[c, d)` chồng nhau khi `a < d` và `c < b`. Gặp cặp nào chồng là trả `false` ngay; hết mọi cặp mà không chồng thì trả `true`. O(n²) thời gian, O(1) bộ nhớ phụ. Cách này không cần sắp, không quan tâm thứ tự input, nên mình giữ nó làm trọng tài để đối chiếu.

### Cách chính: sắp rồi chỉ so cuộc liền trước

Sắp các cuộc theo điểm đầu. Đi qua danh sách đã sắp, ở mỗi bước chỉ so cuộc hiện tại với cuộc **ngay trước nó**: nếu `start` của cuộc hiện tại nhỏ hơn `end` của cuộc liền trước, hai cuộc đó chồng nhau, trả `false`. Hết danh sách mà không chồng lần nào thì trả `true`.

Vì sao chỉ cần so với cuộc liền trước mà không phải so với mọi cuộc đã qua? Gọi cuộc liền trước là P, cuộc hiện tại là Q. Nếu P không chồng Q (`P.end ≤ Q.start`), thì mọi cuộc R đến trước P trong thứ tự đã sắp cũng có `R.start ≤ P.start`. Nếu R chồng Q thì `R.end > Q.start ≥ P.end`, nghĩa là `R.end > P.end`; kết hợp `R.start ≤ P.start < P.end < R.end` thì R cũng chồng P — nhưng bước trước đó đã kiểm P với R (hoặc với cuộc đứng giữa R và P) rồi, nên nếu thuật toán đã đi qua P mà không trả `false`, R không thể chồng P, nên cũng không thể chồng Q. Tóm lại: một khi cặp liền kề an toàn, mọi cặp xa hơn phía trước cũng an toàn với mọi cuộc phía sau. Đây đúng là ý của NeetCode trong bài viết công khai cho bài này: sắp theo điểm đầu rồi chỉ cần so cặp liền kề.

Đây cũng là trường hợp riêng của [[concepts/sweep-line|sweep line]] mà [[problems/meeting-rooms-ii|Meeting Rooms II]] dùng để đếm số phòng: thay vì cộng dồn sự kiện +1/−1 để biết số đang mở nhiều nhất là bao nhiêu, ở đây chỉ cần biết số đang mở có bao giờ vượt 1 hay không, và việc đó lộ ra ngay từ cặp liền kề đầu tiên bị chồng, không cần quét hết rồi mới biết.

| Cuộc (đã sắp) | So với cuộc liền trước | Chồng? |
|---|---|---|
| [1, 4) | (không có) | — |
| [2, 10) | `start` 2 < `end` trước 4 | có → dừng, trả `false` |

(Lịch `[9, 12), [1, 4), [2, 10), [5, 7)` — đúng lịch ga dùng cho Meeting Rooms II ở trên, nơi nó cần 2 phòng. Ở đây chỉ cần phát hiện đã chồng chưa, nên dừng ngay khi thấy cặp đầu tiên, không cần quét tiếp hai cuộc còn lại.)

| Cuộc (đã sắp) | So với cuộc liền trước | Chồng? |
|---|---|---|
| [1, 2) | (không có) | — |
| [2, 3) | 2 < 2? không | không |
| [3, 4) | 3 < 3? không | không |
| [4, 5) | 4 < 4? không | không |

(Chuỗi cuộc chạm đầu nhau: không cuộc nào chồng, trả `true`.)

| Cách | Thời gian | Bộ nhớ phụ | Ghi chú |
|---|---|---|---|
| Vét cạn mọi cặp | O(n²) | O(1) | Trọng tài; không cần sắp |
| Sắp rồi so cuộc liền trước | O(n log n) | O(n) cho bản sắp | Cách chính |

## Ví dụ chạy được

[TypeScript](../code/neetcode-meeting-rooms/rooms.ts) · [Python](../code/neetcode-meeting-rooms/rooms.py) · [Go](../code/neetcode-meeting-rooms/rooms.go) · [Java](../code/neetcode-meeting-rooms/rooms.java) · [JavaScript](../code/neetcode-meeting-rooms/rooms.js) · [PHP](../code/neetcode-meeting-rooms/rooms.php) · [Rust](../code/neetcode-meeting-rooms/rooms.rs)

```ts
// Cách chính: sắp theo điểm đầu, mỗi cuộc chỉ cần so với cuộc liền trước trong thứ tự đã sắp
function canAttendMeetings(meetings: Meeting[]): boolean {
    const sorted = [...meetings].sort((a, b) => a[0] - b[0])
    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i][0] < sorted[i - 1][1]) return false // bắt đầu trước khi cuộc liền trước kết thúc: chồng
    }
    return true
}
```

```python
# Cách chính: sắp theo điểm đầu, mỗi cuộc chỉ cần so với cuộc liền trước trong thứ tự đã sắp
def can_attend_meetings(meetings):
    sorted_m = sorted(meetings)
    for i in range(1, len(sorted_m)):
        if sorted_m[i][0] < sorted_m[i - 1][1]:
            return False  # bắt đầu trước khi cuộc liền trước kết thúc: chồng
    return True
```

```go
// Cách chính: sắp theo điểm đầu, mỗi cuộc chỉ cần so với cuộc liền trước trong thứ tự đã sắp
func canAttendMeetings(meetings [][]int) bool {
	sorted := slices.Clone(meetings)
	slices.SortFunc(sorted, func(a, b []int) int { return a[0] - b[0] })
	for i := 1; i < len(sorted); i++ {
		if sorted[i][0] < sorted[i-1][1] {
			return false // bắt đầu trước khi cuộc liền trước kết thúc: chồng
		}
	}
	return true
}
```

```java
// Cách chính: sắp theo điểm đầu, mỗi cuộc chỉ cần so với cuộc liền trước trong thứ tự đã sắp
static boolean canAttendMeetings(int[][] meetings) {
    int[][] sorted = meetings.clone();
    Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
    for (int i = 1; i < sorted.length; i++) {
        if (sorted[i][0] < sorted[i - 1][1]) return false; // bắt đầu trước khi cuộc liền trước kết thúc: chồng
    }
    return true;
}
```

```js
// Cách chính: sắp theo điểm đầu, mỗi cuộc chỉ cần so với cuộc liền trước trong thứ tự đã sắp
function canAttendMeetings(meetings) {
    const sorted = [...meetings].sort((a, b) => a[0] - b[0])
    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i][0] < sorted[i - 1][1]) return false // bắt đầu trước khi cuộc liền trước kết thúc: chồng
    }
    return true
}
```

```php
// Cách chính: sắp theo điểm đầu, mỗi cuộc chỉ cần so với cuộc liền trước trong thứ tự đã sắp
function canAttendMeetings(array $meetings): bool {
    usort($meetings, fn($a, $b) => $a[0] <=> $b[0]);
    for ($i = 1; $i < count($meetings); $i++) {
        if ($meetings[$i][0] < $meetings[$i - 1][1]) return false; // bắt đầu trước khi cuộc liền trước kết thúc: chồng
    }
    return true;
}
```

```rust
// Cách chính: sắp theo điểm đầu, mỗi cuộc chỉ cần so với cuộc liền trước trong thứ tự đã sắp
fn can_attend_meetings(meetings: &[[i32; 2]]) -> bool {
    let mut sorted = meetings.to_vec();
    sorted.sort_by_key(|iv| iv[0]);
    for i in 1..sorted.len() {
        if sorted[i][0] < sorted[i - 1][1] {
            return false; // bắt đầu trước khi cuộc liền trước kết thúc: chồng
        }
    }
    true
}
```

Các tab trích cách chính. File tải về còn có vét cạn (trọng tài) và bản sai dùng `<=` thay cho `<`. Bài là premium nên mình không xem được chữ ký hàm LeetCode cho từng ngôn ngữ; bài viết công khai của NeetCode cho bài này (xem Tham khảo) có liệt kê một chữ ký Rust dùng `struct Interval` riêng, nhưng vì không tra được `codeSnippets` thật trên LeetCode (premium, trả về `null`), mình không chắc đó đúng là chữ ký LeetCode dùng cho bài 252: tab Rust ở đây dùng dạng mảng cặp `&[[i32; 2]]` cho đồng bộ với các bài khác cùng ga, không phải bản nộp được ngay.

Tám ca kiểm tra tự dựng gồm một cuộc, hai cuộc chạm đầu nhau, ba cuộc chồng hết, ba cuộc rời nhau, lịch chưa sắp, một cuộc dài bọc hai cuộc ngắn, ba cuộc trùng hệt nhau, và một chuỗi cuộc nối đuôi chạm nhau. Mỗi ca, cả vét cạn và cách chính phải ra đúng kết quả mong đợi.

Dòng thứ hai đối chiếu trên mọi danh sách 1 tới 4 cuộc họp lấy từ 10 khoảng `[s, e)` với 0 ≤ s < e ≤ 4: 11.110 lịch, đầy những chỗ cùng giờ. Một lịch tính là đúng khi cách chính ra đúng kết quả của vét cạn. Dòng cuối chạy bản sai dùng `<=` trên cùng 11.110 lịch.

```text
8/8 ca đúng
11110/11110 ca đúng (đối chiếu vét cạn)
Chạm nhau mà tính là chồng (dùng <= thay vì <): sai 86/11110 ca
```

Cả bảy ngôn ngữ in đúng ba dòng này.

## Hiểu lầm và bẫy hay gặp

- Dùng `<=` thay cho `<` khi so `start` của cuộc hiện tại với `end` của cuộc liền trước. Hai cuộc chạm đầu bị tính là đụng giờ. Dòng cuối ở trên: sai 86/11.110 lịch.
- Quên sắp theo điểm đầu trước, chỉ so các cuộc theo đúng thứ tự trong input. Mình chạy riêng kiểm tra này trên cùng 11.110 lịch: sai 73/11.110 ca. Lịch chưa sắp như `[[9, 12], [1, 4], [2, 10], [5, 7]]` (ca thứ năm trong tám ca) lộ ngay: so `[1, 4]` với `[9, 12]` liền trước nó trong input không phát hiện gì, trong khi thật ra `[2, 10]` chồng cả hai.
- TypeScript, JavaScript: gọi `.sort()` không có hàm so sánh trên mảng các khoảng. Mình chạy `[[10, 12], [9, 9], [2, 6]].sort()` ra `[[10, 12], [2, 6], [9, 9]]`, vì mỗi khoảng bị đổi thành chuỗi trước khi so. Luôn truyền `(a, b) => a[0] - b[0]`.
- Go: sắp thẳng vào slice của người gọi mà không `slices.Clone` trước. Mình chạy `sorted := input` (không copy) rồi `slices.SortFunc(sorted, ...)`: `input` ở ngoài cũng bị sắp lại luôn, vì `sorted` và `input` dùng chung mảng nền. File ở trên luôn `slices.Clone` trước khi sắp.
- Java: so sánh bằng `(a, b) -> a[0] - b[0]`. Mình chạy với 2.000.000.000 và −2.000.000.000: phép trừ xếp 2.000.000.000 lên trước, chỉ `Integer.compare` mới xếp −2.000.000.000 lên trước. Với giới hạn giả định (giờ ≤ 10⁶) phép trừ chưa tràn, nhưng `Integer.compare` an toàn ở mọi trường hợp.
- PHP: comparator của `usort` trả bool (`$a[0] > $b[0]`) vẫn sắp đúng nhưng in `Deprecated: usort(): Returning bool from comparison function is deprecated` khi bật báo lỗi đầy đủ (`error_reporting` gồm `E_DEPRECATED`); mình bật thử và thấy dòng đó. Dùng toán tử `<=>` như file ở trên để tránh.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao sau khi sắp theo điểm đầu, chỉ cần so mỗi cuộc với cuộc liền trước mà không phải với mọi cuộc đã qua?
> Nếu cuộc liền trước P không chồng cuộc hiện tại Q, thì `P.end ≤ Q.start`. Mọi cuộc R đến trước P trong thứ tự đã sắp có `R.start ≤ P.start`; nếu R chồng Q thì buộc `R.end > Q.start ≥ P.end`, nghĩa là R cũng chồng P — nhưng bước trước đã xác nhận không có chồng nào tính đến P. Nên một khi cặp liền kề an toàn, mọi cuộc trước đó cũng an toàn với Q.

> [!question]- Lịch `[9, 12), [1, 4), [2, 10), [5, 7)` — đúng lịch mà ga dùng cho Meeting Rooms II — có dự hết được không? Thuật toán dừng ở đâu?
> Sắp lại: `[1, 4), [2, 10), [5, 7), [9, 12)`. Ngay bước thứ hai, `[2, 10)` bắt đầu lúc 2, trước khi `[1, 4)` kết thúc lúc 4, nên chồng. Trả `false` ngay, không cần xét `[5, 7)` và `[9, 12)`. (Ở Meeting Rooms II, lịch này cần 2 phòng — hễ con số đó lớn hơn 1 là đủ nói một người không dự hết được.)

> [!question]- Nếu đổi `<` thành `<=` ở phép so sánh, ca kiểm tra nào trong tám ca tự dựng sẽ đổi kết quả?
> Ca `[[1, 4], [4, 6]]`: hai cuộc chạm đúng lúc 4. Với `<` thì `4 < 4` sai, không chồng, trả `true` (đúng). Với `<=` thì `4 <= 4` đúng, bị tính là chồng, trả `false` (sai).

> [!question]- Vì sao Meeting Rooms chỉ cần trả đúng/sai mà Meeting Rooms II phải đếm?
> Cả hai cùng dựa trên một sự thật: số cuộc chồng nhau tại một thời điểm, nhìn qua [[concepts/sweep-line|sweep line]] +1/−1. Meeting Rooms chỉ hỏi số đó có bao giờ vượt 1 không, nên có thể dừng ngay khi thấy cặp liền kề đầu tiên chồng. Meeting Rooms II hỏi số đó lớn nhất là bao nhiêu, nên phải quét hết và giữ giá trị lớn nhất, không dừng sớm được.

## Tham khảo

- [LeetCode 252: Meeting Rooms](https://leetcode.com/problems/meeting-rooms/) (premium; trang HTML trả 403 khi mình tải, nên mình tra qua GraphQL công khai của LeetCode và chỉ xác nhận được `isPaidOnly: true`, độ khó Easy và các thẻ chủ đề, không đọc được đề)
- NeetCode, [Meeting Schedule](https://github.com/neetcode-gh/leetcode/blob/main/articles/meeting-schedule.md): bản phát biểu công khai của bài, cách vét cạn và cách sắp rồi so cặp liền kề, và chữ ký hàm theo từng ngôn ngữ (gồm một bản Rust dùng `struct Interval`)
