---
title: "Design Circular Queue"
description: "Hàng đợi sức chứa cố định k phần tử: từ mảng dời phần tử O(k), danh sách liên kết, tới bộ đệm vòng giữ chỉ số đầu và số phần tử, kèm lý do chỉ hai chỉ số đầu và đuôi không phân biệt được rỗng với đầy."
date: 2026-12-11
tags: [algorithms, neetcode, queue, design]
type: problem
lc: 622
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/design-circular-queue/
  - https://docs.python.org/3/library/collections.html#collections.deque
  - https://doc.rust-lang.org/std/collections/struct.VecDeque.html
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#floorMod(int,int)
  - https://doc.rust-lang.org/book/ch03-02-data-types.html#integer-overflow
---

> [!tldr] Đọc nhanh
> - Hàng đợi vào trước ra trước, tối đa k phần tử. Mảng thường thì `deQueue` phải dời mọi phần tử lên một ô, O(k). Danh sách liên kết thì O(1) nhưng mỗi lần thêm phải cấp một nút.
> - [[concepts/ring-buffer|Bộ đệm vòng]]: một mảng k ô cấp một lần, phần tử không bao giờ di chuyển. Chỉ có chỉ số đầu `head` đi vòng quanh mảng; ô ghi kế tiếp là `(head + count) % k`.
> - Nếu chỉ giữ hai chỉ số đầu và đuôi trên đúng k ô, hàng rỗng và hàng đầy cho **cùng một cặp số**. Phải thêm một thông tin: đếm số phần tử, hoặc cấp k + 1 ô và luôn bỏ trống một ô.
> - Bẫy hay gặp nhất là `Rear` với đuôi ở ô 0: `(0 − 1) % n` ra −1 trong hầu hết ngôn ngữ, và ra một ô sai trong Rust bản release.

> [!info] Bối cảnh
> Đây là bài LeetCode 622, thuộc [[posts/2026-12-11-neetcode-stack-queue-design|ga 10: Thiết kế stack và queue]] trên **tuyến NeetCode: Mảng và chuỗi**. Ga này tự dựng ngăn xếp và hàng đợi từ những mảnh đơn giản hơn. Bài này dựng hàng đợi trên một mảng có kích thước cố định. Bạn chỉ cần biết mảng, phép chia lấy dư và cách viết một lớp có vài phương thức.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Queue** (hàng đợi): vào trước ra trước (FIFO). Thêm ở cuối hàng, lấy ra ở đầu hàng.
> - **Sức chứa** k: số phần tử tối đa hàng đợi giữ được. Hàng đầy thì từ chối thêm.
> - [[concepts/ring-buffer|Ring buffer]] (bộ đệm vòng): mảng được coi như nối đuôi vào đầu; đi quá ô cuối thì quay về ô 0.
> - **Phép chia lấy dư** `%`: `i % k` luôn nằm trong [0, k) khi i không âm. Nó là thứ làm chỉ số "quấn vòng".
> - [[concepts/linked-list|Linked list]] (danh sách liên kết): chuỗi nút, mỗi nút giữ giá trị và con trỏ tới nút sau.
> - `head`: ô của phần tử đầu hàng. `count`: số phần tử đang có. `tail`: ô sẽ ghi phần tử kế tiếp.

## Hình dung trước: hàng ghế chờ xếp vòng tròn

Một phòng khám nhỏ có k chiếc ghế chờ xếp thành vòng tròn, đánh số 0 tới k − 1. Người tới sau ngồi vào ghế ngay sau người tới trước; đi hết vòng thì quay lại ghế 0. Y tá gọi người ở "ghế đầu hàng" vào khám rồi chuyển sự chú ý sang ghế kế tiếp. Không ai phải đổi ghế khi có người được gọi. Trên tường có một tấm bảng ghi hai con số: số ghế đầu hàng và số người đang chờ.

Nếu tấm bảng chỉ ghi "ghế đầu hàng" và "ghế trống kế tiếp", y tá sẽ bối rối. Phòng trống và phòng kín ghế đều cho hai số giống nhau, vì người cuối cùng ngồi kín đúng chỗ vòng tròn khép lại về ghế đầu.

| Đời thường | Khái niệm |
|---|---|
| k ghế xếp vòng, đánh số 0 tới k − 1 | mảng k ô, [[concepts/ring-buffer\|bộ đệm vòng]] |
| Ghế của người được gọi tiếp theo | `head` |
| Bảng ghi số người đang chờ | `count` |
| Người mới ngồi vào ghế (đầu hàng + số người) mod k | `enQueue`, ô `(head + count) % k` |
| Gọi người ở ghế đầu, chuyển sang ghế kế | `deQueue`, `head = (head + 1) % k` |
| Hết vòng thì quay về ghế 0 | phép chia lấy dư `% k` |
| Không ai đổi ghế khi người đầu hàng đi khám | không dời phần tử, khác mảng thường |
| Kín ghế thì người mới phải về | `enQueue` trả `false` khi đầy |
| Bảng chỉ ghi ghế đầu và ghế trống kế tiếp | `head` và `tail`: rỗng và đầy trùng số |

```mermaid
flowchart TB
  A["enQueue(x)"] --> B["count == k?"]
  B -->|"có"| C["trả về false"]
  B -->|"không"| D["ghi x vào ô<br/>(head + count) % k"]
  D --> E["count tăng 1,<br/>trả về true"]
```

## Vấn đề: hàng đợi trên k ô cố định

