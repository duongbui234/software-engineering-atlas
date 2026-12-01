---
title: "Detect Squares"
description: "Thêm điểm (cho phép trùng) rồi đếm hình vuông cạnh song song trục nhận một điểm truy vấn làm góc: chỉ duyệt các điểm cùng cột với điểm truy vấn, vì một điểm cùng cột đã cố định cạnh, rồi nhân số lần xuất hiện của ba góc kia."
date: 2026-12-01
tags: [algorithms, neetcode, matrices]
level: intermediate
draft: false
type: problem
lc: 2013
sources:
  - https://leetcode.com/problems/detect-squares/
---

> [!tldr] Đọc nhanh
> - Một lớp có hai thao tác: `add(point)` thêm một điểm (được phép trùng tọa độ với điểm cũ), `count(point)` đếm số cách chọn **ba điểm đã thêm** để cùng điểm truy vấn tạo một hình vuông cạnh song song trục, diện tích dương.
> - Cách chính là [[concepts/axis-aligned-square-counting|đếm hình vuông song song trục]]: một điểm `(x, y2)` cùng cột với điểm truy vấn `(x, y)` đã cố định cạnh `d = y2 − y`, nên hai góc còn lại buộc phải là `(x ± d, y)` và `(x ± d, y2)`. Không cần thử gì, chỉ tra bảng đếm.
> - Số hình vuông của mỗi bộ góc là **tích** ba số lần xuất hiện, không phải tổng, vì mỗi bản trùng là một cách chọn khác nhau. Ở ca kiểm có điểm trùng, đáp án đúng là 15; bản cộng ra 9.
> - Giữ thêm một chỉ mục theo cột `x → (y → số lần)` để `count` chỉ duyệt đúng cột của điểm truy vấn. Với 3.000 điểm và 3.000 lần `count`, cách này đi 18.000 bước, còn quét toàn bộ bảng đếm đi 900.000 bước.
> - Bẫy lớn nhất: quên bỏ qua điểm cùng tọa độ với điểm truy vấn (cạnh `d = 0`, hình vuông diện tích 0). Mình thử: sai 375/3.927 lần `count` khi đối chiếu với vét cạn.

