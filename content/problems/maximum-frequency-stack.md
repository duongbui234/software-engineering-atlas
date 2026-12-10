---
title: "Maximum Frequency Stack"
description: "Ngăn xếp mà pop lấy ra giá trị xuất hiện nhiều nhất, hòa thì lấy giá trị vào sau: từ quét O(n), heap O(log n), tới một ngăn xếp cho mỗi tần suất cho O(1), kèm phép đo và lý do maxFreq chỉ cần giảm một."
date: 2026-12-11
tags: [algorithms, neetcode, stack, design, heap]
type: problem
lc: 895
level: advanced
draft: false
sources:
  - https://leetcode.com/problems/maximum-frequency-stack/
  - https://docs.python.org/3/library/heapq.html
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html
  - https://www.php.net/manual/en/splpriorityqueue.compare.php
  - https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html
---

> [!tldr] Đọc nhanh
> - `pop` phải trả về giá trị xuất hiện nhiều nhất; hòa thì lấy giá trị có bản gần đỉnh nhất. Quét cả ngăn xếp mỗi lần pop là O(n), heap theo cặp (tần suất, thứ tự đẩy) là O(log n).
> - Lời giải O(1) là [[concepts/frequency-stacks|ngăn theo tần suất]]: mỗi tần suất f có một [[concepts/stack|ngăn xếp]] riêng. Khi một giá trị đạt tần suất f, đẩy nó vào ngăn f. Pop là lấy đỉnh của ngăn có số lớn nhất.
> - Mẹo nằm ở chỗ **giữ lại bản sao**: giá trị có tần suất 3 nằm trong cả ngăn 1, 2 và 3. Pop xong không phải chuyển nó đi đâu, vì bản ở ngăn dưới đã nằm sẵn đúng chỗ.
> - Nhờ bản sao đó, khi ngăn lớn nhất rỗng thì `maxFreq` chỉ cần giảm 1, không phải quét lại.

> [!info] Bối cảnh
> Đây là bài LeetCode 895, thuộc [[posts/2026-12-11-neetcode-stack-queue-design|ga 10: Thiết kế stack và queue]] trên **tuyến NeetCode: Mảng và chuỗi**. Ga này tự dựng các cấu trúc có luật lấy ra khác thường từ những mảnh quen thuộc. Bài này ghép hai thứ đã gặp: [[concepts/frequency-counting|đếm tần suất]] bằng hash map và ngăn xếp. Bạn chỉ cần biết ngăn xếp (vào sau ra trước) và hash map.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/stack|Stack]] (ngăn xếp): chỉ thêm và lấy ở một đầu, gọi là đỉnh. Vào sau thì ra trước.
> - **Tần suất** của một giá trị: số bản của nó đang nằm trong ngăn xếp. Đếm bằng hash map, xem [[concepts/frequency-counting|Frequency Counting]].
> - [[concepts/heap|Heap]]: cây nhị phân lưu trong mảng, phần tử lớn nhất luôn ở đỉnh; thêm và lấy đỉnh O(log n).
> - **Thứ tự đẩy** (seq): một bộ đếm tăng dần, mỗi lần `push` lấy một số. Số lớn hơn nghĩa là được đẩy vào sau.
> - [[concepts/frequency-stacks|Frequency Stacks]] (ngăn theo tần suất): một ngăn xếp cho mỗi mức tần suất, cách giải O(1) của bài này.
> - `maxFreq`: tần suất lớn nhất đang có, cũng là số của ngăn cao nhất còn phần tử.

## Hình dung trước: thùng phiếu xếp theo chồng

Một buổi bình chọn món ăn yêu thích. Mỗi lần ai đó bầu cho một món, người kiểm phiếu không bỏ phiếu vào một hộp chung. Họ xem món đó đã có mấy phiếu, rồi đặt lá mới lên chồng mang đúng số thứ tự: phiếu thứ nhất của món đó lên chồng 1, phiếu thứ hai lên chồng 2, cứ thế. Muốn biết món đang dẫn đầu, chỉ cần nhìn chồng có số lớn nhất còn phiếu và lấy lá trên cùng. Hai món bằng phiếu thì lá của món được bầu gần đây hơn nằm trên.

Rút lá đó ra nghĩa là món đó mất một phiếu. Các phiếu cũ hơn của nó vẫn nằm yên ở các chồng thấp hơn, đúng chỗ của chúng. Khi chồng cao nhất hết phiếu, người kiểm phiếu chỉ cần nhìn xuống chồng ngay dưới.

| Đời thường | Khái niệm |
|---|---|
| Một lá phiếu cho một món | `push(val)` |
| Sổ ghi mỗi món đã có mấy phiếu | `freq[val]`, [[concepts/frequency-counting\|đếm tần suất]] |
| Phiếu thứ f của một món đặt lên chồng số f | ngăn `group[f]`, [[concepts/frequency-stacks\|ngăn theo tần suất]] |
| Chồng có số lớn nhất còn phiếu | `maxFreq` |
| Rút lá trên cùng của chồng cao nhất | `pop()` |
| Bằng phiếu thì lá của món được bầu sau nằm trên | hòa thì lấy giá trị vào sau |
| Phiếu cũ vẫn nằm ở chồng thấp hơn | bản sao ở các ngăn 1 tới f − 1 |
| Chồng cao nhất hết phiếu thì nhìn chồng ngay dưới | `maxFreq` giảm 1 |

```mermaid
flowchart TB
  A["push(val)"] --> B["freq[val] tăng 1,<br/>gọi là f"]
  B --> C["đặt val lên<br/>đỉnh ngăn f"]
  C --> D["f > maxFreq thì<br/>maxFreq = f"]
  D ~~~ E
  E["pop()"] --> F["lấy đỉnh<br/>ngăn maxFreq"]
  F --> G["freq[val] giảm 1"]
  G --> H["ngăn maxFreq rỗng<br/>thì maxFreq giảm 1"]
```