Viết lớp `MyCircularQueue` được tạo với sức chứa k, có sáu thao tác. `enQueue(value)` thêm vào cuối hàng, trả `true` nếu thêm được và `false` nếu hàng đã đầy. `deQueue()` bỏ phần tử đầu hàng, trả `false` nếu hàng rỗng. `Front()` và `Rear()` trả phần tử đầu và cuối hàng, hoặc −1 khi rỗng. `isEmpty()` và `isFull()` trả đúng như tên. Giới hạn: 1 ≤ k ≤ 1000, giá trị trong [0, 1000], tổng cộng không quá 3000 lời gọi. Đề không cho dùng hàng đợi dựng sẵn. [Đề gốc LeetCode 622](https://leetcode.com/problems/design-circular-queue/)

Ví dụ với k = 2: `Front()` ra −1 vì hàng rỗng. Thêm 7 rồi 8, cả hai được; thêm 9 thì `false` vì đã đầy. `deQueue()` bỏ 7, giờ thêm 9 được, và `Front()` là 8, `Rear()` là 9.

Mình từng nghĩ "vòng" là một cấu trúc đặc biệt nào đó. Hóa ra nó là một mảng thường, cộng một phép `%` để chỉ số đi quá cuối thì quay về đầu. Phần khó nằm ở chỗ đếm: hai chỉ số không đủ để biết hàng đang rỗng hay đang đầy.

## Cơ chế

### Cách 1: mảng thường, dời phần tử

Giữ các phần tử trong một mảng, phần tử đầu hàng ở ô 0. `enQueue` thêm vào cuối, O(1). `deQueue` bỏ ô 0, nên mọi phần tử còn lại phải dời lên một ô để phần tử kế tiếp về ô 0. Đó là O(n) với n phần tử đang có, tệ nhất O(k).

Nhiều ngôn ngữ giấu phép dời này sau một hàm ngắn: `list.pop(0)` của Python, `ArrayList.remove(0)` của Java, `array_shift` của PHP, `Vec::remove(0)` của Rust. Tài liệu Python nói thẳng list tốn O(n) cho `pop(0)` và gợi ý dùng `collections.deque`. Bản JS và TS dời bằng vòng lặp tự viết, để chi phí hiện rõ và không phụ thuộc cách engine cài `shift`.

### Cách 2: danh sách liên kết

Giữ con trỏ tới nút đầu và nút đuôi, cộng bộ đếm để biết đầy. `enQueue` gắn nút mới sau đuôi, `deQueue` dời con trỏ đầu sang nút kế. Cả hai O(1) và không có phần tử nào phải di chuyển.

Cái giá là bộ nhớ: mỗi lần `enQueue` cấp một nút mới, mỗi nút mang thêm một con trỏ, và nút cũ chờ bộ gom rác dọn. Đề đã cho sẵn sức chứa k, nên cấp một mảng k ô ngay từ đầu là đủ. Nhớ trường hợp hàng chỉ còn một phần tử: `deQueue` xong thì con trỏ đuôi cũng phải về rỗng, nếu không `Rear()` trả về phần tử đã bị bỏ.

### Cách 3: bộ đệm vòng, giữ đầu và số phần tử

Cấp một mảng `buf` đúng k ô. Phần tử không bao giờ di chuyển; chỉ có hai con số thay đổi:

| Thao tác | Làm gì |
|---|---|
| `enQueue(x)` | đầy thì trả `false`; không thì ghi x vào ô `(head + count) % k`, tăng `count` |
| `deQueue()` | rỗng thì trả `false`; không thì `head = (head + 1) % k`, giảm `count` |
| `Front()` | `buf[head]`, hoặc −1 khi rỗng |
| `Rear()` | `buf[(head + count − 1) % k]`, hoặc −1 khi rỗng |
| `isEmpty()`, `isFull()` | `count == 0`, `count == k` |

Phép `% k` làm chỉ số đi quá ô k − 1 thì quay về ô 0, nên mảng hoạt động như một vòng tròn:

```mermaid
flowchart TB
  S0["ô 0"] --> S1["ô 1"]
  S1 --> S2["ô 2"]
  S2 -->|"(2 + 1) % 3 = 0"| S0
```

Lần theo với k = 3:

| Thao tác | `buf` | `head` | `count` | Ghi chú |
|---|---|---|---|---|
| tạo | [_, _, _] | 0 | 0 | rỗng |
| `enQueue(10)` | [10, _, _] | 0 | 1 | ghi ô (0 + 0) % 3 = 0 |
| `enQueue(20)` | [10, 20, _] | 0 | 2 | ghi ô 1 |
| `enQueue(30)` | [10, 20, 30] | 0 | 3 | đầy |
| `deQueue()` | [10, 20, 30] | 1 | 2 | 10 vẫn nằm trong mảng nhưng không còn thuộc hàng |
| `enQueue(40)` | [40, 20, 30] | 1 | 3 | ghi ô (1 + 2) % 3 = 0, đè lên 10 |
| `Front()`, `Rear()` | | | | 20 và `buf[(1 + 3 − 1) % 3] = buf[0]` = 40 |

`deQueue` không xóa gì khỏi mảng. Ô cũ vẫn giữ giá trị, nhưng nó nằm ngoài đoạn [head, head + count) nên không ai đọc tới, và lần ghi sau sẽ đè lên. Mọi thao tác O(1), bộ nhớ đúng k ô.

### Cách 3b: chỉ giữ đầu và đuôi, bỏ trống một ô

Một biến thể phổ biến không giữ `count` mà giữ `tail`, ô sẽ ghi phần tử kế tiếp. Trên đúng k ô, nó không chạy được. Bản TypeScript in ra cặp (head, tail) với tail = (head + count) % k của một hàng k = 3 lúc rỗng và lúc đầy:

```text
k=3, rỗng: head=0 tail=0; đầy: head=0 tail=0
```

Lý do là phép đếm: với một `head` cố định, `tail` chỉ có k giá trị, nhưng số phần tử có k + 1 khả năng (0, 1, …, k). Hai khả năng phải dùng chung một giá trị của `tail`, và đó là rỗng với đầy. Muốn phân biệt thì phải thêm một thông tin. Cách 3 thêm `count`. Cách 3b cấp k + 1 ô và quy ước luôn bỏ trống một ô:

- rỗng khi `head == tail`;
- đầy khi `(tail + 1) % (k + 1) == head`, tức đuôi đứng ngay trước đầu;
- `Rear()` là `buf[(tail − 1 + n) % n]` với n = k + 1. Phần `+ n` là để `tail = 0` không cho ra chỉ số âm.

Cách 3b tốn thêm một ô, đổi lại mỗi biến chỉ do một thao tác sửa: `enQueue` chỉ đổi `tail`, `deQueue` chỉ đổi `head`. Ở cách 3, cả hai thao tác đều sửa `count`. Với bài này, hai cách đều đúng và nhanh như nhau.

| Cách | enQueue | deQueue | Front / Rear | Bộ nhớ |
|---|---|---|---|---|
| Mảng dời phần tử | O(1) | O(k) | O(1) | k ô |
| Danh sách liên kết | O(1), cấp một nút | O(1) | O(1) | n nút, mỗi nút thêm một con trỏ |
| Bộ đệm vòng, head + count | O(1) | O(1) | O(1) | k ô |
| Bộ đệm vòng, head + tail | O(1) | O(1) | O(1) | k + 1 ô |

`VecDeque` của Rust là một bộ đệm vòng tự nới khi đầy, và tài liệu của nó nói đúng như vậy. Bài này chỉ khác ở chỗ sức chứa cố định, nên không bao giờ phải nới.

### Đo: dời phần tử và bộ đệm vòng

Bản TypeScript đổ đầy k phần tử, rồi làm k lần cặp (`deQueue`, `enQueue`). Mỗi `deQueue` của mảng thường phải dời k − 1 phần tử. Một lần chạy trên máy mình:

| k | Mảng dời phần tử | Danh sách liên kết | Head + count | Head + tail |
|---|---|---|---|---|
| 10 000 | khoảng 29 ms | khoảng 0,9 ms | khoảng 0,5 ms | khoảng 0,5 ms |
| 20 000 | khoảng 116 ms | khoảng 2,6 ms | khoảng 0,5 ms | khoảng 0,4 ms |

Gấp đôi k làm mảng dời phần tử chậm đi khoảng 4 lần: k lần, mỗi lần dời k phần tử, là O(k²). Ở giới hạn của đề (k ≤ 1000, 3000 lời gọi) thì cả bốn cách đều qua; khác biệt chỉ hiện ra khi hàng dài. Số ms đổi giữa các lần chạy, nên chỉ nên đọc tỉ lệ.

## Ví dụ chạy được

Mỗi file chạy bốn cách (bản Rust cũng có danh sách liên kết, dùng `Rc<RefCell<…>>`) trên 2 dãy viết tay: k = 2 với đủ sáu thao tác lúc rỗng, lúc đầy và sau khi quấn vòng, và k = 1 với giá trị biên 0. Thêm 12 dãy 300 thao tác ngẫu nhiên với k từ 1 tới 8; mỗi kết quả được so với một hàm mẫu dùng mảng chỉ thêm vào cuối và một chỉ số đầu chỉ tăng, không quấn vòng.

[TypeScript](../code/neetcode-design-circular-queue/solution.ts) · [Python](../code/neetcode-design-circular-queue/solution.py) · [Go](../code/neetcode-design-circular-queue/solution.go) · [Java](../code/neetcode-design-circular-queue/solution.java) · [JavaScript](../code/neetcode-design-circular-queue/solution.js) · [PHP](../code/neetcode-design-circular-queue/solution.php) · [Rust](../code/neetcode-design-circular-queue/solution.rs)

```ts
// Mỗi lớp có enQueue, deQueue, Front, Rear, isEmpty, isFull như đề; sức chứa k cố định.
// Front và Rear trả -1 khi hàng đợi rỗng.

// Cách 1: mảng thường, deQueue dời mọi phần tử lên một ô. O(k) mỗi deQueue.
class ShiftQueue {
    private items: number[] = []
    private k: number
    constructor(k: number) { this.k = k }
    enQueue(value: number): boolean {
        if (this.items.length === this.k) return false
        this.items.push(value)
        return true
    }
    deQueue(): boolean {
        const n = this.items.length
        if (n === 0) return false
        for (let i = 1; i < n; i++) this.items[i - 1] = this.items[i] // dời tay, đúng O(n)
        this.items.length = n - 1
        return true
    }
    Front(): number { return this.items.length === 0 ? -1 : this.items[0] }
    Rear(): number { return this.items.length === 0 ? -1 : this.items[this.items.length - 1] }
    isEmpty(): boolean { return this.items.length === 0 }
    isFull(): boolean { return this.items.length === this.k }
}

// Cách 2: danh sách liên kết đơn có con trỏ đầu và đuôi. O(1), nhưng mỗi lần enQueue cấp một nút.
type QNode = { value: number; next: QNode | null }
class LinkedQueue {
    private head: QNode | null = null
    private tail: QNode | null = null
    private size = 0
    private k: number
    constructor(k: number) { this.k = k }
    enQueue(value: number): boolean {
        if (this.size === this.k) return false
        const node: QNode = { value, next: null }
        if (this.tail === null) this.head = node
        else this.tail.next = node
        this.tail = node
        this.size++
        return true
    }
    deQueue(): boolean {
        if (this.head === null) return false
        this.head = this.head.next
        if (this.head === null) this.tail = null // vừa lấy phần tử cuối cùng
        this.size--
        return true
    }
    Front(): number { return this.head === null ? -1 : this.head.value }
    Rear(): number { return this.tail === null ? -1 : this.tail.value }
    isEmpty(): boolean { return this.size === 0 }
    isFull(): boolean { return this.size === this.k }
}

// Cách 3: bộ đệm vòng, giữ chỉ số đầu và số phần tử. O(1), một mảng k ô cấp một lần.
class MyCircularQueue {
    private buf: number[]
    private head = 0  // ô của phần tử đầu
    private count = 0 // số phần tử đang có
    private k: number
    constructor(k: number) {
        this.k = k
        this.buf = new Array(k).fill(0)
    }
    enQueue(value: number): boolean {
        if (this.count === this.k) return false
        this.buf[(this.head + this.count) % this.k] = value // ô ngay sau phần tử cuối, quấn về 0
        this.count++
        return true
    }
    deQueue(): boolean {
        if (this.count === 0) return false
        this.head = (this.head + 1) % this.k
        this.count--
        return true
    }
    Front(): number { return this.count === 0 ? -1 : this.buf[this.head] }
    Rear(): number { return this.count === 0 ? -1 : this.buf[(this.head + this.count - 1) % this.k] }
    isEmpty(): boolean { return this.count === 0 }
    isFull(): boolean { return this.count === this.k }
}

// Cách 3b: chỉ giữ hai chỉ số head và tail, mảng k + 1 ô, luôn bỏ trống một ô.
// head === tail nghĩa là rỗng; tail đứng ngay trước head nghĩa là đầy.
class SlackQueue {
    private buf: number[]
    private head = 0 // ô của phần tử đầu
    private tail = 0 // ô sẽ ghi phần tử kế tiếp
    constructor(k: number) { this.buf = new Array(k + 1).fill(0) }
    enQueue(value: number): boolean {
        if (this.isFull()) return false
        this.buf[this.tail] = value
        this.tail = (this.tail + 1) % this.buf.length
        return true
    }
    deQueue(): boolean {
        if (this.isEmpty()) return false
        this.head = (this.head + 1) % this.buf.length
        return true
    }
    Front(): number { return this.isEmpty() ? -1 : this.buf[this.head] }
    Rear(): number {
        const n = this.buf.length
        return this.isEmpty() ? -1 : this.buf[(this.tail - 1 + n) % n] // + n để không ra số âm
    }
    isEmpty(): boolean { return this.head === this.tail }
    isFull(): boolean { return (this.tail + 1) % this.buf.length === this.head }
}
```

```python
# Mỗi lớp có enQueue, deQueue, Front, Rear, isEmpty, isFull như đề; sức chứa k cố định.
# Front và Rear trả -1 khi hàng đợi rỗng.


class ShiftQueue:
    """Cách 1: list thường, deQueue dời mọi phần tử lên một ô. O(k) mỗi deQueue."""

    def __init__(self, k: int):
        self.k = k
        self.items = []

    def enQueue(self, value: int) -> bool:
        if len(self.items) == self.k:
            return False
        self.items.append(value)
        return True

    def deQueue(self) -> bool:
        if not self.items:
            return False
        self.items.pop(0)  # dời mọi phần tử còn lại lên một ô: O(n)
        return True

    def Front(self) -> int:
        return self.items[0] if self.items else -1

    def Rear(self) -> int:
        return self.items[-1] if self.items else -1

    def isEmpty(self) -> bool:
        return not self.items

    def isFull(self) -> bool:
        return len(self.items) == self.k


class Node:
    __slots__ = ("value", "next")

    def __init__(self, value: int):
        self.value = value
        self.next = None


class LinkedQueue:
    """Cách 2: danh sách liên kết đơn có con trỏ đầu và đuôi. O(1), mỗi enQueue cấp một nút."""

    def __init__(self, k: int):
        self.k = k
        self.head = self.tail = None
        self.size = 0

    def enQueue(self, value: int) -> bool:
        if self.size == self.k:
            return False
        node = Node(value)
        if self.tail is None:
            self.head = node
        else:
            self.tail.next = node
        self.tail = node
        self.size += 1
        return True

    def deQueue(self) -> bool:
        if self.head is None:
            return False
        self.head = self.head.next
        if self.head is None:  # vừa lấy phần tử cuối cùng
            self.tail = None
        self.size -= 1
        return True

    def Front(self) -> int:
        return -1 if self.head is None else self.head.value

    def Rear(self) -> int:
        return -1 if self.tail is None else self.tail.value

    def isEmpty(self) -> bool:
        return self.size == 0

    def isFull(self) -> bool:
        return self.size == self.k


class MyCircularQueue:
    """Cách 3: bộ đệm vòng, giữ chỉ số đầu và số phần tử. O(1), một list k ô cấp một lần."""

    def __init__(self, k: int):
        self.k = k
        self.buf = [0] * k
        self.head = 0  # ô của phần tử đầu
        self.count = 0  # số phần tử đang có

    def enQueue(self, value: int) -> bool:
        if self.count == self.k:
            return False
        self.buf[(self.head + self.count) % self.k] = value  # ô ngay sau phần tử cuối, quấn về 0
        self.count += 1
        return True

    def deQueue(self) -> bool:
        if self.count == 0:
            return False
        self.head = (self.head + 1) % self.k
        self.count -= 1
        return True

    def Front(self) -> int:
        return -1 if self.count == 0 else self.buf[self.head]

    def Rear(self) -> int:
        return -1 if self.count == 0 else self.buf[(self.head + self.count - 1) % self.k]

    def isEmpty(self) -> bool:
        return self.count == 0

    def isFull(self) -> bool:
        return self.count == self.k


class SlackQueue:
    """Cách 3b: chỉ giữ head và tail, list k + 1 ô, luôn bỏ trống một ô.
    head == tail nghĩa là rỗng; tail đứng ngay trước head nghĩa là đầy."""

    def __init__(self, k: int):
        self.buf = [0] * (k + 1)
        self.head = 0  # ô của phần tử đầu
        self.tail = 0  # ô sẽ ghi phần tử kế tiếp

    def enQueue(self, value: int) -> bool:
        if self.isFull():
            return False
        self.buf[self.tail] = value
        self.tail = (self.tail + 1) % len(self.buf)
        return True

    def deQueue(self) -> bool:
        if self.isEmpty():
            return False
        self.head = (self.head + 1) % len(self.buf)
        return True

    def Front(self) -> int:
        return -1 if self.isEmpty() else self.buf[self.head]

    def Rear(self) -> int:
        # Python: (-1) % n là n - 1, nên không cần cộng n như các ngôn ngữ khác
        return -1 if self.isEmpty() else self.buf[(self.tail - 1) % len(self.buf)]

    def isEmpty(self) -> bool:
        return self.head == self.tail

    def isFull(self) -> bool:
        return (self.tail + 1) % len(self.buf) == self.head
```

```go
// Mỗi kiểu có EnQueue, DeQueue, Front, Rear, IsEmpty, IsFull như đề; sức chứa k cố định.
// Front và Rear trả -1 khi hàng đợi rỗng.

// Cách 1: slice thường, DeQueue dời mọi phần tử lên một ô. O(k) mỗi DeQueue.
type ShiftQueue struct {
	items []int
	k     int
}

func NewShiftQueue(k int) *ShiftQueue { return &ShiftQueue{k: k} }

func (q *ShiftQueue) EnQueue(value int) bool {
	if len(q.items) == q.k {
		return false
	}
	q.items = append(q.items, value)
	return true
}

func (q *ShiftQueue) DeQueue() bool {
	if len(q.items) == 0 {
		return false
	}
	// copy dời mọi phần tử lên một ô: O(n). Viết q.items = q.items[1:] thì không dời gì,
	// nhưng các ô đầu mảng bị bỏ phí cho tới khi append hết chỗ và cấp mảng mới.
	copy(q.items, q.items[1:])
	q.items = q.items[:len(q.items)-1]
	return true
}

func (q *ShiftQueue) Front() int {
	if len(q.items) == 0 {
		return -1
	}
	return q.items[0]
}

func (q *ShiftQueue) Rear() int {
	if len(q.items) == 0 {
		return -1
	}
	return q.items[len(q.items)-1]
}

func (q *ShiftQueue) IsEmpty() bool { return len(q.items) == 0 }
func (q *ShiftQueue) IsFull() bool  { return len(q.items) == q.k }

// Cách 2: danh sách liên kết đơn có con trỏ đầu và đuôi. O(1), nhưng mỗi EnQueue cấp một nút.
type node struct {
	value int
	next  *node
}

type LinkedQueue struct {
	head, tail *node
	size, k    int
}

func NewLinkedQueue(k int) *LinkedQueue { return &LinkedQueue{k: k} }

func (q *LinkedQueue) EnQueue(value int) bool {
	if q.size == q.k {
		return false
	}
	n := &node{value: value}
	if q.tail == nil {
		q.head = n
	} else {
		q.tail.next = n
	}
	q.tail = n
	q.size++
	return true
}

func (q *LinkedQueue) DeQueue() bool {
	if q.head == nil {
		return false
	}
	q.head = q.head.next
	if q.head == nil { // vừa lấy phần tử cuối cùng
		q.tail = nil
	}
	q.size--
	return true
}

func (q *LinkedQueue) Front() int {
	if q.head == nil {
		return -1
	}
	return q.head.value
}

func (q *LinkedQueue) Rear() int {
	if q.tail == nil {
		return -1
	}
	return q.tail.value
}

func (q *LinkedQueue) IsEmpty() bool { return q.size == 0 }
func (q *LinkedQueue) IsFull() bool  { return q.size == q.k }

// Cách 3: bộ đệm vòng, giữ chỉ số đầu và số phần tử. O(1), một mảng k ô cấp một lần.
type MyCircularQueue struct {
	buf   []int
	head  int // ô của phần tử đầu
	count int // số phần tử đang có
}

func Constructor(k int) MyCircularQueue { return MyCircularQueue{buf: make([]int, k)} }

func (q *MyCircularQueue) EnQueue(value int) bool {
	if q.count == len(q.buf) {
		return false
	}
	q.buf[(q.head+q.count)%len(q.buf)] = value // ô ngay sau phần tử cuối, quấn về 0
	q.count++
	return true
}

func (q *MyCircularQueue) DeQueue() bool {
	if q.count == 0 {
		return false
	}
	q.head = (q.head + 1) % len(q.buf)
	q.count--
	return true
}

func (q *MyCircularQueue) Front() int {
	if q.count == 0 {
		return -1
	}
	return q.buf[q.head]
}

func (q *MyCircularQueue) Rear() int {
	if q.count == 0 {
		return -1
	}
	return q.buf[(q.head+q.count-1)%len(q.buf)]
}

func (q *MyCircularQueue) IsEmpty() bool { return q.count == 0 }
func (q *MyCircularQueue) IsFull() bool  { return q.count == len(q.buf) }

// Cách 3b: chỉ giữ head và tail, mảng k + 1 ô, luôn bỏ trống một ô.
// head == tail nghĩa là rỗng; tail đứng ngay trước head nghĩa là đầy.
type SlackQueue struct {
	buf        []int
	head, tail int // tail: ô sẽ ghi phần tử kế tiếp
}

func NewSlackQueue(k int) *SlackQueue { return &SlackQueue{buf: make([]int, k+1)} }

func (q *SlackQueue) EnQueue(value int) bool {
	if q.IsFull() {
		return false
	}
	q.buf[q.tail] = value
	q.tail = (q.tail + 1) % len(q.buf)
	return true
}

func (q *SlackQueue) DeQueue() bool {
	if q.IsEmpty() {
		return false
	}
	q.head = (q.head + 1) % len(q.buf)
	return true
}

func (q *SlackQueue) Front() int {
	if q.IsEmpty() {
		return -1
	}
	return q.buf[q.head]
}

func (q *SlackQueue) Rear() int {
	if q.IsEmpty() {
		return -1
	}
	n := len(q.buf)
	return q.buf[(q.tail-1+n)%n] // Go: -1 % n là -1, nên phải cộng n
}

func (q *SlackQueue) IsEmpty() bool { return q.head == q.tail }
func (q *SlackQueue) IsFull() bool  { return (q.tail+1)%len(q.buf) == q.head }
```

```java
// Mỗi lớp có enQueue, deQueue, Front, Rear, isEmpty, isFull như đề; sức chứa k cố định.
// Front và Rear trả -1 khi hàng đợi rỗng.
interface CQ {
    boolean enQueue(int value);
    boolean deQueue();
    int Front();
    int Rear();
    boolean isEmpty();
    boolean isFull();
}

// Cách 1: ArrayList, deQueue bỏ phần tử đầu và dời mọi phần tử còn lại lên một ô. O(k) mỗi deQueue.
class ShiftQueue implements CQ {
    private final ArrayList<Integer> items = new ArrayList<>();
    private final int k;
    ShiftQueue(int k) { this.k = k; }
    public boolean enQueue(int value) {
        if (items.size() == k) return false;
        items.add(value);
        return true;
    }
    public boolean deQueue() {
        if (items.isEmpty()) return false;
        items.remove(0); // remove(int index): dời mọi phần tử phía sau, O(n)
        return true;
    }
    public int Front() { return items.isEmpty() ? -1 : items.get(0); }
    public int Rear() { return items.isEmpty() ? -1 : items.get(items.size() - 1); }
    public boolean isEmpty() { return items.isEmpty(); }
    public boolean isFull() { return items.size() == k; }
}

// Cách 2: danh sách liên kết đơn có con trỏ đầu và đuôi. O(1), nhưng mỗi enQueue cấp một nút.
class LinkedQueue implements CQ {
    private static final class Node {
        final int value;
        Node next;
        Node(int value) { this.value = value; }
    }
    private Node head, tail;
    private int size;
    private final int k;
    LinkedQueue(int k) { this.k = k; }
    public boolean enQueue(int value) {
        if (size == k) return false;
        Node node = new Node(value);
        if (tail == null) head = node;
        else tail.next = node;
        tail = node;
        size++;
        return true;
    }
    public boolean deQueue() {
        if (head == null) return false;
        head = head.next;
        if (head == null) tail = null; // vừa lấy phần tử cuối cùng
        size--;
        return true;
    }
    public int Front() { return head == null ? -1 : head.value; }
    public int Rear() { return tail == null ? -1 : tail.value; }
    public boolean isEmpty() { return size == 0; }
    public boolean isFull() { return size == k; }
}

// Cách 3: bộ đệm vòng, giữ chỉ số đầu và số phần tử. O(1), một mảng int k ô cấp một lần.
class MyCircularQueue implements CQ {
    private final int[] buf;
    private int head = 0;  // ô của phần tử đầu
    private int count = 0; // số phần tử đang có
    MyCircularQueue(int k) { buf = new int[k]; }
    public boolean enQueue(int value) {
        if (count == buf.length) return false;
        buf[(head + count) % buf.length] = value; // ô ngay sau phần tử cuối, quấn về 0
        count++;
        return true;
    }
    public boolean deQueue() {
        if (count == 0) return false;
        head = (head + 1) % buf.length;
        count--;
        return true;
    }
    public int Front() { return count == 0 ? -1 : buf[head]; }
    public int Rear() { return count == 0 ? -1 : buf[(head + count - 1) % buf.length]; }
    public boolean isEmpty() { return count == 0; }
    public boolean isFull() { return count == buf.length; }
}

// Cách 3b: chỉ giữ head và tail, mảng k + 1 ô, luôn bỏ trống một ô.
// head == tail nghĩa là rỗng; tail đứng ngay trước head nghĩa là đầy.
class SlackQueue implements CQ {
    private final int[] buf;
    private int head = 0; // ô của phần tử đầu
    private int tail = 0; // ô sẽ ghi phần tử kế tiếp
    SlackQueue(int k) { buf = new int[k + 1]; }
    public boolean enQueue(int value) {
        if (isFull()) return false;
        buf[tail] = value;
        tail = (tail + 1) % buf.length;
        return true;
    }
    public boolean deQueue() {
        if (isEmpty()) return false;
        head = (head + 1) % buf.length;
        return true;
    }
    public int Front() { return isEmpty() ? -1 : buf[head]; }
    public int Rear() { return isEmpty() ? -1 : buf[Math.floorMod(tail - 1, buf.length)]; } // (-1) % n là -1 trong Java
    public boolean isEmpty() { return head == tail; }
    public boolean isFull() { return (tail + 1) % buf.length == head; }
}
```

```js
// Mỗi lớp có enQueue, deQueue, Front, Rear, isEmpty, isFull như đề; sức chứa k cố định.
// Front và Rear trả -1 khi hàng đợi rỗng.

// Cách 1: mảng thường, deQueue dời mọi phần tử lên một ô. O(k) mỗi deQueue.
class ShiftQueue {
    items = []
    constructor(k) { this.k = k }
    enQueue(value) {
        if (this.items.length === this.k) return false
        this.items.push(value)
        return true
    }
    deQueue() {
        const n = this.items.length
        if (n === 0) return false
        for (let i = 1; i < n; i++) this.items[i - 1] = this.items[i] // dời tay, đúng O(n)
        this.items.length = n - 1
        return true
    }
    Front() { return this.items.length === 0 ? -1 : this.items[0] }
    Rear() { return this.items.length === 0 ? -1 : this.items[this.items.length - 1] }
    isEmpty() { return this.items.length === 0 }
    isFull() { return this.items.length === this.k }
}

// Cách 2: danh sách liên kết đơn có con trỏ đầu và đuôi. O(1), nhưng mỗi lần enQueue cấp một nút.
class LinkedQueue {
    head = null
    tail = null
    size = 0
    constructor(k) { this.k = k }
    enQueue(value) {
        if (this.size === this.k) return false
        const node = { value, next: null }
        if (this.tail === null) this.head = node
        else this.tail.next = node
        this.tail = node
        this.size++
        return true
    }
    deQueue() {
        if (this.head === null) return false
        this.head = this.head.next
        if (this.head === null) this.tail = null // vừa lấy phần tử cuối cùng
        this.size--
        return true
    }
    Front() { return this.head === null ? -1 : this.head.value }
    Rear() { return this.tail === null ? -1 : this.tail.value }
    isEmpty() { return this.size === 0 }
    isFull() { return this.size === this.k }
}

// Cách 3: bộ đệm vòng, giữ chỉ số đầu và số phần tử. O(1), một mảng k ô cấp một lần.
class MyCircularQueue {
    head = 0  // ô của phần tử đầu
    count = 0 // số phần tử đang có
    constructor(k) {
        this.k = k
        this.buf = new Array(k).fill(0)
    }
    enQueue(value) {
        if (this.count === this.k) return false
        this.buf[(this.head + this.count) % this.k] = value // ô ngay sau phần tử cuối, quấn về 0
        this.count++
        return true
    }
    deQueue() {
        if (this.count === 0) return false
        this.head = (this.head + 1) % this.k
        this.count--
        return true
    }
    Front() { return this.count === 0 ? -1 : this.buf[this.head] }
    Rear() { return this.count === 0 ? -1 : this.buf[(this.head + this.count - 1) % this.k] }
    isEmpty() { return this.count === 0 }
    isFull() { return this.count === this.k }
}

// Cách 3b: chỉ giữ hai chỉ số head và tail, mảng k + 1 ô, luôn bỏ trống một ô.
// head === tail nghĩa là rỗng; tail đứng ngay trước head nghĩa là đầy.
class SlackQueue {
    head = 0 // ô của phần tử đầu
    tail = 0 // ô sẽ ghi phần tử kế tiếp
    constructor(k) { this.buf = new Array(k + 1).fill(0) }
    enQueue(value) {
        if (this.isFull()) return false
        this.buf[this.tail] = value
        this.tail = (this.tail + 1) % this.buf.length
        return true
    }
    deQueue() {
        if (this.isEmpty()) return false
        this.head = (this.head + 1) % this.buf.length
        return true
    }
    Front() { return this.isEmpty() ? -1 : this.buf[this.head] }
    Rear() {
        const n = this.buf.length
        return this.isEmpty() ? -1 : this.buf[(this.tail - 1 + n) % n] // + n để không ra số âm
    }
    isEmpty() { return this.head === this.tail }
    isFull() { return (this.tail + 1) % this.buf.length === this.head }
}
```

```php
// Mỗi lớp có enQueue, deQueue, Front, Rear, isEmpty, isFull như đề; sức chứa k cố định.
// Front và Rear trả -1 khi hàng đợi rỗng.

// Cách 1: mảng thường, deQueue bỏ phần tử đầu và đánh lại chỉ số. O(k) mỗi deQueue.
class ShiftQueue {
    private array $items = [];
    function __construct(private int $k) {}
    function enQueue(int $value): bool {
        if (count($this->items) === $this->k) return false;
        $this->items[] = $value;
        return true;
    }
    function deQueue(): bool {
        if (!$this->items) return false;
        array_shift($this->items); // đánh lại chỉ số 0, 1, 2… cho mọi phần tử còn lại: O(n)
        return true;
    }
    function Front(): int { return $this->items ? $this->items[0] : -1; }
    function Rear(): int { return $this->items ? $this->items[count($this->items) - 1] : -1; }
    function isEmpty(): bool { return !$this->items; }
    function isFull(): bool { return count($this->items) === $this->k; }
}

// Cách 2: danh sách liên kết đơn có con trỏ đầu và đuôi. O(1), nhưng mỗi enQueue cấp một nút.
class QNode {
    public ?QNode $next = null;
    function __construct(public int $value) {}
}
class LinkedQueue {
    private ?QNode $head = null;
    private ?QNode $tail = null;
    private int $size = 0;
    function __construct(private int $k) {}
    function enQueue(int $value): bool {
        if ($this->size === $this->k) return false;
        $node = new QNode($value);
        if ($this->tail === null) $this->head = $node;
        else $this->tail->next = $node;
        $this->tail = $node;
        $this->size++;
        return true;
    }
    function deQueue(): bool {
        if ($this->head === null) return false;
        $this->head = $this->head->next;
        if ($this->head === null) $this->tail = null; // vừa lấy phần tử cuối cùng
        $this->size--;
        return true;
    }
    function Front(): int { return $this->head?->value ?? -1; }
    function Rear(): int { return $this->tail?->value ?? -1; }
    function isEmpty(): bool { return $this->size === 0; }
    function isFull(): bool { return $this->size === $this->k; }
}

// Cách 3: bộ đệm vòng, giữ chỉ số đầu và số phần tử. O(1), một mảng k ô cấp một lần.
class MyCircularQueue {
    private array $buf;
    private int $head = 0;  // ô của phần tử đầu
    private int $count = 0; // số phần tử đang có
    function __construct(private int $k) { $this->buf = array_fill(0, $k, 0); }
    function enQueue(int $value): bool {
        if ($this->count === $this->k) return false;
        $this->buf[($this->head + $this->count) % $this->k] = $value; // ô ngay sau phần tử cuối, quấn về 0
        $this->count++;
        return true;
    }
    function deQueue(): bool {
        if ($this->count === 0) return false;
        $this->head = ($this->head + 1) % $this->k;
        $this->count--;
        return true;
    }
    function Front(): int { return $this->count === 0 ? -1 : $this->buf[$this->head]; }
    function Rear(): int {
        return $this->count === 0 ? -1 : $this->buf[($this->head + $this->count - 1) % $this->k];
    }
    function isEmpty(): bool { return $this->count === 0; }
    function isFull(): bool { return $this->count === $this->k; }
}

// Cách 3b: chỉ giữ head và tail, mảng k + 1 ô, luôn bỏ trống một ô.
// head === tail nghĩa là rỗng; tail đứng ngay trước head nghĩa là đầy.
class SlackQueue {
    private array $buf;
    private int $n;        // k + 1 ô
    private int $head = 0; // ô của phần tử đầu
    private int $tail = 0; // ô sẽ ghi phần tử kế tiếp
    function __construct(int $k) {
        $this->n = $k + 1;
        $this->buf = array_fill(0, $this->n, 0);
    }
    function enQueue(int $value): bool {
        if ($this->isFull()) return false;
        $this->buf[$this->tail] = $value;
        $this->tail = ($this->tail + 1) % $this->n;
        return true;
    }
    function deQueue(): bool {
        if ($this->isEmpty()) return false;
        $this->head = ($this->head + 1) % $this->n;
        return true;
    }
    function Front(): int { return $this->isEmpty() ? -1 : $this->buf[$this->head]; }
    function Rear(): int {
        return $this->isEmpty() ? -1 : $this->buf[($this->tail - 1 + $this->n) % $this->n]; // + n: -1 % n là -1
    }
    function isEmpty(): bool { return $this->head === $this->tail; }
    function isFull(): bool { return ($this->tail + 1) % $this->n === $this->head; }
}
```

```rust
// Mỗi kiểu có en_queue, de_queue, front, rear, is_empty, is_full như đề; sức chứa k cố định.
// front và rear trả -1 khi hàng đợi rỗng.
trait Cq {
    fn en_queue(&mut self, value: i32) -> bool;
    fn de_queue(&mut self) -> bool;
    fn front(&self) -> i32;
    fn rear(&self) -> i32;
    fn is_empty(&self) -> bool;
    fn is_full(&self) -> bool;
}

// Cách 1: Vec thường, de_queue bỏ phần tử đầu và dời mọi phần tử còn lại lên một ô. O(k) mỗi de_queue.
struct ShiftQueue {
    items: Vec<i32>,
    k: usize,
}

impl Cq for ShiftQueue {
    fn en_queue(&mut self, value: i32) -> bool {
        if self.items.len() == self.k {
            return false;
        }
        self.items.push(value);
        true
    }
    fn de_queue(&mut self) -> bool {
        if self.items.is_empty() {
            return false;
        }
        self.items.remove(0); // dời mọi phần tử phía sau: O(n)
        true
    }
    fn front(&self) -> i32 {
        self.items.first().copied().unwrap_or(-1)
    }
    fn rear(&self) -> i32 {
        self.items.last().copied().unwrap_or(-1)
    }
    fn is_empty(&self) -> bool {
        self.items.is_empty()
    }
    fn is_full(&self) -> bool {
        self.items.len() == self.k
    }
}

// Cách 2: danh sách liên kết đơn có con trỏ đầu và đuôi. O(1), nhưng mỗi en_queue cấp một nút.
// Nút cuối được hai chỗ cùng trỏ tới (nút trước nó và tail), mà Box chỉ có một chủ,
// nên dùng Rc (nhiều chủ, đếm tham chiếu) và RefCell (sửa next qua tham chiếu dùng chung).
struct LNode {
    value: i32,
    next: Option<Rc<RefCell<LNode>>>,
}

struct LinkedQueue {
    head: Option<Rc<RefCell<LNode>>>,
    tail: Option<Rc<RefCell<LNode>>>,
    size: usize,
    k: usize,
}

impl Cq for LinkedQueue {
    fn en_queue(&mut self, value: i32) -> bool {
        if self.size == self.k {
            return false;
        }
        let node = Rc::new(RefCell::new(LNode { value, next: None }));
        match self.tail.take() {
            Some(t) => t.borrow_mut().next = Some(Rc::clone(&node)),
            None => self.head = Some(Rc::clone(&node)),
        }
        self.tail = Some(node);
        self.size += 1;
        true
    }
    fn de_queue(&mut self) -> bool {
        match self.head.take() {
            None => false,
            Some(h) => {
                self.head = h.borrow_mut().next.take();
                if self.head.is_none() {
                    self.tail = None; // vừa lấy phần tử cuối cùng
                }
                self.size -= 1;
                true
            }
        }
    }
    fn front(&self) -> i32 {
        self.head.as_ref().map_or(-1, |h| h.borrow().value)
    }
    fn rear(&self) -> i32 {
        self.tail.as_ref().map_or(-1, |t| t.borrow().value)
    }
    fn is_empty(&self) -> bool {
        self.size == 0
    }
    fn is_full(&self) -> bool {
        self.size == self.k
    }
}

// Cách 3: bộ đệm vòng, giữ chỉ số đầu và số phần tử. O(1), một Vec k ô cấp một lần.
struct MyCircularQueue {
    buf: Vec<i32>,
    head: usize,  // ô của phần tử đầu
    count: usize, // số phần tử đang có
}

impl MyCircularQueue {
    fn new(k: i32) -> Self {
        MyCircularQueue { buf: vec![0; k as usize], head: 0, count: 0 }
    }
}

impl Cq for MyCircularQueue {
    fn en_queue(&mut self, value: i32) -> bool {
        if self.count == self.buf.len() {
            return false;
        }
        let k = self.buf.len();
        self.buf[(self.head + self.count) % k] = value; // ô ngay sau phần tử cuối, quấn về 0
        self.count += 1;
        true
    }
    fn de_queue(&mut self) -> bool {
        if self.count == 0 {
            return false;
        }
        self.head = (self.head + 1) % self.buf.len();
        self.count -= 1;
        true
    }
    fn front(&self) -> i32 {
        if self.count == 0 { -1 } else { self.buf[self.head] }
    }
    fn rear(&self) -> i32 {
        if self.count == 0 { -1 } else { self.buf[(self.head + self.count - 1) % self.buf.len()] }
    }
    fn is_empty(&self) -> bool {
        self.count == 0
    }
    fn is_full(&self) -> bool {
        self.count == self.buf.len()
    }
}

// Cách 3b: chỉ giữ head và tail, Vec k + 1 ô, luôn bỏ trống một ô.
// head == tail nghĩa là rỗng; tail đứng ngay trước head nghĩa là đầy.
struct SlackQueue {
    buf: Vec<i32>,
    head: usize, // ô của phần tử đầu
    tail: usize, // ô sẽ ghi phần tử kế tiếp
}

impl Cq for SlackQueue {
    fn en_queue(&mut self, value: i32) -> bool {
        if self.is_full() {
            return false;
        }
        self.buf[self.tail] = value;
        self.tail = (self.tail + 1) % self.buf.len();
        true
    }
    fn de_queue(&mut self) -> bool {
        if self.is_empty() {
            return false;
        }
        self.head = (self.head + 1) % self.buf.len();
        true
    }
    fn front(&self) -> i32 {
        if self.is_empty() { -1 } else { self.buf[self.head] }
    }
    fn rear(&self) -> i32 {
        // usize không âm được: tail - 1 khi tail = 0 sẽ panic, nên cộng n trước rồi mới trừ
        let n = self.buf.len();
        if self.is_empty() { -1 } else { self.buf[(self.tail + n - 1) % n] }
    }
    fn is_empty(&self) -> bool {
        self.head == self.tail
    }
    fn is_full(&self) -> bool {
        (self.tail + 1) % self.buf.len() == self.head
    }
}
```

Mọi file in `14/14 ca đúng`. Bản TypeScript và JavaScript in thêm cặp (head, tail) và phép đo ở trên.

```text
$ node solution.ts
k=3, rỗng: head=0 tail=0; đầy: head=0 tail=0
k=10000: dời mảng 29.4 ms; danh sách liên kết 0.9 ms; bộ đệm vòng 0.5 ms; bỏ trống một ô 0.5 ms
k=20000: dời mảng 115.9 ms; danh sách liên kết 2.6 ms; bộ đệm vòng 0.5 ms; bỏ trống một ô 0.4 ms
14/14 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Chỉ giữ `head` và `tail` trên đúng k ô.** Rỗng và đầy cùng ra `head == tail`. Giữ thêm `count`, một cờ "đầy", hoặc cấp k + 1 ô.
- **`Rear()` đọc `buf[tail]`.** `tail` là ô **sẽ** ghi, không phải ô của phần tử cuối. Phần tử cuối ở `tail − 1`, quấn vòng.
- **Phần dư của số âm.** `(tail − 1) % n` với `tail = 0` cho −1 trong JavaScript, Java, Go và PHP, và chỉ số −1 thì văng lỗi hoặc ra `undefined`. Python cho n − 1 nên tình cờ đúng. Viết `(tail − 1 + n) % n`, hoặc `Math.floorMod` trong Java.
- **Rust: `tail − 1` với `usize`.** Mình chạy thử: bản debug panic "attempt to subtract with overflow". Bản release (`-O`) không kiểm tràn, nên `0 − 1` quấn thành `usize::MAX`, và `usize::MAX % n` lặng lẽ ra một ô: với n = 4 tình cờ đúng ô 3, với n = 3 ra ô 0 thay vì ô 2. Cộng n trước rồi mới trừ.
- **Quên đưa con trỏ đuôi về rỗng.** Trong danh sách liên kết, `deQueue` phần tử cuối cùng mà không đặt `tail = null` thì `Rear()` vẫn trả phần tử đã bỏ, và lần `enQueue` sau gắn nút mới vào một nút không còn trong hàng.
- **Python `list.pop(0)`, Java `ArrayList.remove(0)`, PHP `array_shift`.** Trông như O(1) nhưng đều dời hoặc đánh lại chỉ số cho mọi phần tử còn lại, O(n). Khi cần một hàng đợi thật trong Python, dùng `collections.deque`.
- **Go: `q.items = q.items[1:]`.** Không dời gì nên nhanh, nhưng các ô đầu mảng bên dưới bị bỏ phí cho tới khi `append` hết chỗ và cấp mảng mới. Đó là một cấu trúc khác với "mảng dời phần tử"; bản Go dùng `copy` để dời thật.
- **TypeScript chạy thẳng bằng Node.** Node chỉ bỏ kiểu đi chứ không biên dịch, nên cú pháp `constructor(private k: number)` báo `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`. Bản TS khai báo trường rồi gán trong constructor.

## Câu hỏi tự kiểm tra

> [!question]- Bộ đệm vòng k = 4, `head = 3`, `count = 2`. Phần tử nằm ở những ô nào, và lần `enQueue` kế tiếp ghi vào ô nào?
> Ở ô 3 và ô 0 (3 + 1 = 4 quấn về 0). Lần `enQueue` kế tiếp ghi vào ô (3 + 2) % 4 = 1.

> [!question]- Vì sao chỉ hai chỉ số `head` và `tail` trên đúng k ô không đủ để biết hàng rỗng hay đầy?
> Với một `head` cố định, `tail` chỉ có k giá trị, còn số phần tử có k + 1 khả năng từ 0 tới k. Rỗng (0 phần tử) và đầy (k phần tử) phải dùng chung `tail = head`. Cần thêm `count` hoặc một ô bỏ trống.

> [!question]- Biến thể k + 1 ô với k = 3: `head = 2`, `tail = 1`. Hàng đầy chưa, và phần tử nằm ở đâu?
> Đầy: (1 + 1) % 4 = 2 bằng `head`. Ba phần tử nằm ở ô 2, 3, 0; ô 1 là ô luôn bỏ trống.

> [!question]- Cách mảng dời phần tử qua được giới hạn của đề không? Khi nào nó thành vấn đề?
> Qua được: k ≤ 1000 và tối đa 3000 lời gọi, nên tối đa khoảng 3 · 10⁶ lần dời. Nó thành vấn đề khi hàng dài và dùng liên tục: phép đo ở trên cho thấy thời gian tăng theo k², khoảng 4 lần khi k gấp đôi.

> [!question]- Trong cách 3, `deQueue` không xóa giá trị khỏi mảng. Vì sao điều đó không gây sai?
> Chỉ các ô trong đoạn từ `head`, dài `count` ô (quấn vòng), mới thuộc hàng. Ô vừa bỏ nằm ngoài đoạn đó nên không thao tác nào đọc nó, và lần `enQueue` sau sẽ ghi đè lên.

## Tham khảo

- [LeetCode 622: Design Circular Queue](https://leetcode.com/problems/design-circular-queue/)
- [Python: collections.deque](https://docs.python.org/3/library/collections.html#collections.deque). Đoạn nói list tốn O(n) cho `pop(0)` và `insert(0, v)`.
- [Rust std: VecDeque](https://doc.rust-lang.org/std/collections/struct.VecDeque.html), hàng đợi hai đầu cài bằng bộ đệm vòng tự nới.
- [Java SE 21: Math.floorMod](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#floorMod(int,int))
- [The Rust Programming Language: Integer Overflow](https://doc.rust-lang.org/book/ch03-02-data-types.html#integer-overflow). Bản debug panic, bản release quấn vòng.
