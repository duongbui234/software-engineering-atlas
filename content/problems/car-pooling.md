---
title: "Car Pooling"
description: "Một xe chạy một chiều, nhiều nhóm khách lên xuống ở các cây số khác nhau: biến mỗi chuyến thành hai sự kiện +p, −p rồi cộng dồn, và chỉ cần một lần tổng dồn vượt sức chứa là trả false."
date: 2026-12-08
tags: [algorithms, neetcode, intervals, prefix-sum]
type: problem
lc: 1094
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/car-pooling/
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  - https://docs.python.org/3/howto/sorting.html
---

> [!tldr] Đọc nhanh
> - Mỗi chuyến `[p, from, to]` là một khoảng nửa mở `[from, to)`: nhóm p khách ngồi trên xe từ cây số `from` tới **trước** cây số `to`. Câu hỏi chỉ là: có lúc nào tổng khách đang ngồi vượt `capacity` không?
> - Đó là bài đếm chồng nhau của [[posts/2026-11-28-neetcode-intervals|ga MISC-05]] với trọng số: mỗi chuyến thành hai sự kiện `(from, +p)` và `(to, −p)`, sắp theo vị trí rồi cộng dồn. Ở cùng một vị trí, khách **xuống trước, lên sau**.
> - Vị trí chỉ từ 0 tới 1000, nên khỏi sắp: ghi `+p` vào ô `from`, `−p` vào ô `to` của một **mảng hiệu**, rồi cộng dồn từ trái sang. O(n + 1001) thời gian, O(1001) bộ nhớ.
> - Vét cạn từng cây số đúng nhưng tốn O(n · 1000). Với 1000 chuyến, nó mất khoảng 30 ms, đường quét khoảng 0,5 ms, mảng hiệu khoảng 0,1 ms.

> [!info] Bối cảnh
> Đây là bài LeetCode 1094, thuộc [[posts/2026-11-28-neetcode-intervals|ga MISC-05: Khoảng]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Bài neo của ga gộp các khoảng chồng nhau. Bài này không gộp, chỉ đếm xem tại mỗi điểm có bao nhiêu "khách" đang nằm trong các khoảng. Bạn chỉ cần biết mảng, vòng lặp và sắp xếp với hàm so sánh tự viết.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/half-open-interval|Khoảng nửa mở]] `[from, to)` gồm `from` nhưng không gồm `to`. Khách xuống ở `to` nên không còn chiếm chỗ ở cây số đó.
> - [[concepts/sweep-line|Sweep Line]] (đường quét) là biến mỗi khoảng thành hai sự kiện, cộng lúc vào, trừ lúc ra, rồi đi qua các sự kiện theo thứ tự với một biến đếm.
> - [[concepts/difference-array|Difference Array]] (mảng hiệu) là mảng chỉ ghi **chỗ thay đổi**: `+p` ở đầu đoạn, `−p` ngay sau cuối đoạn. Cộng dồn nó thì ra giá trị ở từng vị trí.
> - [[concepts/prefix-sum|Prefix Sum]] (tổng tiền tố) là phép cộng dồn từ trái sang. Mảng hiệu và tổng tiền tố là hai chiều của cùng một phép.
> - **Sức chứa** (`capacity`) là số ghế trống của xe lúc xuất phát.

## Hình dung trước: cuốn sổ của tài xế xe đưa đón

Một tài xế chạy xe đưa đón dọc một con đường thẳng, chỉ đi về một hướng. Sáng ra, tài xế nhận một xấp phiếu đặt chỗ: "nhóm 3 người, lên ở cây số 2, xuống ở cây số 7". Tài xế không cần biết ai ngồi cạnh ai. Tài xế chỉ cần biết ở đoạn đường nào xe đông nhất, để xem có đủ ghế không.

Cách khéo nhất là mở một cuốn sổ, mỗi trang là một cây số. Mỗi phiếu chỉ ghi hai dòng: trang `from` ghi "+3 lên", trang `to` ghi "−3 xuống". Rồi tài xế lật sổ từ trang đầu, cộng dồn các dòng. Con số đang cộng dồn chính là số khách đang ngồi trên xe. Chỗ hay sai: nhóm xuống ở cây số 5 và nhóm lên ở cây số 5 không cùng ngồi trên xe. Khách cũ phải xuống trước thì khách mới mới lên.

