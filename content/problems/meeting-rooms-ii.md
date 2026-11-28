---
title: "Meeting Rooms II"
description: "Đếm số phòng họp ít nhất cho một lịch họp bằng cách quét thời gian: cộng một khi có cuộc bắt đầu, trừ một khi có cuộc kết thúc, cùng giờ thì cho kết thúc đi trước, và lấy con số cao nhất từng đạt."
date: 2026-11-28
tags: [algorithms, neetcode, intervals, heap, sorting]
level: intermediate
draft: false
type: problem
lc: 253
sources:
  - https://leetcode.com/problems/meeting-rooms-ii/
---

> [!tldr] Đọc nhanh
> - Số phòng ít nhất bằng số cuộc họp chồng nhau nhiều nhất tại một thời điểm. Lúc đông nhất có k cuộc thì cần ít nhất k phòng, và luôn xếp được bằng đúng k phòng.
> - Cuộc họp là [[concepts/half-open-interval|khoảng nửa mở]] `[start, end)`: cuộc xong lúc 10 và cuộc bắt đầu lúc 10 dùng chung được một phòng.
> - Cách chính là [[concepts/sweep-line|quét thời gian]]: sắp riêng mảng giờ bắt đầu và mảng giờ kết thúc, đi qua giờ bắt đầu, có cuộc đã xong thì lấy lại phòng, không thì mở phòng mới. O(n log n).
> - Cách tương đương: sắp theo giờ bắt đầu, giữ [[concepts/heap|min-heap]] giờ kết thúc của các phòng đang dùng, phòng rảnh sớm nhất nằm ở đỉnh.
> - Bẫy lớn nhất là thứ tự khi cùng giờ: xếp "bắt đầu" trước "kết thúc" thì sai 5.626 trên 11.110 lịch nhỏ mình thử.