> [!info] Bối cảnh
> Đây là bài LeetCode 2013 tại [[posts/2026-11-28-neetcode-matrices|ga MISC-06: Ma trận]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình hình dung một sân tập thể dục kẻ lưới, học sinh đứng vào các giao điểm (có khi vài em đứng chung một chỗ), và thầy hỏi có bao nhiêu cách chọn ba em để cùng thầy đứng thành bốn góc một hình vuông. Bạn chỉ cần biết hash map (bảng băm) và vòng lặp; không cần biết gì về framework hay repo nào.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Hình vuông cạnh song song trục (axis-aligned): hình vuông có cạnh nằm ngang và dọc, không xoay nghiêng. Bốn góc của nó là `(x1, y1), (x1, y2), (x2, y1), (x2, y2)` với `|x2 − x1| = |y2 − y1| > 0`.
> - Diện tích dương: cạnh phải lớn hơn 0. Bốn điểm trùng một chỗ không tính là hình vuông.
> - Hash map / bảng đếm: cấu trúc tra "khóa → giá trị" trong O(1) trung bình; ở đây khóa là tọa độ `(x, y)`, giá trị là số lần điểm đó đã được thêm.
> - Chỉ mục theo cột: một bảng thứ hai `x → (y → số lần)`, gom các điểm có cùng hoành độ x để tra nhanh "trên cột x có những y nào".
> - Bội số (multiplicity): số lần một tọa độ xuất hiện. Điểm thêm hai lần ở cùng chỗ là hai điểm khác nhau khi đếm.

## Hình dung trước: thầy thể dục đứng trên sân kẻ lưới

Sân tập kẻ lưới ô vuông. Mỗi lần `add`, một học sinh bước vào đứng ở một giao điểm; vài em có thể đứng chung một giao điểm. Mỗi lần `count`, thầy đứng ở một giao điểm và hỏi: có bao nhiêu cách gọi ba em ra để cùng thầy đứng thành bốn góc một hình vuông có cạnh chạy dọc theo vạch sân? Thầy không đi khắp sân. Thầy chỉ nhìn dọc **vạch dọc của chính mình**: mỗi em đứng trên vạch đó cách thầy `d` bước thì đã quyết định cạnh hình vuông, và hai góc còn lại chỉ có thể nằm cách sang trái hoặc sang phải đúng `d` bước. Thầy đếm số em ở mỗi góc rồi nhân lại.

| Đời thường | Khái niệm |
|---|---|
| Học sinh bước vào đứng ở một giao điểm | `add(point)` |
| Vài em đứng chung một giao điểm | điểm trùng tọa độ, bảng đếm `freq[(x, y)]` tăng lên |
| Thầy đứng ở một giao điểm và hỏi | `count(point)` với điểm truy vấn `(x, y)` |
| Sổ ghi "trên vạch dọc x có em ở những hàng nào" | chỉ mục theo cột `cols[x]` |
| Một em trên vạch dọc của thầy, cách `d` bước | điểm `(x, y2)`, cạnh `d = y2 − y` |
| Hai góc còn lại ở bên trái hoặc bên phải `d` bước | `(x + d, y), (x + d, y2)` và `(x − d, y), (x − d, y2)` |
| Số cách gọi = số em ở góc 1 × góc 2 × góc 3 | nhân ba số đếm, không cộng |
| Em đứng ngay chỗ thầy không tạo được cạnh | bỏ qua `y2 = y` (diện tích 0) |

Một lần `count`, đi từng bước như thầy:

```mermaid
flowchart TB
  A["Thầy đứng ở (x, y)"]
  B["Mở sổ cột x:<br/>các hàng y2 có em đứng"]
  C["Lấy một y2 trong sổ"]
  D["y2 = y? (cùng chỗ thầy)"]
  E["Bỏ qua: cạnh 0"]
  F["Cạnh d = y2 − y"]
  G["Bên phải: cộng<br/>đếm(x,y2) × đếm(x+d,y)<br/>× đếm(x+d,y2)"]
  H["Bên trái: cộng<br/>đếm(x,y2) × đếm(x−d,y)<br/>× đếm(x−d,y2)"]
  I["Còn y2 khác trong sổ?<br/>Có: quay lại lấy tiếp"]
  J["Hết sổ: trả tổng"]
  A --> B --> C --> D
  D -- "có" --> E --> I
  D -- "không" --> F --> G --> H --> I
  I -- "hết" --> J
```

## Vấn đề: đếm hình vuông qua một điểm truy vấn

Thiết kế lớp `DetectSquares` với hai thao tác. `add(point)` thêm điểm `point = [x, y]` vào cấu trúc dữ liệu; điểm trùng được phép và được tính như những điểm khác nhau. `count(point)` trả về số cách chọn ba điểm đã thêm sao cho chúng cùng điểm truy vấn tạo thành một hình vuông **cạnh song song trục** và **diện tích dương**. Tọa độ nằm trong `0..1000`, và tổng số lần gọi `add` và `count` tối đa 3.000. [Đề gốc LeetCode 2013](https://leetcode.com/problems/detect-squares/)

Ví dụ của đề: thêm `[3,10]`, `[11,2]`, `[3,2]`. Gọi `count([11,10])` ra 1 (bốn góc `[11,10], [3,10], [3,2], [11,2]`). Gọi `count([14,8])` ra 0. Thêm `[11,2]` lần nữa rồi gọi `count([11,10])` ra 2: hai bản của góc `[11,2]` là hai cách chọn khác nhau.

Lần đầu mình nghĩ phải thử mọi bộ ba điểm đã thêm rồi kiểm xem có thành hình vuông với điểm truy vấn không. Cách đó đúng (file dùng nó làm trọng tài để đối chiếu), nhưng mỗi lần `count` tốn O(n³) với n điểm đã thêm: 3.000 điểm là khoảng 4,5 tỉ bộ ba cho một lần hỏi.

## Cơ chế

### Vét cạn: thử mọi bộ ba điểm

Với điểm truy vấn `q`, duyệt mọi bộ ba lần thêm `(i < j < k)` và kiểm bốn điểm `q, p[i], p[j], p[k]` có đúng hai hoành độ, hai tung độ khác nhau, hai hiệu bằng nhau và dương, và khớp đúng bốn góc không. Điểm trùng được tính riêng vì mỗi lần thêm là một phần tử riêng trong danh sách. O(n³) mỗi lần `count`. Mình chỉ dùng nó làm trọng tài.

### Quan sát chính: một điểm cùng cột đã cố định cả hình vuông

Hình vuông song song trục có hai góc nằm trên cùng cột với điểm truy vấn `(x, y)`. Gọi góc kia là `(x, y2)`, với `y2 ≠ y`. Khi đó cạnh là `d = y2 − y` (có thể âm, chỉ là hướng), và hình vuông chỉ có thể nằm bên phải (`x + d`) hoặc bên trái (`x − d`) của cột. Với mỗi bên, hai góc còn lại là `(x ± d, y)` và `(x ± d, y2)`. Vậy không phải thử góc nào: chỉ cần **tra** số lần ba góc kia đã được thêm.

### Cách chính: bảng đếm cộng chỉ mục theo cột

1. `add(x, y)`: tăng `freq[(x, y)]`, và tăng `cols[x][y]`.
2. `count(x, y)`: lấy `cols[x]`; nếu không có thì trả 0.
3. Với mỗi `(y2, c2)` trong `cols[x]`: nếu `y2 = y` thì bỏ qua (cạnh 0). Ngược lại `d = y2 − y`, và với `cx` lần lượt là `x + d` và `x − d`, cộng vào tổng `c2 × freq[(cx, y)] × freq[(cx, y2)]`.
4. Trả tổng.

Phép **nhân** là chỗ xử lý điểm trùng: nếu góc `(x, y2)` có 3 bản, `(x + d, y)` có 5 bản, `(x + d, y2)` có 1 bản, thì có `3 × 5 × 1 = 15` cách chọn ba điểm khác nhau. Còn điểm truy vấn thì không lấy từ bảng đếm: nó chỉ là chỗ thầy đứng, nên dù `(x, y)` đã được thêm hai lần, nó không làm tăng kết quả (ca kiểm cuối trong file).

Một cách viết khác cũng hay gặp là duyệt mọi tọa độ đã thêm làm **góc chéo** `(px, py)`, nhận những điểm có `|px − x| = |py − y| ≠ 0`, rồi nhân `freq[(px, py)] × freq[(px, y)] × freq[(x, py)]`. Nó cho cùng kết quả, nhưng mỗi lần `count` phải đi qua mọi tọa độ khác nhau; cách theo cột chỉ đi qua các điểm trên đúng một cột.

### Độ phức tạp

- `add`: O(1) trung bình.
- `count`: O(k) với k là số tung độ khác nhau trên cột x, tối đa O(n). Mỗi bước tra bảng hai lần.
- Bộ nhớ: O(số tọa độ khác nhau) cho `freq` và `cols`.

| Cách | Mỗi lần `count` | Ghi chú |
|---|---|---|
| Vét cạn mọi bộ ba | O(n³) | Chỉ dùng làm trọng tài |
| Bảng đếm, quét toàn bộ tọa độ | O(số tọa độ khác nhau) | Đúng, nhưng phải lọc từng điểm để tìm cùng cột |
| Bảng đếm + chỉ mục theo cột | O(số điểm trên cột x) | Cách chính |

### Đo: chỉ mục theo cột so với quét toàn bộ

Mình thêm 3.000 điểm theo công thức cố định `(i mod 50, i mod 60)`: x chỉ có 50 giá trị, y chỉ có 60 giá trị, nên mỗi cột có 6 điểm và nhiều hình vuông thật sự khớp nhau. Sau đó gọi `count` ở cả 3.000 điểm. Hai cách cùng ra 16.000.000 hình vuông. Số bước là cố định: chỉ mục theo cột đi 18.000 bước (6 điểm mỗi cột × 3.000 lần), quét toàn bộ đi 900.000 bước (300 tọa độ khác nhau × 3.000 lần). Thời gian dưới đây là một lần chạy trên máy mình:

| Ngôn ngữ | Chỉ mục theo cột | Quét toàn bộ |
|---|---|---|
| TypeScript (Node) | 12,75 ms | 23,38 ms |
| Python | 10,58 ms | 58,37 ms |
| Go | 2,56 ms | 4,02 ms |
| Java | 12,10 ms | 29,76 ms |
| JavaScript (Node) | 16,96 ms | 30,55 ms |
| PHP | 24,60 ms | 268,15 ms |
| Rust | 1,96 ms | 3,76 ms |

Số bước chênh 50 lần, nhưng thời gian chỉ chênh khoảng 1,5 đến 11 lần: mỗi bước của chỉ mục theo cột tra bảng băm nhiều hơn, còn phần lớn bước của quét toàn bộ chỉ là một phép so `px != x` rồi bỏ qua.

## Ví dụ chạy được

[TypeScript](../code/neetcode-detect-squares/squares.ts) · [Python](../code/neetcode-detect-squares/squares.py) · [Go](../code/neetcode-detect-squares/squares.go) · [Java](../code/neetcode-detect-squares/squares.java) · [JavaScript](../code/neetcode-detect-squares/squares.js) · [PHP](../code/neetcode-detect-squares/squares.php) · [Rust](../code/neetcode-detect-squares/squares.rs)

```ts
type Pt = [number, number]

// Cách chính (axis-aligned-square-counting): bảng tần suất `freq` theo tọa độ, cộng một chỉ mục
// `cols` theo cột x → (y → số lần). Một điểm cùng cột x với điểm truy vấn đã cố định cạnh
// d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số lại
// (không cộng), vì trùng tọa độ là những cách chọn khác nhau.
class DetectSquares {
    private freq = new Map<string, number>()
    private cols = new Map<number, Map<number, number>>() // x → (y → số lần)

    add([x, y]: Pt): void {
        const key = `${x},${y}`
        this.freq.set(key, (this.freq.get(key) ?? 0) + 1)
        if (!this.cols.has(x)) this.cols.set(x, new Map())
        const col = this.cols.get(x)!
        col.set(y, (col.get(y) ?? 0) + 1)
    }

    count([x, y]: Pt, counter = { steps: 0 }): number {
        const col = this.cols.get(x)
        if (!col) return 0
        let total = 0
        for (const [y2, c2] of col) {
            counter.steps++
            if (y2 === y) continue // chính cột của điểm truy vấn: không có cạnh
            const d = y2 - y
            for (const cx of [x + d, x - d]) {
                total += c2 * (this.freq.get(`${cx},${y}`) ?? 0) * (this.freq.get(`${cx},${y2}`) ?? 0)
            }
        }
        return total
    }
}
```

```python
class DetectSquares:
    """Cách chính (axis-aligned-square-counting): bảng tần suất `freq` theo tọa độ, cộng một chỉ
    mục `cols` theo cột x -> (y -> số lần). Một điểm cùng cột x với điểm truy vấn đã cố định cạnh
    d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số lại
    (không cộng), vì trùng tọa độ là những cách chọn khác nhau."""

    def __init__(self):
        self.freq = {}  # (x, y) -> số lần
        self.cols = {}  # x -> {y: số lần}

    def add(self, point):
        x, y = point
        key = (x, y)
        self.freq[key] = self.freq.get(key, 0) + 1
        col = self.cols.setdefault(x, {})
        col[y] = col.get(y, 0) + 1

    def count(self, point, steps=None):
        x, y = point
        col = self.cols.get(x)
        if col is None:
            return 0
        total = 0
        for y2, c2 in col.items():
            if steps is not None:
                steps[0] += 1
            if y2 == y:
                continue  # chính cột của điểm truy vấn: không có cạnh
            d = y2 - y
            for cx in (x + d, x - d):
                total += c2 * self.freq.get((cx, y), 0) * self.freq.get((cx, y2), 0)
        return total
```

```go
type pt struct{ x, y int }

// Cách chính (axis-aligned-square-counting): bảng tần suất freq theo tọa độ, cộng một chỉ mục
// cols theo cột x -> (y -> số lần). Một điểm cùng cột x với điểm truy vấn đã cố định cạnh
// d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số lại
// (không cộng), vì trùng tọa độ là những cách chọn khác nhau.
type DetectSquares struct {
	freq map[pt]int
	cols map[int]map[int]int // x -> (y -> số lần)
}

func NewDetectSquares() *DetectSquares {
	return &DetectSquares{freq: map[pt]int{}, cols: map[int]map[int]int{}}
}

func (s *DetectSquares) Add(p pt) {
	s.freq[p]++
	if s.cols[p.x] == nil {
		s.cols[p.x] = map[int]int{}
	}
	s.cols[p.x][p.y]++
}

func (s *DetectSquares) Count(q pt, steps *int64) int {
	col := s.cols[q.x]
	if col == nil {
		return 0
	}
	total := 0
	for y2, c2 := range col {
		if steps != nil {
			*steps++
		}
		if y2 == q.y {
			continue // chính cột của điểm truy vấn: không có cạnh
		}
		d := y2 - q.y
		for _, cx := range [2]int{q.x + d, q.x - d} {
			total += c2 * s.freq[pt{cx, q.y}] * s.freq[pt{cx, y2}]
		}
	}
	return total
}
```

```java
// Cách chính (axis-aligned-square-counting): bảng tần suất freq theo tọa độ, cộng một chỉ
// mục cols theo cột x -> (y -> số lần). Một điểm cùng cột x với điểm truy vấn đã cố định
// cạnh d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số
// lại (không cộng), vì trùng tọa độ là những cách chọn khác nhau.
static class DetectSquares implements Squares {
    private final Map<Long, Integer> freq = new HashMap<>();
    private final Map<Integer, Map<Integer, Integer>> cols = new HashMap<>(); // x -> (y -> số lần)

    private static long key(int x, int y) { return (long) x * 2001 + y; }

    public void add(int[] p) {
        int x = p[0], y = p[1];
        freq.merge(key(x, y), 1, Integer::sum);
        cols.computeIfAbsent(x, k -> new HashMap<>()).merge(y, 1, Integer::sum);
    }

    public int count(int[] q, long[] steps) {
        int x = q[0], y = q[1];
        Map<Integer, Integer> col = cols.get(x);
        if (col == null) return 0;
        int total = 0;
        for (Map.Entry<Integer, Integer> e : col.entrySet()) {
            if (steps != null) steps[0]++;
            int y2 = e.getKey(), c2 = e.getValue();
            if (y2 == y) continue; // chính cột của điểm truy vấn: không có cạnh
            int d = y2 - y;
            for (int cx : new int[]{x + d, x - d}) {
                total += c2 * freq.getOrDefault(key(cx, y), 0) * freq.getOrDefault(key(cx, y2), 0);
            }
        }
        return total;
    }
}
```

```js
// Cách chính (axis-aligned-square-counting): bảng tần suất `freq` theo tọa độ, cộng một chỉ mục
// `cols` theo cột x → (y → số lần). Một điểm cùng cột x với điểm truy vấn đã cố định cạnh
// d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số lại
// (không cộng), vì trùng tọa độ là những cách chọn khác nhau.
class DetectSquares {
  constructor() {
    this.freq = new Map()
    this.cols = new Map() // x → (y → số lần)
  }
  add([x, y]) {
    const key = `${x},${y}`
    this.freq.set(key, (this.freq.get(key) ?? 0) + 1)
    if (!this.cols.has(x)) this.cols.set(x, new Map())
    const col = this.cols.get(x)
    col.set(y, (col.get(y) ?? 0) + 1)
  }
  count([x, y], counter = { steps: 0 }) {
    const col = this.cols.get(x)
    if (!col) return 0
    let total = 0
    for (const [y2, c2] of col) {
      counter.steps++
      if (y2 === y) continue // chính cột của điểm truy vấn: không có cạnh
      const d = y2 - y
      for (const cx of [x + d, x - d]) {
        total += c2 * (this.freq.get(`${cx},${y}`) ?? 0) * (this.freq.get(`${cx},${y2}`) ?? 0)
      }
    }
    return total
  }
}
```

```php
// Cách chính (axis-aligned-square-counting): bảng tần suất $freq theo tọa độ, cộng một chỉ mục
// $cols theo cột x -> (y -> số lần). Một điểm cùng cột x với điểm truy vấn đã cố định cạnh
// d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số lại
// (không cộng), vì trùng tọa độ là những cách chọn khác nhau.
final class DetectSquares
{
    private array $freq = [];
    private array $cols = []; // x -> [y => số lần]

    public function add(array $point): void
    {
        [$x, $y] = $point;
        $key = "$x,$y";
        $this->freq[$key] = ($this->freq[$key] ?? 0) + 1;
        $this->cols[$x][$y] = ($this->cols[$x][$y] ?? 0) + 1;
    }

    public function count(array $point, ?array &$steps = null): int
    {
        [$x, $y] = $point;
        if (!isset($this->cols[$x])) {
            return 0;
        }
        $total = 0;
        foreach ($this->cols[$x] as $y2 => $c2) {
            if ($steps !== null) {
                $steps[0]++;
            }
            if ($y2 === $y) {
                continue; // chính cột của điểm truy vấn: không có cạnh
            }
            $d = $y2 - $y;
            foreach ([$x + $d, $x - $d] as $cx) {
                $total += $c2 * ($this->freq["$cx,$y"] ?? 0) * ($this->freq["$cx,$y2"] ?? 0);
            }
        }
        return $total;
    }
}
```

```rust
/// Cách chính (axis-aligned-square-counting): bảng tần suất `freq` theo tọa độ, cộng một chỉ
/// mục `cols` theo cột x -> (y -> số lần). Một điểm cùng cột x với điểm truy vấn đã cố định
/// cạnh d = |y2 - y|; hai góc còn lại là (x±d, y) và (x±d, y2), tra tần suất rồi NHÂN ba số
/// lại (không cộng), vì trùng tọa độ là những cách chọn khác nhau.
#[derive(Default)]
struct DetectSquares {
    freq: HashMap<(i32, i32), i64>,
    cols: HashMap<i32, HashMap<i32, i64>>, // x -> (y -> số lần)
}

impl DetectSquares {
    fn add(&mut self, point: [i32; 2]) {
        let (x, y) = (point[0], point[1]);
        *self.freq.entry((x, y)).or_insert(0) += 1;
        *self.cols.entry(x).or_default().entry(y).or_insert(0) += 1;
    }

    fn count(&self, point: [i32; 2], steps: &mut i64) -> i64 {
        let (x, y) = (point[0], point[1]);
        let Some(col) = self.cols.get(&x) else { return 0 };
        let mut total = 0i64;
        for (&y2, &c2) in col {
            *steps += 1;
            if y2 == y {
                continue; // chính cột của điểm truy vấn: không có cạnh
            }
            let d = y2 - y;
            for cx in [x + d, x - d] {
                total += c2
                    * self.freq.get(&(cx, y)).copied().unwrap_or(0)
                    * self.freq.get(&(cx, y2)).copied().unwrap_or(0);
            }
        }
        total
    }
}
```

Các tab trích cách chính. File tải về còn có bản quét toàn bộ (`FullScanSquares`), chín ca kiểm và phép đo. Chín ca kiểm gồm ví dụ của đề, chưa thêm điểm nào, mới có hai điểm, điểm trùng nhân tần suất (đáp án 15), hình chữ nhật không phải hình vuông, hai hình vuông khác cỡ chung một góc, góc tại biên 0 và 1000, thiếu một góc, và điểm truy vấn cũng được thêm trùng (đáp án vẫn là 1). Bản TypeScript có thêm trọng tài vét cạn và đối chiếu 500 chuỗi lệnh ngẫu nhiên với nó. Đây là output của TypeScript:

```text
DetectSquares    9/9 ca đúng
FullScanSquares  9/9 ca đúng

Đối chiếu 500 chuỗi lệnh ngẫu nhiên (16 lệnh mỗi chuỗi, tọa độ 0..5, trọng tài vét cạn): 3956 lần count, 42 lần ra số dương, 0 lần lệch

n = 3000 điểm, 3000 lần count: chỉ mục theo cột 18000 bước (12.75 ms), quét toàn bộ 900000 bước (23.38 ms), cùng ra 16000000 hình vuông (khớp)
```

Sáu ngôn ngữ còn lại in đúng hai dòng 9/9 và dòng đo (không có dòng đối chiếu ngẫu nhiên). Số bước và số hình vuông giống hệt nhau ở cả bảy; chỉ thời gian khác, như bảng ở phần Cơ chế.

## Hiểu lầm và bẫy hay gặp

Ba bẫy dưới đây mình thử bằng một script Python riêng, đối chiếu với vét cạn trên 500 chuỗi lệnh ngẫu nhiên (tọa độ 0..5, 3.927 lần `count`):

- Quên bỏ qua `y2 = y`. Khi đó `d = 0`, cả hai "bên" đều là chính cột x, và bảng đếm cộng thêm `đếm(x, y)³` hai lần: hình vuông diện tích 0. Sai 375/3.927 lần. Ở ca điểm trùng, đáp án 15 thành 31.
- Cộng ba số đếm thay vì nhân. Không có điểm trùng thì mỗi bộ góc đóng góp 1 × 1 × 1 = 1 nên khó thấy lỗi; có trùng thì sai ngay. Sai 38/3.927 lần; ở ca điểm trùng, 15 thành 9.
- Chỉ xét bên phải (`x + d`), quên bên trái (`x − d`). Vì `d` mang dấu nên nghe như đã "đủ hai hướng", nhưng dấu của `d` chỉ chọn góc trên hay dưới; bên trái hay bên phải là chuyện khác. Sai 21/3.927 lần.
- Đếm điểm truy vấn như một góc đã thêm. Điểm truy vấn không phải là một trong ba điểm được chọn; dù nó đã được `add` hai lần, kết quả không nhân với số đó. Ca kiểm cuối trong file (`(1,1)` thêm hai lần, truy vấn `(1,1)`) ra 1, không phải 2.
- Hình chữ nhật không phải hình vuông. Cách chính tự loại vì góc thứ ba được suy ra từ cùng một `d` cho cả hai chiều; ca `(0,0), (0,5), (3,0), (3,5)` ra 0.
- Go, Java: dùng struct/khóa ghép làm khóa bảng băm. Go dùng `struct{ x, y int }` làm khóa được ngay. Java không so mảng `int[]` theo nội dung khi làm khóa `HashMap`, nên file ghép thành một số `long` (`x * 2001 + y`); dùng `new int[]{x, y}` làm khóa thì mỗi lần tra là một đối tượng mới và luôn ra 0.
- Python: `dict` với khóa tuple `(x, y)` là đủ; dùng list `[x, y]` làm khóa báo lỗi `unhashable type: 'list'`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao chỉ cần duyệt các điểm cùng cột với điểm truy vấn, không cần duyệt cả các điểm cùng hàng?
> Mọi hình vuông song song trục nhận `(x, y)` làm góc đều có đúng một góc khác trên cột x (góc `(x, y2)`). Duyệt theo cột đã gặp mọi hình vuông đúng một lần. Duyệt thêm theo hàng sẽ đếm mỗi hình vuông hai lần.

> [!question]- Thêm `(0,0)` hai lần, `(0,4)` ba lần, `(4,0)` năm lần, `(4,4)` một lần. `count((0,0))` ra bao nhiêu?
> Cột 0 có `y2 = 0` (bỏ qua, cạnh 0) và `y2 = 4` với 3 bản, `d = 4`. Bên phải: `3 × đếm(4,0) × đếm(4,4) = 3 × 5 × 1 = 15`. Bên trái `x − d = −4` không có điểm nào, đóng góp 0. Tổng 15. Hai bản `(0,0)` là chỗ đứng của điểm truy vấn nên không nhân vào.

> [!question]- Vì sao `count` phải nhân số lần xuất hiện mà không cộng?
> Mỗi hình vuông được tạo bằng cách chọn một bản ở mỗi góc trong ba góc, độc lập với nhau. Số cách chọn độc lập là tích. Cộng chỉ đúng khi mọi góc có đúng một bản.

> [!question]- `d = y2 − y` có thể âm. Như vậy đã đủ để xét cả hình vuông phía trên và phía dưới chưa? Còn bên trái, bên phải?
> Dấu của `d` cho biết góc `(x, y2)` ở trên hay dưới điểm truy vấn, và mỗi `y2` được duyệt riêng nên cả hai chiều dọc đều có. Chiều ngang thì không: với cùng một `y2`, hình vuông có thể nằm bên phải (`x + d`) hoặc bên trái (`x − d`), nên phải thử cả hai.

> [!question]- Giới hạn của đề là tối đa 3.000 lần gọi. Có cần chỉ mục theo cột không?
> Với 3.000 lần gọi, cả bản quét toàn bộ tọa độ cũng qua (tối đa vài triệu bước). Chỉ mục theo cột là cách gọn hơn về độ phức tạp: `count` chỉ phụ thuộc số điểm trên một cột chứ không phụ thuộc tổng số tọa độ. Ở phép đo của mình, nó đi ít hơn 50 lần số bước.

## Tham khảo

- [LeetCode 2013: Detect Squares](https://leetcode.com/problems/detect-squares/)
- [NeetCode: Detect Squares](https://neetcode.io/problems/count-squares)