| Đời thường | Khái niệm |
|---|---|
| Một phiếu đặt chỗ | Một chuyến `[p, from, to]` |
| Nhóm ngồi trên xe từ `from` tới trước `to` | [[concepts/half-open-interval\|Khoảng nửa mở]] `[from, to)` |
| Số ghế của xe | `capacity` |
| Một trang sổ cho mỗi cây số | Mảng `diff[0..1000]` |
| Ghi "+p lên" và "−p xuống" | [[concepts/difference-array\|Difference Array]] |
| Lật sổ và cộng dồn | [[concepts/prefix-sum\|Prefix Sum]] |
| Khách xuống trước, khách lên sau ở cùng cây số | Sắp `−p` trước `+p` khi cùng vị trí |
| Số cộng dồn vượt số ghế | Trả `false` |

```mermaid
flowchart TB
  A["Mỗi phiếu ghi<br/>+p ở trang from<br/>−p ở trang to"]
  B["Lật sổ từ<br/>cây số 0"]
  C["Cộng dồn:<br/>số khách đang ngồi"]
  D["Vượt số ghế?"]
  E["Trả false"]
  F["Lật trang kế;<br/>hết sổ thì trả true"]
  A --> B --> C --> D
  D -- "có" --> E
  D -- "không" --> F
```

## Vấn đề: có lúc nào xe quá tải không?