## Vấn đề: ngăn xếp lấy ra theo tần suất

Viết lớp `FreqStack` có hai thao tác. `push(val)` đẩy số nguyên `val` lên đỉnh. `pop()` gỡ ra và trả về giá trị đang có nhiều bản nhất trong ngăn xếp; nếu nhiều giá trị cùng có số bản lớn nhất thì lấy giá trị có bản nằm gần đỉnh nhất, và gỡ đúng bản đó. Giá trị nằm trong [0, 10⁹], tổng số lần gọi `push` và `pop` không quá 2 · 10⁴, và `pop` chỉ được gọi khi ngăn xếp còn phần tử. [Đề gốc LeetCode 895](https://leetcode.com/problems/maximum-frequency-stack/)

Ví dụ: đẩy lần lượt 5, 1, 5, 2, 1, 5 rồi pop sáu lần. Lần đầu ra 5 (ba bản). Lúc này 5 và 1 cùng có hai bản, và bản gần đỉnh nhất là 1, nên lần hai ra 1. Tiếp theo là 5, rồi mọi giá trị còn một bản và chúng ra theo thứ tự ngăn xếp thường: 2, 1, 5.

Mình từng nghĩ bài này cần một cấu trúc sắp xếp theo tần suất rồi theo thời gian, kiểu một cây hay một heap, và O(log n) là giới hạn. Hóa ra chỉ cần hash map và vài ngăn xếp thường. Chỗ khó là chấp nhận để cùng một giá trị nằm ở nhiều ngăn một lúc.

## Cơ chế

### Cách 1: quét từ đỉnh xuống

Giữ nguyên ngăn xếp như một mảng, kèm một hash map đếm số bản của từng giá trị. `push` thêm vào cuối mảng và tăng bộ đếm, O(1).

`pop` làm ba bước:

| Bước | Làm gì | Chi phí |
|---|---|---|
| 1 | tìm tần suất lớn nhất `maxF` trong bảng đếm | O(d), d là số giá trị khác nhau |
| 2 | đi từ đỉnh xuống, dừng ở phần tử đầu tiên có tần suất `maxF` | O(n) |
| 3 | gỡ phần tử đó khỏi mảng và giảm bộ đếm | O(n), phải dời các phần tử phía trên |

Đi từ đỉnh xuống tự giải quyết luật hòa: phần tử đầu tiên gặp được chính là bản gần đỉnh nhất. Nhưng bước 3 là gỡ ở **giữa** mảng, nên mọi phần tử phía trên phải dời xuống một ô. Mỗi `pop` tốn O(n).

### Cách 2: heap theo (tần suất, thứ tự đẩy)

Mỗi lần `push(val)`, tăng `count[val]` thành f rồi thêm bộ ba (f, seq, val) vào một [[concepts/heap|heap]] lớn nhất, so theo f trước rồi seq. Mỗi `pop` lấy đỉnh heap ra và đặt `count[val] = f − 1`.

Vì sao đúng: mỗi bộ ba ghi lại "lần đẩy đã đưa `val` lên tần suất f". Đỉnh heap là giá trị có tần suất lớn nhất; hòa thì seq lớn hơn thắng, tức lần đẩy gần đây hơn, cũng là bản gần đỉnh hơn. Lấy bộ ba đó ra thì heap còn lại đúng như thể lần đẩy đó chưa từng xảy ra: bộ ba (f − 1, …) của `val` vẫn nằm trong heap với seq cũ của nó. Không có bộ ba nào phải sửa.

Cả `push` và `pop` là O(log n), bộ nhớ O(n). Thiếu seq trong khóa so sánh là sai: Python so bộ `(−f, val)` sẽ phân xử hòa theo **giá trị**, không theo thời gian.

### Cách 3: một ngăn xếp cho mỗi tần suất

Bỏ heap đi. Thay vì so (f, seq) với mọi phần tử khác, mình chia phần tử theo f: ngăn `group[f]` chứa, theo thứ tự đẩy, mọi giá trị vào lúc chúng đạt tần suất f. Trong một ngăn, phần tử ở đỉnh có seq lớn nhất. Vậy đỉnh heap của cách 2 chính là đỉnh của ngăn `group[maxFreq]`.

| Thao tác | Làm gì | Chi phí |
|---|---|---|
| `push(val)` | `f = ++freq[val]`; nếu f > `maxFreq` thì `maxFreq = f`; đẩy `val` vào `group[f]` | O(1) |
| `pop()` | lấy đỉnh `val` của `group[maxFreq]`; `freq[val]--`; nếu ngăn đó rỗng thì `maxFreq--` | O(1) |

Lần theo ví dụ 4, 7, 4, 9, 7, 4 (một ca viết tay trong file code). Sau sáu lần đẩy, `freq` là {4: 3, 7: 2, 9: 1} và các ngăn như sau, đỉnh ở bên phải:

```mermaid
flowchart TB
  M["maxFreq = 3"] --> G3["ngăn 3: 4"]
  G3 --> G2["ngăn 2: 4, 7"]
  G2 --> G1["ngăn 1: 4, 7, 9"]
```

Số 4 có mặt ở cả ba ngăn, số 7 ở hai ngăn, số 9 ở một. Sáu lần pop:

| Lần pop | Lấy từ | Trả về | Các ngăn sau đó | `maxFreq` |
|---|---|---|---|---|
| 1 | ngăn 3 | 4 | ngăn 3 rỗng | 3 → 2 |
| 2 | ngăn 2 | 7 | ngăn 2: 4 | 2 |
| 3 | ngăn 2 | 4 | ngăn 2 rỗng | 2 → 1 |
| 4 | ngăn 1 | 9 | ngăn 1: 4, 7 | 1 |
| 5 | ngăn 1 | 7 | ngăn 1: 4 | 1 |
| 6 | ngăn 1 | 4 | rỗng | 1 → 0 |

Lần pop thứ hai cho thấy luật hòa: 4 và 7 cùng có hai bản, nhưng 7 đạt tần suất 2 sau 4 nên nằm trên trong ngăn 2.

**Vì sao `maxFreq` chỉ cần giảm 1.** Giá trị vừa lấy ra có tần suất `maxFreq`, nên trước đó nó đã đi qua mức `maxFreq − 1` và để lại một bản trong ngăn đó. Bản đó vẫn còn, nên ngăn `maxFreq − 1` không rỗng. Không có ngăn nào cao hơn `maxFreq`. Vậy tần suất lớn nhất mới đúng bằng `maxFreq − 1`, không cần quét.

**Vì sao giữ bản sao mà không chuyển giá trị giữa các ngăn.** Nếu mỗi giá trị chỉ được nằm ở một ngăn, `push` phải gỡ nó khỏi giữa ngăn f − 1, mất O(n). `pop` còn tệ hơn: phải trả nó về ngăn f − 1 đúng vị trí cũ, trong khi vị trí đó đã mất. Giữ bản sao thì cả hai việc biến mất: bản ở ngăn f − 1 nằm đúng chỗ ghi lại lúc nó đạt f − 1. Tổng số phần tử trong mọi ngăn cũng không phình ra: một giá trị có tần suất f chiếm đúng f chỗ, nên tổng bằng số phần tử đang có trong ngăn xếp.

[[problems/lfu-cache|LFU Cache]] cũng chia phần tử theo tần suất ([[concepts/frequency-buckets|ngăn tần suất]]), nhưng ở đó mỗi khóa chỉ nằm ở **một** ngăn và được chuyển bằng danh sách liên kết hai chiều. LFU phải gỡ một khóa bất kỳ khi nó được dùng lại. Ở bài này, mình chỉ lấy ra ở đỉnh ngăn cao nhất, nên bản sao là đủ.

| Cách | push | pop | Bộ nhớ |
|---|---|---|---|
| Quét từ đỉnh | O(1) | O(n) | O(n) |
| Heap (f, seq) | O(log n) | O(log n) | O(n) |
| Ngăn theo tần suất | O(1) | O(1) | O(n) |

### Đo: ba cách

Bản TypeScript đẩy n số (nửa đầu toàn số 0, nửa sau là các số khác nhau) rồi pop n lần. Số 0 có tần suất cao nhất nhưng nằm dưới đáy, nên cách quét phải đi qua cả nửa trên ở mỗi lần pop. Một lần chạy trên máy mình:

| Số lời gọi | Quét | Heap | Ngăn theo tần suất |
|---|---|---|---|
| 2 · 10⁴ (giới hạn của đề) | khoảng 250 ms | khoảng 4,5 ms | khoảng 1,4 ms |
| 4 · 10⁴ | khoảng 1 270 ms | khoảng 10 ms | khoảng 2 ms |

Gấp đôi số lời gọi làm cách quét chậm đi khoảng 5 lần, đúng kiểu O(n²) cho cả dãy. Ngay ở giới hạn của đề, nó đã chậm hơn ngăn theo tần suất khoảng 180 lần. Số ms đổi giữa các lần chạy, nên chỉ nên đọc tỉ lệ.

## Ví dụ chạy được

Mỗi file chạy ba cách trên 4 dãy viết tay (gồm ví dụ 4, 7, 4, 9, 7, 4 ở trên, xen kẽ push và pop, một giá trị đẩy ba lần, và giá trị biên 0 và 10⁹). Thêm 10 dãy 2 000 thao tác ngẫu nhiên với giá trị trong [0, 6) để hòa xảy ra liên tục; mỗi kết quả được so với một hàm mẫu đếm lại tần suất từ đầu ở mỗi lần pop.

[TypeScript](../code/neetcode-maximum-frequency-stack/solution.ts) · [Python](../code/neetcode-maximum-frequency-stack/solution.py) · [Go](../code/neetcode-maximum-frequency-stack/solution.go) · [Java](../code/neetcode-maximum-frequency-stack/solution.java) · [JavaScript](../code/neetcode-maximum-frequency-stack/solution.js) · [PHP](../code/neetcode-maximum-frequency-stack/solution.php) · [Rust](../code/neetcode-maximum-frequency-stack/solution.rs)

```ts
// Mỗi lớp có push(val) và pop() như đề: pop lấy ra giá trị xuất hiện nhiều nhất,
// hòa thì lấy giá trị được đẩy vào gần đây nhất.

// Cách 1: giữ nguyên ngăn xếp và bảng đếm, pop quét từ đỉnh xuống. O(n) mỗi pop.
class ScanFreqStack {
    private items: number[] = []
    private count = new Map<number, number>()
    push(val: number): void {
        this.items.push(val)
        this.count.set(val, (this.count.get(val) ?? 0) + 1)
    }
    pop(): number {
        let maxF = 0
        for (const c of this.count.values()) if (c > maxF) maxF = c
        // phần tử gần đỉnh nhất có tần suất maxF chính là đáp án
        let i = this.items.length - 1
        while (this.count.get(this.items[i]) !== maxF) i--
        const val = this.items[i]
        this.items.splice(i, 1) // dời mọi phần tử phía sau: O(n)
        const c = this.count.get(val)! - 1
        if (c === 0) this.count.delete(val)
        else this.count.set(val, c)
        return val
    }
}

// Cách 2: heap lớn nhất theo (tần suất lúc đẩy, thứ tự đẩy). O(log n) mỗi thao tác.
type Entry = [freq: number, seq: number, val: number]
function above(a: Entry, b: Entry): boolean {
    return a[0] !== b[0] ? a[0] > b[0] : a[1] > b[1]
}
class HeapFreqStack {
    private heap: Entry[] = []
    private count = new Map<number, number>()
    private seq = 0
    push(val: number): void {
        const f = (this.count.get(val) ?? 0) + 1
        this.count.set(val, f)
        const h = this.heap
        h.push([f, this.seq++, val])
        let i = h.length - 1 // vun lên
        while (i > 0) {
            const p = (i - 1) >> 1
            if (!above(h[i], h[p])) break
            ;[h[i], h[p]] = [h[p], h[i]]
            i = p
        }
    }
    pop(): number {
        const h = this.heap
        const top = h[0]
        const last = h.pop()!
        if (h.length > 0) {
            h[0] = last
            let i = 0 // vun xuống
            for (;;) {
                const l = 2 * i + 1, r = l + 1
                let best = i
                if (l < h.length && above(h[l], h[best])) best = l
                if (r < h.length && above(h[r], h[best])) best = r
                if (best === i) break
                ;[h[i], h[best]] = [h[best], h[i]]
                i = best
            }
        }
        this.count.set(top[2], top[0] - 1) // bản sao ở tần suất thấp hơn vẫn nằm trong heap
        return top[2]
    }
}

// Cách 3: một ngăn xếp cho mỗi tần suất. O(1) mỗi thao tác.
// Giá trị có tần suất f nằm trong cả f ngăn xếp 1, 2, …, f.
class FreqStack {
    private freq = new Map<number, number>()
    private group: number[][] = [[]] // group[f]: các giá trị lúc chạm tần suất f, theo thứ tự đẩy
    private maxFreq = 0
    push(val: number): void {
        const f = (this.freq.get(val) ?? 0) + 1
        this.freq.set(val, f)
        if (f > this.maxFreq) {
            this.maxFreq = f
            this.group.push([])
        }
        this.group[f].push(val)
    }
    pop(): number {
        const val = this.group[this.maxFreq].pop()!
        this.freq.set(val, this.freq.get(val)! - 1)
        // val vẫn còn một bản ở group[maxFreq - 1], nên maxFreq chỉ cần giảm 1
        if (this.group[this.maxFreq].length === 0) {
            this.group.pop()
            this.maxFreq--
        }
        return val
    }
}
```

```python
# Mỗi lớp có push(val) và pop() như đề: pop lấy ra giá trị xuất hiện nhiều nhất,
# hòa thì lấy giá trị được đẩy vào gần đây nhất.
import heapq
from collections import defaultdict


class ScanFreqStack:
    """Cách 1: giữ nguyên ngăn xếp và bảng đếm, pop quét từ đỉnh xuống. O(n) mỗi pop."""

    def __init__(self):
        self.items = []
        self.count = defaultdict(int)

    def push(self, val: int) -> None:
        self.items.append(val)
        self.count[val] += 1

    def pop(self) -> int:
        max_f = max(self.count.values())
        # phần tử gần đỉnh nhất có tần suất max_f chính là đáp án
        i = len(self.items) - 1
        while self.count[self.items[i]] != max_f:
            i -= 1
        val = self.items.pop(i)  # dời mọi phần tử phía sau: O(n)
        self.count[val] -= 1
        if self.count[val] == 0:
            del self.count[val]
        return val


class HeapFreqStack:
    """Cách 2: heap theo (tần suất lúc đẩy, thứ tự đẩy). O(log n) mỗi thao tác.
    heapq là heap nhỏ nhất, nên lưu số âm để phần tử lớn nhất nằm ở đỉnh."""

    def __init__(self):
        self.heap = []
        self.count = defaultdict(int)
        self.seq = 0

    def push(self, val: int) -> None:
        self.count[val] += 1
        heapq.heappush(self.heap, (-self.count[val], -self.seq, val))
        self.seq += 1

    def pop(self) -> int:
        neg_f, _, val = heapq.heappop(self.heap)
        self.count[val] = -neg_f - 1  # bản sao ở tần suất thấp hơn vẫn nằm trong heap
        return val


class FreqStack:
    """Cách 3: một ngăn xếp cho mỗi tần suất. O(1) mỗi thao tác.
    Giá trị có tần suất f nằm trong cả f ngăn xếp 1, 2, …, f."""

    def __init__(self):
        self.freq = defaultdict(int)
        self.group = [[]]  # group[f]: các giá trị lúc chạm tần suất f, theo thứ tự đẩy

    def push(self, val: int) -> None:
        self.freq[val] += 1
        f = self.freq[val]
        if f == len(self.group):
            self.group.append([])
        self.group[f].append(val)

    def pop(self) -> int:
        val = self.group[-1].pop()  # ngăn cuối là ngăn của tần suất lớn nhất
        self.freq[val] -= 1
        # val vẫn còn một bản ở ngăn ngay dưới, nên chỉ cần bỏ ngăn cuối khi nó rỗng
        if not self.group[-1]:
            self.group.pop()
        return val
```

```go
// Mỗi kiểu có Push(val) và Pop() như đề: Pop lấy ra giá trị xuất hiện nhiều nhất,
// hòa thì lấy giá trị được đẩy vào gần đây nhất.

// Cách 1: giữ nguyên ngăn xếp và bảng đếm, Pop quét từ đỉnh xuống. O(n) mỗi Pop.
type ScanFreqStack struct {
	items []int
	count map[int]int
}

func NewScanFreqStack() *ScanFreqStack { return &ScanFreqStack{count: map[int]int{}} }

func (s *ScanFreqStack) Push(val int) {
	s.items = append(s.items, val)
	s.count[val]++
}

func (s *ScanFreqStack) Pop() int {
	maxF := 0
	for _, c := range s.count {
		maxF = max(maxF, c)
	}
	// phần tử gần đỉnh nhất có tần suất maxF chính là đáp án
	i := len(s.items) - 1
	for s.count[s.items[i]] != maxF {
		i--
	}
	val := s.items[i]
	s.items = slices.Delete(s.items, i, i+1) // dời mọi phần tử phía sau: O(n)
	if s.count[val]--; s.count[val] == 0 {
		delete(s.count, val)
	}
	return val
}

// Cách 2: heap lớn nhất theo (tần suất lúc đẩy, thứ tự đẩy). O(log n) mỗi thao tác.
type entry struct{ freq, seq, val int }
type maxHeap []entry

func (h maxHeap) Len() int { return len(h) }
func (h maxHeap) Less(i, j int) bool {
	if h[i].freq != h[j].freq {
		return h[i].freq > h[j].freq
	}
	return h[i].seq > h[j].seq
}
func (h maxHeap) Swap(i, j int) { h[i], h[j] = h[j], h[i] }
func (h *maxHeap) Push(x any)   { *h = append(*h, x.(entry)) }
func (h *maxHeap) Pop() any {
	old := *h
	e := old[len(old)-1]
	*h = old[:len(old)-1]
	return e
}

type HeapFreqStack struct {
	h     maxHeap
	count map[int]int
	seq   int
}

func NewHeapFreqStack() *HeapFreqStack { return &HeapFreqStack{count: map[int]int{}} }

func (s *HeapFreqStack) Push(val int) {
	s.count[val]++
	heap.Push(&s.h, entry{s.count[val], s.seq, val})
	s.seq++
}

func (s *HeapFreqStack) Pop() int {
	e := heap.Pop(&s.h).(entry)
	s.count[e.val] = e.freq - 1 // bản sao ở tần suất thấp hơn vẫn nằm trong heap
	return e.val
}

// Cách 3: một ngăn xếp cho mỗi tần suất. O(1) mỗi thao tác.
// Giá trị có tần suất f nằm trong cả f ngăn xếp 1, 2, …, f.
type FreqStack struct {
	freq    map[int]int
	group   [][]int // group[f]: các giá trị lúc chạm tần suất f, theo thứ tự đẩy
	maxFreq int
}

func NewFreqStack() *FreqStack { return &FreqStack{freq: map[int]int{}, group: [][]int{nil}} }

func (s *FreqStack) Push(val int) {
	s.freq[val]++
	f := s.freq[val]
	if f > s.maxFreq {
		s.maxFreq = f
		s.group = append(s.group, nil)
	}
	s.group[f] = append(s.group[f], val) // phải gán lại: append có thể trả về mảng mới
}

func (s *FreqStack) Pop() int {
	top := s.group[s.maxFreq]
	val := top[len(top)-1]
	s.group[s.maxFreq] = top[:len(top)-1]
	s.freq[val]--
	// val vẫn còn một bản ở group[maxFreq-1], nên maxFreq chỉ cần giảm 1
	if len(s.group[s.maxFreq]) == 0 {
		s.group = s.group[:s.maxFreq]
		s.maxFreq--
	}
	return val
}
```

```java
// Mỗi lớp có push(val) và pop() như đề: pop lấy ra giá trị xuất hiện nhiều nhất,
// hòa thì lấy giá trị được đẩy vào gần đây nhất.
interface FS { void push(int val); int pop(); }

// Cách 1: giữ nguyên ngăn xếp và bảng đếm, pop quét từ đỉnh xuống. O(n) mỗi pop.
class ScanFreqStack implements FS {
    private final ArrayList<Integer> items = new ArrayList<>();
    private final HashMap<Integer, Integer> count = new HashMap<>();
    public void push(int val) {
        items.add(val);
        count.merge(val, 1, Integer::sum);
    }
    public int pop() {
        int maxF = 0;
        for (int c : count.values()) maxF = Math.max(maxF, c);
        // phần tử gần đỉnh nhất có tần suất maxF chính là đáp án
        int i = items.size() - 1;
        while (count.get(items.get(i)) != maxF) i--; // get trả Integer, so với int nên tự mở hộp
        int val = items.remove(i); // remove(int index): dời mọi phần tử phía sau, O(n)
        if (count.merge(val, -1, Integer::sum) == 0) count.remove(val);
        return val;
    }
}

// Cách 2: heap lớn nhất theo (tần suất lúc đẩy, thứ tự đẩy). O(log n) mỗi thao tác.
class HeapFreqStack implements FS {
    // mỗi phần tử: {tần suất, thứ tự đẩy, giá trị}
    private final PriorityQueue<int[]> heap = new PriorityQueue<>(
        (a, b) -> a[0] != b[0] ? Integer.compare(b[0], a[0]) : Integer.compare(b[1], a[1]));
    private final HashMap<Integer, Integer> count = new HashMap<>();
    private int seq = 0;
    public void push(int val) {
        int f = count.merge(val, 1, Integer::sum);
        heap.add(new int[] {f, seq++, val});
    }
    public int pop() {
        int[] top = heap.poll();
        count.put(top[2], top[0] - 1); // bản sao ở tần suất thấp hơn vẫn nằm trong heap
        return top[2];
    }
}

// Cách 3: một ngăn xếp cho mỗi tần suất. O(1) mỗi thao tác.
// Giá trị có tần suất f nằm trong cả f ngăn xếp 1, 2, …, f.
class FreqStack implements FS {
    private final HashMap<Integer, Integer> freq = new HashMap<>();
    // group.get(f): các giá trị lúc chạm tần suất f, theo thứ tự đẩy
    private final ArrayList<ArrayDeque<Integer>> group = new ArrayList<>(List.of(new ArrayDeque<>()));
    private int maxFreq = 0;
    public void push(int val) {
        int f = freq.merge(val, 1, Integer::sum);
        if (f > maxFreq) {
            maxFreq = f;
            group.add(new ArrayDeque<>());
        }
        group.get(f).push(val);
    }
    public int pop() {
        ArrayDeque<Integer> top = group.get(maxFreq);
        int val = top.pop();
        freq.merge(val, -1, Integer::sum);
        // val vẫn còn một bản ở group[maxFreq - 1], nên maxFreq chỉ cần giảm 1
        if (top.isEmpty()) group.remove(maxFreq--);
        return val;
    }
}
```

```js
// Mỗi lớp có push(val) và pop() như đề: pop lấy ra giá trị xuất hiện nhiều nhất,
// hòa thì lấy giá trị được đẩy vào gần đây nhất.

// Cách 1: giữ nguyên ngăn xếp và bảng đếm, pop quét từ đỉnh xuống. O(n) mỗi pop.
class ScanFreqStack {
    items = []
    count = new Map()
    push(val) {
        this.items.push(val)
        this.count.set(val, (this.count.get(val) ?? 0) + 1)
    }
    pop() {
        let maxF = 0
        for (const c of this.count.values()) if (c > maxF) maxF = c
        // phần tử gần đỉnh nhất có tần suất maxF chính là đáp án
        let i = this.items.length - 1
        while (this.count.get(this.items[i]) !== maxF) i--
        const val = this.items[i]
        this.items.splice(i, 1) // dời mọi phần tử phía sau: O(n)
        const c = this.count.get(val) - 1
        if (c === 0) this.count.delete(val)
        else this.count.set(val, c)
        return val
    }
}

// Cách 2: heap lớn nhất theo (tần suất lúc đẩy, thứ tự đẩy). O(log n) mỗi thao tác.
// Mỗi phần tử heap là [tần suất, thứ tự đẩy, giá trị].
function above(a, b) {
    return a[0] !== b[0] ? a[0] > b[0] : a[1] > b[1]
}
class HeapFreqStack {
    heap = []
    count = new Map()
    seq = 0
    push(val) {
        const f = (this.count.get(val) ?? 0) + 1
        this.count.set(val, f)
        const h = this.heap
        h.push([f, this.seq++, val])
        let i = h.length - 1 // vun lên
        while (i > 0) {
            const p = (i - 1) >> 1
            if (!above(h[i], h[p])) break
            ;[h[i], h[p]] = [h[p], h[i]]
            i = p
        }
    }
    pop() {
        const h = this.heap
        const top = h[0]
        const last = h.pop()
        if (h.length > 0) {
            h[0] = last
            let i = 0 // vun xuống
            for (;;) {
                const l = 2 * i + 1, r = l + 1
                let best = i
                if (l < h.length && above(h[l], h[best])) best = l
                if (r < h.length && above(h[r], h[best])) best = r
                if (best === i) break
                ;[h[i], h[best]] = [h[best], h[i]]
                i = best
            }
        }
        this.count.set(top[2], top[0] - 1) // bản sao ở tần suất thấp hơn vẫn nằm trong heap
        return top[2]
    }
}

// Cách 3: một ngăn xếp cho mỗi tần suất. O(1) mỗi thao tác.
// Giá trị có tần suất f nằm trong cả f ngăn xếp 1, 2, …, f.
class FreqStack {
    freq = new Map()
    group = [[]] // group[f]: các giá trị lúc chạm tần suất f, theo thứ tự đẩy
    maxFreq = 0
    push(val) {
        const f = (this.freq.get(val) ?? 0) + 1
        this.freq.set(val, f)
        if (f > this.maxFreq) {
            this.maxFreq = f
            this.group.push([])
        }
        this.group[f].push(val)
    }
    pop() {
        const val = this.group[this.maxFreq].pop()
        this.freq.set(val, this.freq.get(val) - 1)
        // val vẫn còn một bản ở group[maxFreq - 1], nên maxFreq chỉ cần giảm 1
        if (this.group[this.maxFreq].length === 0) {
            this.group.pop()
            this.maxFreq--
        }
        return val
    }
}
```

```php
// Mỗi lớp có push($val) và pop() như đề: pop lấy ra giá trị xuất hiện nhiều nhất,
// hòa thì lấy giá trị được đẩy vào gần đây nhất.

// Cách 1: giữ nguyên ngăn xếp và bảng đếm, pop quét từ đỉnh xuống. O(n) mỗi pop.
class ScanFreqStack {
    private array $items = [];
    private array $count = [];
    function push(int $val): void {
        $this->items[] = $val;
        $this->count[$val] = ($this->count[$val] ?? 0) + 1;
    }
    function pop(): int {
        $maxF = max($this->count);
        // phần tử gần đỉnh nhất có tần suất maxF chính là đáp án
        $i = count($this->items) - 1;
        while ($this->count[$this->items[$i]] !== $maxF) $i--;
        $val = $this->items[$i];
        array_splice($this->items, $i, 1); // dời mọi phần tử phía sau và đánh lại chỉ số: O(n)
        if (--$this->count[$val] === 0) unset($this->count[$val]);
        return $val;
    }
}

// Cách 2: heap lớn nhất theo (tần suất lúc đẩy, thứ tự đẩy). O(log n) mỗi thao tác.
// SplPriorityQueue lấy ra phần tử có độ ưu tiên lớn nhất; gói hai số vào một số nguyên:
// tần suất * 10^6 + thứ tự đẩy (cả hai đều ≤ 2·10^4 nên không đụng nhau).
class HeapFreqStack {
    private SplPriorityQueue $heap;
    private array $count = [];
    private int $seq = 0;
    function __construct() {
        $this->heap = new SplPriorityQueue();
        $this->heap->setExtractFlags(SplPriorityQueue::EXTR_BOTH);
    }
    function push(int $val): void {
        $f = $this->count[$val] = ($this->count[$val] ?? 0) + 1;
        $this->heap->insert($val, $f * 1_000_000 + $this->seq++);
    }
    function pop(): int {
        ['data' => $val, 'priority' => $p] = $this->heap->extract();
        $this->count[$val] = intdiv($p, 1_000_000) - 1; // bản sao ở tần suất thấp hơn vẫn nằm trong heap
        return $val;
    }
}

// Cách 3: một ngăn xếp cho mỗi tần suất. O(1) mỗi thao tác.
// Giá trị có tần suất f nằm trong cả f ngăn xếp 1, 2, …, f.
class FreqStack {
    private array $freq = [];
    private array $group = [[]]; // $group[f]: các giá trị lúc chạm tần suất f, theo thứ tự đẩy
    private int $maxFreq = 0;
    function push(int $val): void {
        $f = $this->freq[$val] = ($this->freq[$val] ?? 0) + 1;
        if ($f > $this->maxFreq) {
            $this->maxFreq = $f;
            $this->group[$f] = [];
        }
        $this->group[$f][] = $val; // ghi thẳng vào $this->group, không qua biến tạm (biến tạm là bản sao)
    }
    function pop(): int {
        $val = array_pop($this->group[$this->maxFreq]);
        $this->freq[$val]--;
        // val vẫn còn một bản ở group[maxFreq - 1], nên maxFreq chỉ cần giảm 1
        if (!$this->group[$this->maxFreq]) {
            unset($this->group[$this->maxFreq]);
            $this->maxFreq--;
        }
        return $val;
    }
}
```

```rust
// Mỗi kiểu có push(val) và pop() như đề: pop lấy ra giá trị xuất hiện nhiều nhất,
// hòa thì lấy giá trị được đẩy vào gần đây nhất.
trait Fs {
    fn push(&mut self, val: i32);
    fn pop(&mut self) -> i32;
}

// Cách 1: giữ nguyên ngăn xếp và bảng đếm, pop quét từ đỉnh xuống. O(n) mỗi pop.
#[derive(Default)]
struct ScanFreqStack {
    items: Vec<i32>,
    count: HashMap<i32, usize>,
}

impl Fs for ScanFreqStack {
    fn push(&mut self, val: i32) {
        self.items.push(val);
        *self.count.entry(val).or_insert(0) += 1;
    }
    fn pop(&mut self) -> i32 {
        let max_f = *self.count.values().max().unwrap();
        // phần tử gần đỉnh nhất có tần suất max_f chính là đáp án
        let i = self.items.iter().rposition(|v| self.count[v] == max_f).unwrap();
        let val = self.items.remove(i); // dời mọi phần tử phía sau: O(n)
        let c = self.count.get_mut(&val).unwrap();
        *c -= 1;
        if *c == 0 {
            self.count.remove(&val);
        }
        val
    }
}

// Cách 2: heap lớn nhất theo (tần suất lúc đẩy, thứ tự đẩy). O(log n) mỗi thao tác.
// BinaryHeap là heap lớn nhất và so tuple theo từng thành phần từ trái sang.
#[derive(Default)]
struct HeapFreqStack {
    heap: BinaryHeap<(usize, usize, i32)>,
    count: HashMap<i32, usize>,
    seq: usize,
}

impl Fs for HeapFreqStack {
    fn push(&mut self, val: i32) {
        let f = self.count.entry(val).or_insert(0);
        *f += 1;
        self.heap.push((*f, self.seq, val));
        self.seq += 1;
    }
    fn pop(&mut self) -> i32 {
        let (f, _, val) = self.heap.pop().unwrap();
        self.count.insert(val, f - 1); // bản sao ở tần suất thấp hơn vẫn nằm trong heap
        val
    }
}

// Cách 3: một ngăn xếp cho mỗi tần suất. O(1) mỗi thao tác.
// Giá trị có tần suất f nằm trong cả f ngăn xếp 1, 2, …, f.
// group[f - 1] là ngăn của tần suất f, nên ngăn cuối luôn là ngăn của tần suất lớn nhất.
#[derive(Default)]
struct FreqStack {
    freq: HashMap<i32, usize>,
    group: Vec<Vec<i32>>,
}

impl Fs for FreqStack {
    fn push(&mut self, val: i32) {
        let f = self.freq.entry(val).or_insert(0);
        *f += 1;
        if *f > self.group.len() {
            self.group.push(Vec::new());
        }
        self.group[*f - 1].push(val);
    }
    fn pop(&mut self) -> i32 {
        let top = self.group.last_mut().unwrap();
        let val = top.pop().unwrap();
        // top mượn self.group; kiểm tra rỗng xong mới đụng tới self.group lần nữa
        if top.is_empty() {
            self.group.pop(); // val vẫn còn một bản ở ngăn ngay dưới
        }
        *self.freq.get_mut(&val).unwrap() -= 1;
        val
    }
}
```

Mọi file in `14/14 ca đúng`. Bản TypeScript và JavaScript in thêm phép đo ở trên.

```text
$ node solution.ts
20000 lời gọi: quét 251.5 ms; heap 4.5 ms; ngăn theo tần suất 1.4 ms
40000 lời gọi: quét 1269.9 ms; heap 10.4 ms; ngăn theo tần suất 2.0 ms
14/14 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **"Pop xong phải chuyển giá trị xuống ngăn f − 1."** Không cần: bản ở ngăn f − 1 đã có từ lúc nó đạt f − 1, và nằm đúng vị trí. Chuyển thêm một bản nữa sẽ làm giá trị đó có hai bản ở cùng một ngăn và `pop` sai.
- **Quét lại để tìm `maxFreq` sau mỗi pop.** Đúng nhưng thừa, và biến pop thành O(số ngăn). Như phần Cơ chế, nó chỉ có thể giảm đúng 1.
- **Hòa thì lấy giá trị lớn hơn hoặc nhỏ hơn.** Luật hòa của đề là gần đỉnh nhất, tức đạt tần suất đó gần đây nhất. Trong heap, khóa so sánh phải có thứ tự đẩy; bộ `(f, val)` sẽ phân xử theo giá trị.
- **Python: bộ `(−f, val)` trong `heapq`, và `list.pop(i)`.** Cái đầu sai luật hòa như trên. Cái sau gỡ ở giữa list nên dời mọi phần tử phía sau, O(n); đó chính là chi phí của cách quét.
- **Java: so hai `Integer` bằng `==`.** Bộ đếm trong `HashMap<Integer, Integer>` là `Integer`. `count.get(a) == count.get(b)` so hai đối tượng, chỉ đúng khi giá trị nằm trong vùng cache −128 tới 127. File code so `count.get(x) != maxF` với `maxF` kiểu `int`, nên Java mở hộp và so số.
- **Go: `append` vào slice nằm trong slice khác.** `g := s.group[f]; g = append(g, val)` chỉ sửa biến `g`. Phải gán lại `s.group[f] = append(s.group[f], val)`.
- **PHP: biến tạm là bản sao.** `$g = $this->group[$f]; $g[] = $val;` không đổi `$this->group`. Ghi thẳng `$this->group[$f][] = $val`. Thêm nữa, tài liệu PHP nói `SplPriorityQueue` lấy ra các phần tử cùng độ ưu tiên theo thứ tự không xác định, nên bản PHP gói tần suất và thứ tự đẩy vào một số duy nhất `f * 10^6 + seq`.
- **Rust: giữ `last_mut()` rồi lại sửa cả `Vec`.** `let top = group.last_mut().unwrap();` mượn `group` để sửa. Gọi `group.pop()` trong khi `top` còn được dùng phía sau thì trình biên dịch báo `E0499`, mượn để sửa hai lần. File code kiểm `top.is_empty()` là lần dùng cuối của `top`, rồi mới `group.pop()`.
- **JavaScript không có heap dựng sẵn.** Cách 2 trong bản TS và JS phải tự viết phép vun lên và vun xuống.

## Câu hỏi tự kiểm tra

> [!question]- Đẩy 2, 2, 3, 3 rồi pop hai lần. Hai lần đó trả về gì?
> 3 rồi 2. Ngăn 2 là [2, 3] vì 3 đạt tần suất 2 sau 2. Pop đầu lấy 3; ngăn 2 còn [2] nên pop sau lấy 2.

> [!question]- Vì sao sau khi ngăn `maxFreq` rỗng, mình chỉ giảm `maxFreq` đi 1 mà không cần quét?
> Giá trị vừa lấy ra có tần suất `maxFreq`, nên nó còn một bản trong ngăn `maxFreq − 1`. Ngăn đó không rỗng, và không ngăn nào cao hơn, nên tần suất lớn nhất mới đúng bằng `maxFreq − 1`.

> [!question]- Trong cách heap, khi pop một bộ ba (f, seq, val), vì sao không phải sửa bộ ba nào khác của `val`?
> Mỗi bộ ba ghi một lần `val` đạt một mức tần suất. Pop bộ ba ở mức f thì `val` còn tần suất f − 1, và bộ ba ở mức f − 1 với seq cũ vẫn đúng như trước. Heap còn lại giống hệt heap của một ngăn xếp chưa từng có lần đẩy đó.

> [!question]- Ngăn xếp đang có n phần tử. Tổng số phần tử trong mọi ngăn tần suất là bao nhiêu?
> Đúng n. Giá trị có tần suất f nằm ở f ngăn, mỗi ngăn một bản, và tổng các tần suất là số phần tử. Bản sao không làm tốn thêm bộ nhớ so với chính ngăn xếp.

> [!question]- Nếu đề đổi luật hòa thành "lấy giá trị nhỏ nhất", cách 3 phải đổi gì?
> Trong mỗi ngăn, thứ tự đẩy không còn quyết định ai ra trước. Mỗi ngăn phải là một heap nhỏ nhất theo giá trị thay cho ngăn xếp, nên push và pop thành O(log n). Thứ tự vào sau ra trước là lý do ngăn xếp đủ dùng ở đề gốc.

## Tham khảo

- [LeetCode 895: Maximum Frequency Stack](https://leetcode.com/problems/maximum-frequency-stack/)
- [Python: heapq](https://docs.python.org/3/library/heapq.html). Heap nhỏ nhất, so bộ theo từng thành phần.
- [Java SE 21: PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html)
- [PHP: SplPriorityQueue::compare](https://www.php.net/manual/en/splpriorityqueue.compare.php). Ghi chú về các phần tử cùng độ ưu tiên.
- [Rust std: BinaryHeap](https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html)