> [!info] Bối cảnh
> Đây là bài LeetCode 253 tại [[posts/2026-11-28-neetcode-intervals|ga MISC-05: Khoảng]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Bài này là bài **premium** trên LeetCode: mình không đọc được đề gốc, nên trang này dùng cách phát biểu công khai, quen thuộc của nó (NeetCode gọi bản công khai là "Meeting Schedule II"). Mình hình dung một bãi gửi xe có bảng đếm số xe ở cổng. Bạn chỉ cần biết mảng, sắp xếp và vòng lặp; [[problems/merge-intervals|Merge Intervals]] cùng ga giúp quen với việc sắp khoảng theo đầu trái.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Khoảng nửa mở `[s, e)`: gồm s, không gồm e. Cuộc họp `[9, 10)` đã trả phòng đúng lúc 10.
> - [[concepts/interval-overlap|Chồng khoảng]]: hai cuộc `[a, b)` và `[c, d)` chồng nhau khi `a < d` và `c < b`. Dấu `<` (không phải `<=`) là vì khoảng nửa mở.
> - [[concepts/heap|Heap]] (min-heap): cấu trúc luôn cho phần tử nhỏ nhất ở đỉnh, thêm và lấy ra mất O(log n). Ở đây nó giữ giờ kết thúc, nên đỉnh là phòng sắp trống sớm nhất.
> - Sự kiện: một mốc thời gian kèm +1 (có cuộc bắt đầu) hoặc −1 (có cuộc kết thúc). Cộng dồn theo thời gian ra số cuộc đang diễn ra.
> - [[concepts/greedy-choice|Lựa chọn tham lam]]: cho cuộc họp mới vào phòng rảnh sớm nhất, không bao giờ đổi lại.

## Hình dung trước: bãi gửi xe có bảng đếm ở cổng

Một bãi gửi xe biết trước lịch: mỗi xe vào lúc s và ra lúc e. Chủ bãi muốn kẻ ít chỗ đỗ nhất mà không xe nào phải đứng chờ. Ở cổng có một bảng đếm: xe vào thì cộng một, xe ra thì trừ một. Nếu một xe ra lúc 10 và một xe khác vào lúc 10, bảo vệ cho xe ra trước, nên xe mới vào đúng chỗ vừa trống. Hết ngày, con số cao nhất mà bảng từng chỉ chính là số chỗ cần kẻ.

| Đời thường | Khái niệm |
|---|---|
| Một xe gửi từ giờ vào tới giờ ra | một cuộc họp `[start, end)` |
| Một chỗ đỗ | một phòng họp |
| Xe ra lúc 10, xe khác vào lúc 10 dùng lại chỗ đó | khoảng nửa mở: chạm đầu không tính là chồng |
| Bảng đếm ở cổng | biến `live`, số cuộc đang diễn ra |
| Xe vào cộng một, xe ra trừ một | sự kiện +1 và −1 |
| Cùng giờ thì cho xe ra trước | cùng thời điểm thì kết thúc xếp trước bắt đầu |
| Con số cao nhất bảng từng chỉ | số phòng ít nhất |
| Sổ ghi giờ ra của từng chỗ đang có xe, chỗ trống sớm nhất ở trên cùng | min-heap giờ kết thúc |

Với lịch `[9, 12)`, `[1, 4)`, `[2, 10)`, `[5, 7)`, bảng đếm chạy như sau:

```mermaid
flowchart TB
  A["Giờ 1: xe vào<br/>bảng 1"]
  B["Giờ 2: xe vào<br/>bảng 2"]
  C["Giờ 4: xe ra<br/>bảng 1"]
  D["Giờ 5: xe vào<br/>bảng 2"]
  E["Giờ 7: xe ra<br/>bảng 1"]
  F["Giờ 9: xe vào<br/>bảng 2"]
  G["Giờ 10 và 12: hai xe ra<br/>bảng 0"]
  H["Cao nhất là 2<br/>cần 2 chỗ"]
  A --> B --> C --> D --> E --> F --> G --> H
```

## Vấn đề: ít nhất bao nhiêu phòng họp

Cho một danh sách cuộc họp, mỗi cuộc là một cặp `[start, end]` với `start < end`, hiểu là cuộc họp chiếm phòng từ `start` tới ngay trước `end`. Hãy trả về số phòng ít nhất để mọi cuộc họp đều diễn ra đúng giờ, không cuộc nào phải dời. Một cuộc kết thúc lúc t và một cuộc bắt đầu lúc t được dùng chung một phòng. Danh sách không được sắp sẵn. [Đề gốc LeetCode 253](https://leetcode.com/problems/meeting-rooms-ii/) (premium)

Vì không đọc được đề gốc, mình **giả định** các giới hạn thường gặp cho bài này: 1 ≤ n ≤ 10⁴ và 0 ≤ start < end ≤ 10⁶. Đây là giả định, không phải số mình đọc từ LeetCode. Ví dụ của mình: `[[1, 5], [2, 6], [3, 7]]` cần 3 phòng, vì lúc 3 cả ba cuộc đang diễn ra; còn `[[1, 4], [4, 6]]` cần 1 phòng.

Bài anh em Meeting Rooms (LeetCode 252) chỉ hỏi một phòng có đủ không, tức là có hai cuộc nào chồng nhau không. Bài này hỏi con số.

Lần đầu mình nghĩ cứ gộp các cuộc chồng nhau như Merge Intervals rồi đếm. Hóa ra không được: `[0, 10)` cùng bốn cuộc ngắn `[1, 2)`, `[3, 4)`, `[5, 6)`, `[7, 8)` gộp lại thành một khối, nhưng chỉ cần 2 phòng; còn `[1, 5)`, `[2, 6)`, `[3, 7)` cũng là một khối mà cần 3. Kích thước khối không nói lên số phòng. Cái cần đếm là **độ dày** lớn nhất: bao nhiêu cuộc cùng diễn ra tại một lúc.

## Cơ chế

### Vì sao số phòng bằng độ chồng lớn nhất

Gọi k là số cuộc họp diễn ra cùng lúc nhiều nhất. Cần chứng minh hai chiều.

```mermaid
flowchart TB
  A["Lúc đông nhất t<br/>có k cuộc cùng diễn ra"]
  B["Mỗi cuộc cần phòng riêng<br/>nên cần ít nhất k phòng"]
  C["Xếp theo giờ bắt đầu, cho mỗi cuộc<br/>vào phòng rảnh sớm nhất"]
  D["Chỉ mở phòng mới khi<br/>mọi phòng đều đang bận"]
  E["Lúc đó số cuộc đang diễn ra<br/>bằng số phòng cộng 1"]
  F["Số đó không vượt k<br/>nên tham lam dùng đúng k phòng"]
  A --> B --> C --> D --> E --> F
```

Chiều thứ nhất là cận dưới: tại lúc đông nhất, k cuộc chiếm k phòng khác nhau, không cách xếp nào tránh được. Chiều thứ hai là cách xếp đạt cận dưới: khi cuộc họp mới bắt đầu lúc s mà phòng nào cũng còn người, mỗi phòng đang có một cuộc chứa thời điểm s; cộng cả cuộc mới là (số phòng + 1) cuộc cùng diễn ra lúc s, nên số phòng + 1 ≤ k. Vậy tham lam không bao giờ mở tới phòng thứ k + 1.

Một điều nữa giúp vét cạn: lúc đông nhất luôn rơi vào **giờ bắt đầu** của một cuộc nào đó. Số cuộc đang diễn ra chỉ tăng ở giờ bắt đầu, nên đỉnh của nó đạt được ngay tại một giờ bắt đầu.

### Vét cạn: đếm ở từng giờ bắt đầu

Với mỗi cuộc i, đếm số cuộc j có `start_j ≤ start_i < end_j`, rồi lấy số lớn nhất. Hai vòng lặp lồng nhau: O(n²) thời gian, O(1) bộ nhớ phụ. Với n = 10⁴ (giới hạn giả định) là 10⁸ phép so: tính ra, không đo. Mình giữ nó làm trọng tài trong file chạy.

### Min-heap giờ kết thúc

Đây là cách tham lam ở trên, viết thành code. Sắp cuộc họp theo giờ bắt đầu. Heap giữ giờ kết thúc của mỗi phòng đang dùng. Với cuộc mới `[s, e)`: nếu đỉnh heap (phòng trống sớm nhất) ≤ s thì phòng đó đã trống, lấy nó ra; rồi đẩy e vào. Đáp án là cỡ heap cuối cùng: mỗi cuộc lấy ra tối đa một phần tử và luôn đẩy vào một, nên heap không bao giờ co lại, cỡ cuối cũng là cỡ lớn nhất. Sắp O(n log n), mỗi thao tác heap O(log n), tổng O(n log n) thời gian, O(n) bộ nhớ.

Trích từ file Python:

```python
# Heap: sắp theo giờ bắt đầu, heap giữ giờ kết thúc của các phòng đang dùng; phòng rảnh sớm nhất nằm ở đỉnh
def rooms_heap(meetings):
    ends = []
    for s, e in sorted(meetings):
        if ends and ends[0] <= s:
            heapq.heapreplace(ends, e)  # phòng đó đã trống: dùng lại (pop rồi push trong một lần)
        else:
            heapq.heappush(ends, e)
    return len(ends)  # mỗi cuộc pop tối đa một lần nên heap không bao giờ co lại: cỡ cuối là cỡ lớn nhất
```

Truy vết với lịch ở phần Hình dung trước, đã sắp theo giờ bắt đầu:

| Cuộc | Đỉnh heap | Đỉnh ≤ start? | Heap sau đó | Số phòng |
|---|---|---|---|---|
| [1, 4) | (rỗng) | không | {4} | 1 |
| [2, 10) | 4 | không | {4, 10} | 2 |
| [5, 7) | 4 | có, lấy lại phòng | {7, 10} | 2 |
| [9, 12) | 7 | có, lấy lại phòng | {10, 12} | 2 |

### Quét bằng hai mảng đã sắp (cách chính)

Để ý rằng heap chỉ cần trả lời một câu: "đã có cuộc nào xong trước hoặc đúng lúc s chưa". Câu đó không cần biết cuộc nào thuộc phòng nào. Nên mình tách hẳn giờ bắt đầu và giờ kết thúc thành hai mảng, sắp riêng từng mảng. Đi qua `starts` theo thứ tự; con trỏ `j` chỉ vào giờ kết thúc nhỏ nhất chưa được dùng. Nếu `s >= ends[j]` thì có một phòng vừa trống: `j++`, không mở phòng mới. Ngược lại, `rooms++`.

Vì sao `rooms` ra đúng độ chồng lớn nhất? Sau khi xét giờ bắt đầu thứ i, `rooms = (i + 1) − j`. Mọi `ends[0..j)` đều ≤ s (chúng được dùng ở những giờ bắt đầu ≤ s), nên j không vượt số cuộc đã xong trước s, tức `rooms` ≥ số cuộc đang diễn ra lúc s. Còn `rooms` chỉ tăng khi `ends[j] > s`, lúc đó j bằng đúng số cuộc đã xong, nên `rooms` bằng đúng số cuộc đang diễn ra. Gộp hai điều: `rooms` là số lớn nhất trong các con số đó.

| s | ends[j] | s ≥ ends[j]? | j | rooms |
|---|---|---|---|---|
| 1 | 4 | không | 0 | 1 |
| 2 | 4 | không | 0 | 2 |
| 5 | 4 | có | 1 | 2 |
| 9 | 7 | có | 2 | 2 |

(`starts = [1, 2, 5, 9]`, `ends = [4, 7, 10, 12]`.) Hai lần sắp O(n log n), một lượt quét O(n), bộ nhớ O(n) cho hai mảng.

### Danh sách sự kiện +1/−1

Cách thứ tư là đúng hình ảnh bảng đếm: mỗi cuộc sinh hai sự kiện `(start, +1)` và `(end, −1)`, sắp theo thời gian, cộng dồn và nhớ số lớn nhất. Chỗ phải cẩn thận là **cùng thời điểm**: sự kiện −1 phải đứng trước +1. Ở lịch `[1, 4)`, `[4, 6)`, nếu xếp `(4, +1)` trước `(4, −1)` thì bảng đếm vọt lên 2 dù chỉ cần một phòng.

```mermaid
flowchart TB
  A["Hai sự kiện cùng giờ t?"]
  B["Khác giờ: giờ nhỏ<br/>đi trước"]
  C["Cùng giờ: −1 đi trước +1<br/>vì khoảng nửa mở"]
  D["Cộng dồn, nhớ số lớn nhất"]
  A -->|"không"| B --> D
  A -->|"có"| C --> D
```

Nếu đề dùng khoảng đóng `[start, end]`, hai cuộc chạm nhau ở t thật sự chồng nhau, và thứ tự phải đảo lại: +1 trước −1. Quy ước khoảng quyết định cách xử lý chỗ chạm.

| Cách | Thời gian | Bộ nhớ phụ | Ghi chú |
|---|---|---|---|
| Vét cạn ở từng giờ bắt đầu | O(n²) | O(1) | Trọng tài; 10⁸ phép so khi n = 10⁴ (tính ra) |
| Min-heap giờ kết thúc | O(n log n) | O(n) | Đúng cách tham lam "phòng rảnh sớm nhất" |
| Hai mảng đã sắp, hai con trỏ | O(n log n) | O(n) | Cách chính, ngắn nhất |
| Sự kiện +1/−1 | O(n log n) | O(n) | Cùng giờ thì −1 trước |

### Đo: vét cạn, heap và quét

Mình dựng lịch n = 5.000 cuộc: cuộc thứ i bắt đầu lúc `(i · 7919) mod 100000` và kéo dài `1 + (i · 104729) mod 2000`. Lịch này cần 55 phòng, và cả ba cách đều ra 55. Vét cạn so đúng n² = 25.000.000 cặp. Heap và quét đều là O(n log n); n log₂ n ở đây khoảng 61.000, một ước lượng chứ không phải số đếm. Mỗi ngôn ngữ đo một lần trên máy mình:

| Ngôn ngữ | Vét cạn | Heap | Quét |
|---|---|---|---|
| TypeScript (Node) | 53,0 ms | 3,70 ms | 1,03 ms |
| Python | 420,0 ms | 1,25 ms | 0,71 ms |
| Go | 35,5 ms | 0,90 ms | 0,40 ms |
| Java | 24,3 ms | 5,79 ms | 1,99 ms |
| JavaScript (Node) | 52,4 ms | 3,65 ms | 0,98 ms |
| PHP | 517,6 ms | 3,16 ms | 1,14 ms |
| Rust | 9,8 ms | 0,16 ms | 0,10 ms |

Khoảng cách giữa vét cạn và hai cách kia là khoảng cách giữa n² và n log n. Heap và quét cùng bậc; trong lần đo này quét nhanh hơn ở cả bảy ngôn ngữ, nhưng đó là hằng số của một lần chạy, mình không suy rộng ra.

## Ví dụ chạy được

[TypeScript](../code/neetcode-meeting-rooms-ii/rooms.ts) · [Python](../code/neetcode-meeting-rooms-ii/rooms.py) · [Go](../code/neetcode-meeting-rooms-ii/rooms.go) · [Java](../code/neetcode-meeting-rooms-ii/rooms.java) · [JavaScript](../code/neetcode-meeting-rooms-ii/rooms.js) · [PHP](../code/neetcode-meeting-rooms-ii/rooms.php) · [Rust](../code/neetcode-meeting-rooms-ii/rooms.rs)

```ts
// Cách chính: hai mảng giờ bắt đầu và giờ kết thúc đã sắp, quét bằng hai con trỏ
function minMeetingRooms(meetings: Meeting[]): number {
    const starts = meetings.map((m) => m[0]).sort((x, y) => x - y)
    const ends = meetings.map((m) => m[1]).sort((x, y) => x - y)
    let rooms = 0
    let j = 0 // ends[j] là cuộc họp sớm kết thúc nhất chưa trả phòng
    for (const s of starts) {
        if (s >= ends[j]) j++ // có cuộc đã xong trước hoặc đúng lúc s: lấy lại phòng của nó
        else rooms++ // mọi phòng đều bận: mở thêm một phòng
    }
    return rooms
}
```

```python
# Cách chính: hai mảng giờ bắt đầu và giờ kết thúc đã sắp, quét bằng hai con trỏ
def min_meeting_rooms(meetings):
    starts = sorted(s for s, _ in meetings)
    ends = sorted(e for _, e in meetings)
    rooms = 0
    j = 0  # ends[j] là cuộc họp sớm kết thúc nhất chưa trả phòng
    for s in starts:
        if s >= ends[j]:
            j += 1  # có cuộc đã xong trước hoặc đúng lúc s: lấy lại phòng của nó
        else:
            rooms += 1  # mọi phòng đều bận: mở thêm một phòng
    return rooms
```

```go
// Cách chính: hai mảng giờ bắt đầu và giờ kết thúc đã sắp, quét bằng hai con trỏ
func minMeetingRooms(meetings [][]int) int {
	starts := make([]int, len(meetings))
	ends := make([]int, len(meetings))
	for i, m := range meetings {
		starts[i], ends[i] = m[0], m[1]
	}
	slices.Sort(starts)
	slices.Sort(ends)
	rooms, j := 0, 0 // ends[j] là cuộc họp sớm kết thúc nhất chưa trả phòng
	for _, s := range starts {
		if s >= ends[j] {
			j++ // có cuộc đã xong trước hoặc đúng lúc s: lấy lại phòng của nó
		} else {
			rooms++ // mọi phòng đều bận: mở thêm một phòng
		}
	}
	return rooms
}
```

```java
// Cách chính: hai mảng giờ bắt đầu và giờ kết thúc đã sắp, quét bằng hai con trỏ
static int minMeetingRooms(int[][] meetings) {
    int n = meetings.length;
    int[] starts = new int[n];
    int[] ends = new int[n];
    for (int i = 0; i < n; i++) {
        starts[i] = meetings[i][0];
        ends[i] = meetings[i][1];
    }
    Arrays.sort(starts);
    Arrays.sort(ends);
    int rooms = 0;
    int j = 0; // ends[j] là cuộc họp sớm kết thúc nhất chưa trả phòng
    for (int s : starts) {
        if (s >= ends[j]) j++; // có cuộc đã xong trước hoặc đúng lúc s: lấy lại phòng của nó
        else rooms++; // mọi phòng đều bận: mở thêm một phòng
    }
    return rooms;
}
```

```js
// Cách chính: hai mảng giờ bắt đầu và giờ kết thúc đã sắp, quét bằng hai con trỏ
function minMeetingRooms(meetings) {
    const starts = meetings.map((m) => m[0]).sort((x, y) => x - y)
    const ends = meetings.map((m) => m[1]).sort((x, y) => x - y)
    let rooms = 0
    let j = 0 // ends[j] là cuộc họp sớm kết thúc nhất chưa trả phòng
    for (const s of starts) {
        if (s >= ends[j]) j++ // có cuộc đã xong trước hoặc đúng lúc s: lấy lại phòng của nó
        else rooms++ // mọi phòng đều bận: mở thêm một phòng
    }
    return rooms
}
```

```php
// Cách chính: hai mảng giờ bắt đầu và giờ kết thúc đã sắp, quét bằng hai con trỏ
function minMeetingRooms(array $meetings): int {
    $starts = array_column($meetings, 0);
    $ends = array_column($meetings, 1);
    sort($starts);
    sort($ends);
    $rooms = 0;
    $j = 0; // $ends[$j] là cuộc họp sớm kết thúc nhất chưa trả phòng
    foreach ($starts as $s) {
        if ($s >= $ends[$j]) $j++; // có cuộc đã xong trước hoặc đúng lúc s: lấy lại phòng của nó
        else $rooms++; // mọi phòng đều bận: mở thêm một phòng
    }
    return $rooms;
}
```

```rust
// Cách chính: hai mảng giờ bắt đầu và giờ kết thúc đã sắp, quét bằng hai con trỏ
fn min_meeting_rooms(meetings: &[[i32; 2]]) -> i32 {
    let mut starts: Vec<i32> = meetings.iter().map(|m| m[0]).collect();
    let mut ends: Vec<i32> = meetings.iter().map(|m| m[1]).collect();
    starts.sort_unstable();
    ends.sort_unstable();
    let mut rooms = 0;
    let mut j = 0; // ends[j] là cuộc họp sớm kết thúc nhất chưa trả phòng
    for &s in &starts {
        if s >= ends[j] {
            j += 1; // có cuộc đã xong trước hoặc đúng lúc s: lấy lại phòng của nó
        } else {
            rooms += 1; // mọi phòng đều bận: mở thêm một phòng
        }
    }
    rooms
}
```

Các tab trích cách quét bằng hai mảng. File tải về còn có vét cạn, min-heap (TS và JS tự viết heap; Go dùng `container/heap`, Java `PriorityQueue`, PHP `SplMinHeap`, Rust `BinaryHeap` bọc `Reverse`), danh sách sự kiện, và bản sai xếp +1 trước −1 khi cùng giờ. Vì bài là premium, mình không xem được chữ ký hàm LeetCode cho từng ngôn ngữ, cũng không kiểm được LeetCode có cho Rust ở bài này không: tab Rust là một lời giải độc lập với chữ ký mình tự chọn, không phải bản nộp được ngay.

Tám ca kiểm tra tự dựng gồm một cuộc, hai cuộc chạm đầu nhau, ba cuộc chồng hết, ba cuộc rời nhau, lịch chưa sắp, một cuộc dài bọc bốn cuộc ngắn, ba cuộc trùng hệt nhau, và một chuỗi cuộc nối đuôi chạm nhau. Mỗi ca, cả bốn cách phải ra đúng số mong đợi.

Dòng thứ hai đối chiếu trên mọi danh sách 1 tới 4 cuộc họp lấy từ 10 khoảng `[s, e)` với 0 ≤ s < e ≤ 4: 11.110 lịch, đầy những chỗ cùng giờ. Một lịch tính là đúng khi heap, quét và sự kiện ra đúng số của vét cạn. Dòng thứ ba chạy bản sai trên cùng 11.110 lịch. Dòng cuối là phép đo ở trên (đây là số của TypeScript).

```text
8/8 ca đúng
11110/11110 ca đúng (đối chiếu vét cạn)
Cùng giờ mà xếp bắt đầu trước kết thúc: sai 5626/11110 ca
n = 5000, 55 phòng (khớp): vét cạn 25000000 phép so (53.0 ms), heap 3.70 ms, quét 1.03 ms
```

Cả bảy ngôn ngữ in đúng ba dòng đầu, cùng 55 phòng và 25.000.000 phép so ở dòng cuối; chỉ thời gian khác nhau, như bảng ở phần Cơ chế.

## Hiểu lầm và bẫy hay gặp

- Xếp +1 trước −1 khi cùng giờ. Hai cuộc chạm đầu bị tính là chồng. Dòng thứ ba ở trên: sai 5.626/11.110 lịch, tức khoảng một nửa. Trong cách heap, lỗi này mang dạng `ends[0] < s` thay vì `<=`; mình chạy riêng bản đó trên cùng 11.110 lịch, nó cũng sai đúng 5.626.
- Gộp khoảng rồi đếm số khối, hay lấy cỡ khối lớn nhất. Ví dụ `[0, 10)` bọc bốn cuộc ngắn cho thấy cỡ khối không phải số phòng; cần độ chồng lớn nhất.
- Lo rằng tách `starts` và `ends` thì mất cặp. Không sao: câu hỏi chỉ là "có bao nhiêu cuộc đã xong trước s", không cần biết cuộc nào.
- Trong cách heap, lấy ra **mọi** phòng đã trống bằng `while` rồi trả cỡ heap cuối. Lấy hết thì heap co lại, cỡ cuối không còn là cỡ lớn nhất; phải nhớ max riêng. Mình chạy bản đó ngoài file: `[[1, 5], [2, 6], [3, 7], [10, 11]]` ra 1 thay vì 3, và trên 11.110 lịch nó sai 2.505. Lấy tối đa một phòng mỗi cuộc như file làm thì cỡ cuối chính là đáp án.
- Quên sắp theo giờ bắt đầu trước khi dùng heap. Tham lam "phòng rảnh sớm nhất" chỉ đúng khi cuộc họp đến theo thứ tự thời gian.
- TypeScript, JavaScript: `sort()` không tham số so theo chuỗi. Mình chạy `[10, 9, 2].sort()` ra `[10, 2, 9]`; có `(x, y) => x - y` mới ra `[2, 9, 10]`. Mảng giờ sai thứ tự làm con trỏ `j` đi sai.
- Python: sắp tuple so từng phần tử, nên `(t, -1)` tự đứng trước `(t, 1)`: kết thúc trước, đúng ý. Nhưng nếu mã hóa bắt đầu là `(t, 0)` và kết thúc là `(t, 1)` thì bắt đầu lại đi trước. Mình chạy với `[[1, 4], [4, 6]]`: cách mã hóa đó ra 2 thay vì 1.
- Go: phải gọi `heap.Push(h, x)` và `heap.Pop(h)` của gói `container/heap`. Gọi thẳng `h.Push(x)` chỉ là append, không vun lên. Mình đẩy 9, 5, 2: gọi thẳng thì đỉnh là 9, qua `heap.Push` thì đỉnh là 2.
- Java: comparator `(a, b) -> a[0] - b[0]` tràn số khi hai giá trị xa nhau. Mình chạy với 2.000.000.000 và −2.000.000.000: phép trừ để 2.000.000.000 đứng đầu, `Integer.compare` mới đặt −2.000.000.000 lên đầu. Với giới hạn giả định (giờ ≤ 10⁶) phép trừ chưa tràn, nhưng `Integer.compare` an toàn ở mọi trường hợp.
- PHP: comparator của `usort` trả bool (`$a[0] > $b[0]`) vẫn sắp đúng trên PHP 8.2 của mình nhưng in `Deprecated: usort(): Returning bool from comparison function is deprecated`. Dùng toán tử `<=>`.
- Rust: `BinaryHeap` là max-heap. Mình đẩy 9, 5, 2: `peek()` ra `Some(9)`; bọc `Reverse(x)` mới ra 2. Quên `Reverse` thì đỉnh là phòng trống **muộn** nhất.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao lúc đông nhất luôn rơi vào giờ bắt đầu của một cuộc họp?
> Số cuộc đang diễn ra chỉ tăng khi có cuộc bắt đầu và chỉ giảm khi có cuộc kết thúc. Nên nếu đỉnh xảy ra ở lúc t, lùi về giờ bắt đầu gần nhất trước t thì số đó không nhỏ hơn: không có cuộc nào mới bắt đầu ở giữa.

> [!question]- Lịch `[[1, 3], [3, 5], [2, 4]]` cần mấy phòng? Nếu đề dùng khoảng đóng thì sao?
> Nửa mở: lúc 2 có `[1, 3)` và `[2, 4)`, lúc 3 có `[3, 5)` và `[2, 4)`, nên cần 2. Khoảng đóng: lúc 3 cả ba cuộc cùng diễn ra (`[1, 3]` vẫn còn tới 3), nên cần 3.

> [!question]- Trong cách heap, vì sao trả cỡ heap cuối cùng mà không cần nhớ max?
> Mỗi cuộc luôn đẩy vào một phần tử và lấy ra tối đa một, nên cỡ heap không bao giờ giảm. Cỡ cuối vì vậy là cỡ lớn nhất, đúng bằng số phòng đã mở.

> [!question]- Vì sao cho cuộc mới vào phòng rảnh **sớm nhất** mà không phải phòng bất kỳ đã trống?
> Với đáp án số phòng thì phòng nào đã trống cũng được. Lấy đỉnh min-heap chỉ là cách rẻ nhất để biết có phòng trống hay không: nếu phòng trống sớm nhất còn bận thì mọi phòng đều bận.

## Tham khảo

- [LeetCode 253: Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii/) (premium; mình chỉ đọc được thông tin công khai của bài: độ khó Medium và các thẻ chủ đề, không đọc được đề)