Xe có `capacity` ghế, chạy về một hướng (không quay đầu). Có n chuyến, 1 ≤ n ≤ 1000. Chuyến thứ i là `[p, from, to]`: p khách (1 ≤ p ≤ 100) lên ở cây số `from` và xuống ở cây số `to`, với 0 ≤ from < to ≤ 1000. Sức chứa từ 1 tới 10⁵. Trả `true` nếu chở được hết mọi chuyến mà không lúc nào số khách vượt `capacity`. [Đề gốc LeetCode 1094](https://leetcode.com/problems/car-pooling/)

Với `[[2, 1, 5], [3, 5, 7]]` và 3 ghế, đáp án là `true`. Nhóm 2 xuống ở cây số 5 đúng lúc nhóm 3 lên, nên xe chưa bao giờ chở quá 3 người. Với `[[2, 1, 5], [3, 4, 7]]` và 4 ghế thì `false`: từ cây số 4 tới 5, xe chở 5 người.

Mình từng nghĩ phải so từng cặp chuyến xem có chồng nhau không. Nhưng ba chuyến có thể đôi một chồng nhau mà không cùng lúc chồng cả ba, nên so cặp chưa trả lời được "đông nhất là bao nhiêu". Thứ cần đếm là **tổng khách tại từng điểm**, không phải từng cặp chuyến.

## Cơ chế

### Cách 1: vét cạn từng cây số

Ở mỗi cây số `km` từ 0 tới điểm xa nhất, cộng p của mọi chuyến có `from ≤ km < to`. Vượt sức chứa thì trả `false`. Chỉ cần xét điểm nguyên, vì số khách chỉ đổi ở các cây số nguyên `from` và `to`.

Thời gian O(n · L), với L là điểm xa nhất (tới 1000), nên tới khoảng 10⁶ phép so. Bộ nhớ O(1). Đúng, và với giới hạn của đề vẫn qua, nhưng phụ thuộc vào L: nếu đường dài 10⁹ cây số thì không dùng được.

### Cách 2: đường quét trên sự kiện

Đây là [[concepts/sweep-line|Sweep Line]] của bài Meeting Rooms II, chỉ thêm trọng số. Mỗi chuyến cho hai sự kiện `(from, +p)` và `(to, −p)`. Sắp 2n sự kiện theo cặp `(vị trí, thay đổi)` rồi cộng dồn. Tổng dồn vượt `capacity` ở sự kiện nào thì trả `false`.

Khóa phụ `thay đổi` quyết định ở cùng vị trí: `−p < +p` nên sự kiện xuống đi trước. Không có khóa phụ đó, ca `[[2, 1, 5], [3, 5, 7]]` với 3 ghế có thể cộng `+3` trước `−2` và chạm 5 trong một khoảnh khắc không có thật. Kiểm tra sau **mỗi** sự kiện là an toàn, vì các sự kiện xuống ở cùng vị trí đã được trừ hết trước khi sự kiện lên đầu tiên được cộng.

Thời gian O(n log n) cho bước sắp, bộ nhớ O(n) cho danh sách sự kiện. Cách này không phụ thuộc độ dài đường.

### Cách 3: mảng hiệu, khỏi sắp

Vị trí là số nguyên từ 0 tới 1000, nên mỗi vị trí có sẵn một ô. Đó là [[concepts/difference-array|Difference Array]]:

1. `diff = [0] * 1001`.
2. Với mỗi chuyến: `diff[from] += p`, `diff[to] −= p`.
3. Cộng dồn từ trái sang: `load += diff[km]`. Nếu `load > capacity` thì trả `false`.

Vì sao cộng dồn ra đúng số khách? Một chuyến góp `+p` vào mọi tổng dồn từ ô `from` trở đi, và `−p` vào mọi tổng dồn từ ô `to` trở đi. Hai phần bù nhau từ `to`, nên chuyến đó chỉ góp p vào các ô `from ≤ km < to`, đúng khoảng nửa mở. Cộng nhiều chuyến vào cùng một ô thì tự gộp luôn trường hợp "xuống trước, lên sau": ở ô 5 của ví dụ, `diff[5] = −2 + 3 = +1`, không có khoảnh khắc nào chở 5 người.

Thời gian O(n + 1001), bộ nhớ O(1001). Đây là cách nhanh nhất với đề này.

```mermaid
flowchart TB
  T["Chuyến [2,1,5] và [3,4,7]<br/>sức chứa 4"]
  D["diff[1] = +2, diff[4] = +3<br/>diff[5] = −2, diff[7] = −3"]
  K1["km 1..3: tổng dồn 2"]
  K4["km 4: tổng dồn 2 + 3 = 5"]
  X["5 > 4: trả false"]
  T --> D --> K1 --> K4 --> X
```

| Cách | Thời gian | Bộ nhớ phụ | Phụ thuộc độ dài đường? |
|---|---|---|---|
| Vét cạn từng cây số | O(n · L) | O(1) | có |
| Đường quét | O(n log n) | O(n) | không |
| Mảng hiệu | O(n + L) | O(L) | có |

Đường quét hợp khi vị trí lớn hoặc thưa (tọa độ tới 10⁹), mảng hiệu hợp khi vị trí nhỏ và dày như ở đây. Một cách nữa là [[concepts/heap|heap]] nhỏ nhất theo `to`: sắp chuyến theo `from`, trước khi cho chuyến mới lên thì bỏ ra mọi chuyến có `to ≤ from`. Nó cũng O(n log n) và cho cùng đáp án.

### Đo: ba cách ở giới hạn của đề

Đoạn đo cuối `solution.ts`, Node 24, 1000 chuyến mỗi chuyến chạy gần hết quãng 0..1000 và sức chứa đủ lớn để không cách nào dừng sớm. Trung bình 20 lần chạy:

| Cách | Thời gian mỗi lần |
|---|---|
| Vét cạn từng cây số | khoảng 30 ms |
| Đường quét | khoảng 0,5 ms |
| Mảng hiệu | khoảng 0,1 ms |

Vét cạn làm khoảng 10⁶ phép so nên chậm hơn đường quét chừng 60 lần. Mảng hiệu nhanh hơn đường quét chừng 5 lần vì nó không sắp và chỉ đi một mảng 1001 ô.

## Ví dụ chạy được

[TypeScript](../code/neetcode-car-pooling/solution.ts) · [Python](../code/neetcode-car-pooling/solution.py) · [Go](../code/neetcode-car-pooling/solution.go) · [Java](../code/neetcode-car-pooling/solution.java) · [JavaScript](../code/neetcode-car-pooling/solution.js) · [PHP](../code/neetcode-car-pooling/solution.php) · [Rust](../code/neetcode-car-pooling/solution.rs)

```ts
// Cách 1: vét cạn. Ở mỗi cây số từ 0 tới điểm xa nhất, cộng số khách của mọi chuyến
// đang ngồi trên xe (from ≤ km < to). Khách xuống ở `to` nên không tính ở cây số đó.
function carPoolingBrute(trips: number[][], capacity: number): boolean {
    let far = 0
    for (const [, , to] of trips) far = Math.max(far, to)
    for (let km = 0; km < far; km++) {
        let load = 0
        for (const [p, from, to] of trips) {
            if (from <= km && km < to) load += p
        }
        if (load > capacity) return false
    }
    return true
}

// Cách 2: đường quét. Mỗi chuyến thành hai sự kiện (from, +p) và (to, −p),
// sắp theo (vị trí, thay đổi) để ở cùng vị trí khách xuống trước, khách lên sau.
function carPoolingSweep(trips: number[][], capacity: number): boolean {
    const events: [number, number][] = []
    for (const [p, from, to] of trips) {
        events.push([from, p])
        events.push([to, -p])
    }
    events.sort((a, b) => a[0] - b[0] || a[1] - b[1])
    let load = 0
    for (const [, delta] of events) {
        load += delta
        if (load > capacity) return false
    }
    return true
}

// Cách 3: mảng hiệu. Vị trí chỉ từ 0 tới 1000, nên ghi +p ở from, −p ở to,
// rồi cộng dồn từ trái sang: tổng dồn ở km chính là số khách đang ngồi.
function carPooling(trips: number[][], capacity: number): boolean {
    const diff = new Array<number>(1001).fill(0)
    for (const [p, from, to] of trips) {
        diff[from] += p
        diff[to] -= p
    }
    let load = 0
    for (const d of diff) {
        load += d
        if (load > capacity) return false
    }
    return true
}
```

```python
# Cách 1: vét cạn. Ở mỗi cây số từ 0 tới điểm xa nhất, cộng số khách của mọi chuyến
# đang ngồi trên xe (from ≤ km < to). Khách xuống ở `to` nên không tính ở cây số đó.
def car_pooling_brute(trips: list[list[int]], capacity: int) -> bool:
    far = max(to for _, _, to in trips)
    for km in range(far):
        load = sum(p for p, frm, to in trips if frm <= km < to)
        if load > capacity:
            return False
    return True


# Cách 2: đường quét. Mỗi chuyến thành hai sự kiện (from, +p) và (to, −p),
# sắp theo (vị trí, thay đổi) để ở cùng vị trí khách xuống trước, khách lên sau.
def car_pooling_sweep(trips: list[list[int]], capacity: int) -> bool:
    events = []
    for p, frm, to in trips:
        events.append((frm, p))
        events.append((to, -p))
    events.sort()  # tuple so theo phần tử đầu, bằng nhau thì so phần tử sau: −p < +p
    load = 0
    for _, delta in events:
        load += delta
        if load > capacity:
            return False
    return True


# Cách 3: mảng hiệu. Vị trí chỉ từ 0 tới 1000, nên ghi +p ở from, −p ở to,
# rồi cộng dồn từ trái sang: tổng dồn ở km chính là số khách đang ngồi.
def car_pooling(trips: list[list[int]], capacity: int) -> bool:
    diff = [0] * 1001
    for p, frm, to in trips:  # `from` là từ khóa của Python, phải đặt tên khác
        diff[frm] += p
        diff[to] -= p
    load = 0
    for d in diff:
        load += d
        if load > capacity:
            return False
    return True
```

```go
// Cách 1: vét cạn. Ở mỗi cây số từ 0 tới điểm xa nhất, cộng số khách của mọi chuyến
// đang ngồi trên xe (from ≤ km < to). Khách xuống ở `to` nên không tính ở cây số đó.
func carPoolingBrute(trips [][]int, capacity int) bool {
	far := 0
	for _, t := range trips {
		far = max(far, t[2])
	}
	for km := 0; km < far; km++ {
		load := 0
		for _, t := range trips {
			if t[1] <= km && km < t[2] {
				load += t[0]
			}
		}
		if load > capacity {
			return false
		}
	}
	return true
}

// Cách 2: đường quét. Mỗi chuyến thành hai sự kiện (from, +p) và (to, −p),
// sắp theo (vị trí, thay đổi) để ở cùng vị trí khách xuống trước, khách lên sau.
func carPoolingSweep(trips [][]int, capacity int) bool {
	events := make([][2]int, 0, 2*len(trips))
	for _, t := range trips {
		events = append(events, [2]int{t[1], t[0]}, [2]int{t[2], -t[0]})
	}
	sort.Slice(events, func(i, j int) bool {
		if events[i][0] != events[j][0] {
			return events[i][0] < events[j][0]
		}
		return events[i][1] < events[j][1]
	})
	load := 0
	for _, e := range events {
		load += e[1]
		if load > capacity {
			return false
		}
	}
	return true
}

// Cách 3: mảng hiệu. Vị trí chỉ từ 0 tới 1000, nên ghi +p ở from, −p ở to,
// rồi cộng dồn từ trái sang: tổng dồn ở km chính là số khách đang ngồi.
func carPooling(trips [][]int, capacity int) bool {
	var diff [1001]int // mảng cố định, mọi ô bắt đầu bằng 0
	for _, t := range trips {
		diff[t[1]] += t[0]
		diff[t[2]] -= t[0]
	}
	load := 0
	for _, d := range diff {
		load += d
		if load > capacity {
			return false
		}
	}
	return true
}
```

```java
// Cách 1: vét cạn. Ở mỗi cây số từ 0 tới điểm xa nhất, cộng số khách của mọi chuyến
// đang ngồi trên xe (from ≤ km < to). Khách xuống ở `to` nên không tính ở cây số đó.
static boolean carPoolingBrute(int[][] trips, int capacity) {
    int far = 0;
    for (int[] t : trips) far = Math.max(far, t[2]);
    for (int km = 0; km < far; km++) {
        int load = 0;
        for (int[] t : trips) {
            if (t[1] <= km && km < t[2]) load += t[0];
        }
        if (load > capacity) return false;
    }
    return true;
}

// Cách 2: đường quét. Mỗi chuyến thành hai sự kiện (from, +p) và (to, −p),
// sắp theo (vị trí, thay đổi) để ở cùng vị trí khách xuống trước, khách lên sau.
static boolean carPoolingSweep(int[][] trips, int capacity) {
    int[][] events = new int[2 * trips.length][];
    for (int i = 0; i < trips.length; i++) {
        events[2 * i] = new int[] {trips[i][1], trips[i][0]};
        events[2 * i + 1] = new int[] {trips[i][2], -trips[i][0]};
    }
    Arrays.sort(events, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
    int load = 0;
    for (int[] e : events) {
        load += e[1];
        if (load > capacity) return false;
    }
    return true;
}

// Cách 3: mảng hiệu. Vị trí chỉ từ 0 tới 1000, nên ghi +p ở from, −p ở to,
// rồi cộng dồn từ trái sang: tổng dồn ở km chính là số khách đang ngồi.
static boolean carPooling(int[][] trips, int capacity) {
    int[] diff = new int[1001];
    for (int[] t : trips) {
        diff[t[1]] += t[0];
        diff[t[2]] -= t[0];
    }
    int load = 0;
    for (int d : diff) {
        load += d;
        if (load > capacity) return false;
    }
    return true;
}
```

```js
// Cách 1: vét cạn. Ở mỗi cây số từ 0 tới điểm xa nhất, cộng số khách của mọi chuyến
// đang ngồi trên xe (from ≤ km < to). Khách xuống ở `to` nên không tính ở cây số đó.
function carPoolingBrute(trips, capacity) {
    let far = 0
    for (const [, , to] of trips) far = Math.max(far, to)
    for (let km = 0; km < far; km++) {
        let load = 0
        for (const [p, from, to] of trips) {
            if (from <= km && km < to) load += p
        }
        if (load > capacity) return false
    }
    return true
}

// Cách 2: đường quét. Mỗi chuyến thành hai sự kiện (from, +p) và (to, −p),
// sắp theo (vị trí, thay đổi) để ở cùng vị trí khách xuống trước, khách lên sau.
function carPoolingSweep(trips, capacity) {
    const events = []
    for (const [p, from, to] of trips) {
        events.push([from, p])
        events.push([to, -p])
    }
    // phải truyền hàm so sánh: sort() mặc định so chuỗi, "10" đứng trước "9"
    events.sort((a, b) => a[0] - b[0] || a[1] - b[1])
    let load = 0
    for (const [, delta] of events) {
        load += delta
        if (load > capacity) return false
    }
    return true
}

// Cách 3: mảng hiệu. Vị trí chỉ từ 0 tới 1000, nên ghi +p ở from, −p ở to,
// rồi cộng dồn từ trái sang: tổng dồn ở km chính là số khách đang ngồi.
function carPooling(trips, capacity) {
    const diff = new Array(1001).fill(0)
    for (const [p, from, to] of trips) {
        diff[from] += p
        diff[to] -= p
    }
    let load = 0
    for (const d of diff) {
        load += d
        if (load > capacity) return false
    }
    return true
}
```

```php
<?php
// Cách 1: vét cạn. Ở mỗi cây số từ 0 tới điểm xa nhất, cộng số khách của mọi chuyến
// đang ngồi trên xe (from ≤ km < to). Khách xuống ở `to` nên không tính ở cây số đó.
function carPoolingBrute(array $trips, int $capacity): bool {
    $far = max(array_column($trips, 2));
    for ($km = 0; $km < $far; $km++) {
        $load = 0;
        foreach ($trips as [$p, $from, $to]) {
            if ($from <= $km && $km < $to) $load += $p;
        }
        if ($load > $capacity) return false;
    }
    return true;
}

// Cách 2: đường quét. Mỗi chuyến thành hai sự kiện (from, +p) và (to, −p),
// sắp theo (vị trí, thay đổi) để ở cùng vị trí khách xuống trước, khách lên sau.
function carPoolingSweep(array $trips, int $capacity): bool {
    $events = [];
    foreach ($trips as [$p, $from, $to]) {
        $events[] = [$from, $p];
        $events[] = [$to, -$p];
    }
    // toán tử <=> trên hai mảng so từng phần tử theo thứ tự: vị trí trước, thay đổi sau
    usort($events, fn($a, $b) => $a <=> $b);
    $load = 0;
    foreach ($events as [, $delta]) {
        $load += $delta;
        if ($load > $capacity) return false;
    }
    return true;
}

// Cách 3: mảng hiệu. Vị trí chỉ từ 0 tới 1000, nên ghi +p ở from, −p ở to,
// rồi cộng dồn từ trái sang: tổng dồn ở km chính là số khách đang ngồi.
function carPooling(array $trips, int $capacity): bool {
    $diff = array_fill(0, 1001, 0);
    foreach ($trips as [$p, $from, $to]) {
        $diff[$from] += $p;
        $diff[$to] -= $p;
    }
    $load = 0;
    foreach ($diff as $d) {
        $load += $d;
        if ($load > $capacity) return false;
    }
    return true;
}
```

```rust
// Cách 1: vét cạn. Ở mỗi cây số từ 0 tới điểm xa nhất, cộng số khách của mọi chuyến
// đang ngồi trên xe (from ≤ km < to). Khách xuống ở `to` nên không tính ở cây số đó.
fn car_pooling_brute(trips: &[Vec<i32>], capacity: i32) -> bool {
    let far = trips.iter().map(|t| t[2]).max().unwrap_or(0);
    for km in 0..far {
        let load: i32 = trips
            .iter()
            .filter(|t| t[1] <= km && km < t[2])
            .map(|t| t[0])
            .sum();
        if load > capacity {
            return false;
        }
    }
    true
}

// Cách 2: đường quét. Mỗi chuyến thành hai sự kiện (from, +p) và (to, −p),
// sắp theo (vị trí, thay đổi) để ở cùng vị trí khách xuống trước, khách lên sau.
fn car_pooling_sweep(trips: &[Vec<i32>], capacity: i32) -> bool {
    let mut events: Vec<(i32, i32)> = Vec::with_capacity(2 * trips.len());
    for t in trips {
        events.push((t[1], t[0]));
        events.push((t[2], -t[0]));
    }
    events.sort_unstable(); // tuple so phần tử đầu trước, bằng nhau thì so phần tử sau
    let mut load = 0;
    for (_, delta) in events {
        load += delta;
        if load > capacity {
            return false;
        }
    }
    true
}

// Cách 3: mảng hiệu. Vị trí chỉ từ 0 tới 1000, nên ghi +p ở from, −p ở to,
// rồi cộng dồn từ trái sang: tổng dồn ở km chính là số khách đang ngồi.
fn car_pooling(trips: &[Vec<i32>], capacity: i32) -> bool {
    let mut diff = [0i32; 1001];
    for t in trips {
        diff[t[1] as usize] += t[0]; // chỉ số mảng phải là usize
        diff[t[2] as usize] -= t[0];
    }
    let mut load = 0;
    for d in diff {
        load += d;
        if load > capacity {
            return false;
        }
    }
    true
}
```

Mỗi file kiểm 10 ca. Chín ca cố định gồm khách xuống đúng lúc khách khác lên, chuyến chạy cả quãng 0..1000 vừa đủ và thiếu một ghế, chuyến đầu tự nó đã quá tải, và ba nhóm cùng lên cùng xuống. Ca thứ mười sinh 300 bộ chuyến ngẫu nhiên bằng cùng một bộ sinh số Park-Miller ở mọi ngôn ngữ, và đòi ba cách cho cùng đáp án. Kết quả của cả bảy ngôn ngữ:

```text
10/10 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên (một lần chạy):

```text
n=1000, vét cạn: 30.808 ms mỗi lần
n=1000, đường quét: 0.504 ms mỗi lần
n=1000, mảng hiệu: 0.109 ms mỗi lần
10/10 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Tính khách ở cả cây số `to`.** Viết `from ≤ km ≤ to` thì `[[2, 1, 5], [3, 5, 7]]` với 3 ghế bị coi là quá tải ở cây số 5. Khách xuống ở `to`, nên khoảng là nửa mở.
- **Đường quét sắp chỉ theo vị trí.** Hai sự kiện cùng vị trí có thể ra theo thứ tự bất kỳ. Nếu `+3` đứng trước `−2` ở cây số 5, tổng dồn chạm 5 và hàm trả sai `false`. Khóa phụ phải đặt `−p` trước `+p`.
- **Mảng hiệu cỡ 1000 thay vì 1001.** `to` có thể bằng 1000, nên `diff[1000]` phải tồn tại. Java và Rust báo lỗi chỉ số ngoài mảng. JavaScript thì lặng lẽ nới mảng thành 1001 ô, ô mới là `NaN` (vì `undefined − p`). Vòng cộng dồn đọc tới ô đó, tổng thành `NaN`, mà `NaN > capacity` luôn `false`. Ở cây số 1000 không ai còn trên xe nên đáp án vẫn đúng, và bug nằm im tới khi ai đó đổi code.
- **Chỉ kiểm sức chứa ở cuối.** Phải kiểm sau mỗi bước cộng dồn: xe quá tải ở giữa đường rồi vơi dần thì tổng cuối vẫn là 0.
- **JavaScript `sort()` không có hàm so sánh.** Mặc định nó so theo chuỗi, nên `[10, ...]` đứng trước `[9, ...]`. Luôn truyền hàm so sánh số.
- **Python đặt tên biến là `from`.** `from` là từ khóa, `for p, from, to in trips` báo lỗi cú pháp. Bản Python dùng `frm`.
- **Rust lấy chỉ số bằng `i32`.** Phải ép `t[1] as usize`. Ép một số âm sang `usize` sẽ ra số rất lớn, nhưng đề bảo đảm `from ≥ 0`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao cộng dồn mảng hiệu ra đúng số khách ở mỗi cây số?
> Chuyến `[p, from, to]` góp `+p` vào mọi tổng dồn từ ô `from` trở đi và `−p` vào mọi tổng dồn từ ô `to` trở đi. Hai phần bù nhau từ `to`, nên chuyến chỉ được tính ở `from ≤ km < to`.

> [!question]- Nếu vị trí có thể tới 10⁹, nên chọn cách nào?
> Đường quét trên sự kiện, O(n log n). Mảng hiệu cần một ô cho mỗi vị trí, tức 10⁹ ô. Có thể nén tọa độ (chỉ giữ các vị trí xuất hiện), nhưng như thế lại cần sắp, tức quay về đường quét.

> [!question]- Với `[[1, 0, 3], [2, 3, 6], [1, 2, 4]]` và 3 ghế, đáp án là gì?
> `diff[0] = +1`, `diff[2] = +1`, `diff[3] = −1 + 2 = +1`, `diff[4] = −1`, `diff[6] = −2`. Tổng dồn đi 1, 1, 2, 3, 2, 2, 0, không lần nào vượt 3, nên `true`.

> [!question]- Nếu xe được quay đầu (đi cả hai chiều), lời giải còn đúng không?
> Không. Mảng hiệu và đường quét đều dựa vào chuyện mỗi vị trí chỉ được đi qua một lần, theo một thứ tự. Đi hai chiều thì một cây số có thể được đi qua nhiều lần với số khách khác nhau, và bài toán thành một bài khác.

## Tham khảo

- [LeetCode 1094: Car Pooling](https://leetcode.com/problems/car-pooling/)
- [MDN: Array.prototype.sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
- [Python docs: Sorting Techniques](https://docs.python.org/3/howto/sorting.html)
