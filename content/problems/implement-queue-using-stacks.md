---
title: "Implement Queue using Stacks"
description: "Dựng một hàng đợi vào trước ra trước chỉ bằng hai ngăn xếp: từ cách đổ qua đổ về ở mỗi lần lấy, tốn O(n), tới hai ngăn lười mà mỗi phần tử chỉ bị đổ một lần, nên n thao tác tốn O(n) dù có lần lấy phải dời cả hàng."
date: 2026-12-11
tags: [algorithms, neetcode, stack, queue, design]
type: problem
lc: 232
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/implement-queue-using-stacks/
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Stack.html
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html
  - https://docs.python.org/3/tutorial/datastructures.html#using-lists-as-stacks
  - https://doc.rust-lang.org/std/vec/struct.Vec.html#method.pop
---

> [!tldr] Đọc nhanh
> - Ngăn xếp trả ra phần tử **mới nhất**, hàng đợi phải trả ra phần tử **cũ nhất**. Đổ hết một ngăn xếp sang ngăn thứ hai thì thứ tự lật ngược, và phần tử cũ nhất nằm trên đỉnh.
> - Cách ngây thơ đổ qua rồi đổ về ở mỗi lần lấy: mỗi `pop` tốn O(n). Đẩy 10⁴ rồi lấy hết phải dời 10⁸ lần.
> - Cách đúng là [[concepts/two-stack-queue|hàng đợi hai ngăn xếp]]: `push` luôn vào ngăn **inbox**, `pop` và `peek` luôn lấy ở ngăn **outbox**, và chỉ khi outbox rỗng mới đổ cả inbox sang. Cùng phép thử chỉ dời 10⁴ lần.
> - Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): mỗi thao tác là [[concepts/amortized-o1|O(1) khấu hao]]. Nhưng một lần `pop` riêng lẻ vẫn có thể dời cả hàng: mình đo được một lần đổ 10⁶ phần tử.

> [!info] Bối cảnh
> Đây là bài LeetCode 232, thuộc [[posts/2026-12-11-neetcode-stack-queue-design|ga 10: Thiết kế stack và queue]] trên **tuyến NeetCode: Mảng và chuỗi**. Bài này là bài neo của ga: nó cho thấy rõ nhất ý "đổi chiều thứ tự bằng cách đổ từ ngăn này sang ngăn kia". Bạn chỉ cần biết [[concepts/stack|ngăn xếp]] là gì (đã gặp ở [[posts/2026-11-23-neetcode-stack|ga 6: Ngăn xếp]]) và cách viết một lớp có vài phương thức.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/stack|Ngăn xếp]] (stack): vào sau ra trước (LIFO). Chỉ thêm, xem và lấy ở **đỉnh**.
> - **Hàng đợi** (queue): vào trước ra trước (FIFO). Thêm ở **cuối**, xem và lấy ở **đầu**.
> - **Đổ** (pour): lấy từng phần tử khỏi đỉnh ngăn này rồi đẩy lên ngăn kia, tới khi ngăn đầu rỗng. Thứ tự bị lật ngược.
> - **inbox / outbox**: tên mình đặt cho hai ngăn. Inbox nhận phần tử mới, outbox giữ phần tử sắp ra.
> - [[concepts/amortized-o1|Amortized O(1)]] (O(1) khấu hao): có lời gọi đắt, nhưng chia tổng chi phí của cả dãy n lời gọi cho n thì mỗi lời gọi vẫn là hằng số.
> - [[concepts/aggregate-analysis|Aggregate analysis]] (phân tích gộp): cách chứng minh khấu hao bằng cách đếm tổng chi phí của cả dãy thao tác, thay vì từng thao tác.

## Hình dung trước: hai khay hồ sơ trên bàn sếp

Thư ký đặt hồ sơ mới lên **khay "mới đến"**, tờ nào đến sau thì nằm trên. Sếp muốn ký theo thứ tự đến, tờ cũ nhất trước, nhưng chỉ lấy được tờ trên cùng của một khay. Thư ký úp ngược cả khay "mới đến" sang **khay "chờ ký"**: giờ tờ cũ nhất nằm trên cùng. Sếp cứ ký lần lượt từ khay chờ ký. Hồ sơ mới vẫn đặt vào khay mới đến, và chỉ khi khay chờ ký hết sạch thì thư ký mới úp tiếp.

Một thư ký vụng sẽ úp sang, đưa sếp tờ trên cùng, rồi úp ngược trở lại sau **mỗi** chữ ký. Đúng thứ tự, nhưng mỗi chữ ký phải lật cả chồng hai lần.

| Đời thường | Khái niệm |
|---|---|
| Khay "mới đến", tờ mới đặt lên trên | inbox: ngăn xếp nhận `push` |
| Khay "chờ ký", sếp lấy tờ trên cùng | outbox: `pop` và `peek` lấy ở đây |
| Úp cả khay mới đến sang khay chờ ký | đổ: thứ tự bị lật ngược |
| Chỉ úp khi khay chờ ký đã hết | [[concepts/two-stack-queue\|hàng đợi hai ngăn xếp]], đổ lười |
| Có buổi úp một lần cả trăm tờ, nhưng mỗi tờ chỉ bị úp một lần | [[concepts/amortized-o1\|O(1) khấu hao]] |
| Úp sang rồi úp về sau mỗi chữ ký | cách 1, O(n) mỗi lần lấy |

```mermaid
flowchart TB
  A["pop() hoặc peek()"]
  B["outbox rỗng?"]
  C["đổ hết inbox<br/>sang outbox"]
  D["lấy hoặc xem<br/>đỉnh outbox"]
  P["push(x)"]
  Q["đẩy x vào inbox"]
  P --> Q
  A --> B
  B -- "có" --> C --> D
  B -- "không" --> D
```

## Vấn đề: hàng đợi mà chỉ có ngăn xếp

Viết lớp `MyQueue` hoạt động như một hàng đợi vào trước ra trước, có bốn phương thức: `push(x)` thêm x vào cuối hàng, `pop()` bỏ phần tử ở đầu hàng và trả nó về, `peek()` trả phần tử ở đầu hàng mà không bỏ, `empty()` trả về hàng có rỗng không. Bên trong chỉ được dùng ngăn xếp, và chỉ qua các thao tác chuẩn của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, hỏi kích thước, hỏi rỗng. Giá trị x từ 1 tới 9, có tối đa 100 lời gọi, và `pop`, `peek` không bao giờ được gọi khi hàng rỗng. Câu hỏi thêm: làm sao cho mỗi thao tác là O(1) khấu hao, tức n thao tác tốn tổng cộng O(n) dù có thao tác riêng lẻ tốn hơn. [Đề gốc LeetCode 232](https://leetcode.com/problems/implement-queue-using-stacks/)

Ví dụ: đẩy 1, đẩy 2, xem đầu được 1, lấy được 1, hỏi rỗng được `false`.

Mình từng nghĩ "đổ sang ngăn thứ hai" là một bước phải làm ở mỗi lần lấy, rồi đổ về để giữ nguyên trạng. Hóa ra không cần đổ về: phần tử đã sang outbox thì đã đúng thứ tự ra, và cứ để nó nằm đó. Chỗ còn lại là hiểu vì sao một lần đổ cả hàng không làm cả dãy thao tác chậm đi.

## Cơ chế

### Đổ một ngăn sang ngăn kia lật ngược thứ tự

Đẩy 1, 2, 3 vào ngăn s1: đáy là 1, đỉnh là 3. Lấy từng phần tử khỏi đỉnh s1 và đẩy sang s2: 3 vào trước, rồi 2, rồi 1. Giờ đỉnh s2 là 1, phần tử vào hàng sớm nhất. Đó là toàn bộ mẹo của bài: hai lần "vào sau ra trước" liên tiếp thành "vào trước ra trước".

### Cách 1: đổ qua rồi đổ về ở mỗi lần lấy

Giữ mọi phần tử trong s1. `push` chỉ đẩy vào s1, O(1). `pop` đổ hết s1 sang s2, lấy đỉnh s2, rồi đổ hết s2 về s1 để lần sau `push` vẫn đẩy vào đúng chỗ. `peek` làm như `pop` nhưng chỉ xem đỉnh.

Một lần `pop` khi hàng có s phần tử dời s phần tử sang rồi s − 1 phần tử về, tức 2s − 1 lần dời: O(n). Đẩy n phần tử rồi lấy hết tốn 1 + 3 + 5 + … + (2n − 1) = n² lần dời. Bộ nhớ O(n).

### Cách 2: giữ s1 luôn theo thứ tự hàng đợi

Đảo vai: trả giá lúc ghi thay vì lúc đọc. Mỗi `push(x)` đổ hết s1 sang s2, đẩy x vào s1 (lúc này rỗng, nên x nằm đáy), rồi đổ s2 về lại. Đỉnh s1 luôn là phần tử cũ nhất, nên `pop` và `peek` là O(1). `push` vào hàng có s phần tử dời 2s lần: O(n). Đẩy n rồi lấy hết tốn n(n − 1) lần dời, cũng cỡ n².

### Cách 3: hai ngăn lười

Ý nhận ra ở trên: phần tử đã sang s2 thì đã đúng thứ tự ra, không cần đổ về. Gọi s1 là **inbox**, s2 là **outbox**:

| Thao tác | Làm gì | Chi phí một lần |
|---|---|---|
| `push(x)` | đẩy x vào inbox | O(1) |
| `pop()` | nếu outbox rỗng thì đổ hết inbox sang; rồi lấy đỉnh outbox | O(1) khấu hao, O(n) xấu nhất |
| `peek()` | như `pop` nhưng chỉ xem đỉnh outbox | O(1) khấu hao, O(n) xấu nhất |
| `empty()` | inbox **và** outbox cùng rỗng | O(1) |

Lần theo dãy đẩy 1, đẩy 2, lấy, đẩy 3, lấy, lấy (ngăn viết từ đáy tới đỉnh):

| Bước | inbox | outbox | Trả về |
|---|---|---|---|
| đẩy 1, đẩy 2 | 1, 2 | rỗng | |
| lấy: outbox rỗng nên đổ | rỗng | 2, 1 → lấy 1 → còn 2 | 1 |
| đẩy 3 | 3 | 2 | |
| lấy: outbox còn 2, không đổ | 3 | rỗng | 2 |
| lấy: outbox rỗng nên đổ | rỗng | 3 → lấy 3 | 3 |

Vì sao chỉ được đổ khi outbox **rỗng**: ở bước "đẩy 3", nếu mình đổ inbox sang ngay thì outbox thành 2, 3 với 3 ở đỉnh, và lần lấy kế tiếp trả 3 thay vì 2. Mình thử bỏ điều kiện đó trong một bản sao của file TypeScript: chỉ còn 1/8 ca đúng.

### Vì sao n thao tác chỉ tốn O(n)

Dùng [[concepts/aggregate-analysis|phân tích gộp]]: thay vì hỏi một lần `pop` tốn bao nhiêu, mình đếm xem **mỗi phần tử** bị đụng tới bao nhiêu lần trong cả đời nó. Một phần tử được đẩy vào inbox một lần, rời inbox một lần (lúc đổ), vào outbox một lần, rời outbox một lần (lúc bị `pop`). Nó không bao giờ quay lại inbox. Vậy mỗi phần tử tốn tối đa bốn thao tác ngăn xếp, và một dãy n lời gọi có tối đa n lần `push` nên tốn tối đa 4n thao tác ngăn xếp, cộng O(1) cho mỗi lời gọi. Tổng O(n), chia đều là O(1) mỗi lời gọi.

Chữ "khấu hao" có nghĩa thật: một lời gọi riêng lẻ vẫn có thể tốn O(n). Đẩy 10⁶ phần tử rồi gọi `pop` một lần: lần đó đổ đúng 10⁶ phần tử. 10⁶ − 1 lần `pop` sau đó thì không dời gì.

```mermaid
flowchart TB
  A["phần tử x"]
  B["vào inbox<br/>(push)"]
  C["rời inbox, vào outbox<br/>(lúc đổ, một lần)"]
  D["rời outbox<br/>(pop)"]
  E["tối đa 4 thao tác<br/>ngăn xếp cho x"]
  A --> B --> C --> D --> E
```

| Cách | push | pop / peek | Bộ nhớ |
|---|---|---|---|
| Đổ qua đổ về | O(1) | O(n) | O(n) |
| Giữ thứ tự khi đẩy | O(n) | O(1) | O(n) |
| Hai ngăn lười | O(1) | O(1) khấu hao, O(n) xấu nhất | O(n) |

### Đo: đẩy rồi lấy hết

Bản TypeScript đếm số lần dời một phần tử giữa hai ngăn, và đo thời gian. Một lần chạy trên máy mình:

| Phép thử | Cách | Số lần dời | Thời gian |
|---|---|---|---|
| đẩy 10⁴ rồi lấy hết | Đổ qua đổ về | 100 000 000 | khoảng 280 ms |
| đẩy 10⁴ rồi lấy hết | Giữ thứ tự khi đẩy | 99 990 000 | khoảng 215 ms |
| đẩy 10⁴ rồi lấy hết | Hai ngăn lười | 10 000 | khoảng 0,8 ms |
| đẩy 10⁶ rồi lấy hết | Hai ngăn lười | 1 000 000, lần đổ lớn nhất 1 000 000 | khoảng 60 ms |

Số lần dời khớp đúng công thức: n² = 10⁸ cho cách 1, n(n − 1) cho cách 2, và n cho cách 3. Cách lười nhanh hơn khoảng 300 lần ở n = 10⁴. Số mili giây đổi theo máy và theo lần chạy; số lần dời thì không đổi.

## Ví dụ chạy được

Mỗi file cài ba cách, rồi chạy 8 ca: 3 dãy viết tay (gồm ca đẩy thêm khi outbox còn hàng) và 5 dãy 2000 thao tác ngẫu nhiên. Mỗi ca so từng kết quả của cả ba cách với một hàng đợi mẫu; một ca chỉ tính là đúng khi cả ba cách đều khớp. Bản TypeScript và JavaScript in thêm phép đo ở trên.

[TypeScript](../code/neetcode-implement-queue-using-stacks/solution.ts) · [Python](../code/neetcode-implement-queue-using-stacks/solution.py) · [Go](../code/neetcode-implement-queue-using-stacks/solution.go) · [Java](../code/neetcode-implement-queue-using-stacks/solution.java) · [JavaScript](../code/neetcode-implement-queue-using-stacks/solution.js) · [PHP](../code/neetcode-implement-queue-using-stacks/solution.php) · [Rust](../code/neetcode-implement-queue-using-stacks/solution.rs)

```ts
// Đề chỉ cho dùng năm thao tác của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, đếm, hỏi rỗng.
// Mảng JS làm ngăn xếp tốt (push, pop ở cuối đều O(1)); lớp Stack chỉ để lộ đúng năm thao tác đó.
class Stack {
    private items: number[] = []
    push(x: number): void { this.items.push(x) }
    peek(): number { return this.items[this.items.length - 1] }
    pop(): number { return this.items.pop()! }
    size(): number { return this.items.length }
    isEmpty(): boolean { return this.items.length === 0 }
}

interface MyQueue {
    moved: number // số lần lấy một phần tử khỏi ngăn này rồi đẩy sang ngăn kia, để đo
    push(x: number): void
    pop(): number
    peek(): number
    empty(): boolean
}

// Đổ hết `from` sang `to`: thứ tự bị lật ngược. Trả về số phần tử đã dời.
function pour(from: Stack, to: Stack): number {
    let k = 0
    while (!from.isEmpty()) { to.push(from.pop()); k++ }
    return k
}

// Cách 1: đổ qua rồi đổ về ở mỗi lần lấy. push O(1), pop và peek O(n).
class PourBackEveryTime implements MyQueue {
    private s1 = new Stack() // phần tử mới nhất ở đỉnh
    private s2 = new Stack()
    moved = 0
    push(x: number): void { this.s1.push(x) }
    pop(): number {
        this.moved += pour(this.s1, this.s2) // giờ phần tử cũ nhất ở đỉnh s2
        const x = this.s2.pop()
        this.moved += pour(this.s2, this.s1) // đổ về như cũ
        return x
    }
    peek(): number {
        this.moved += pour(this.s1, this.s2)
        const x = this.s2.peek()
        this.moved += pour(this.s2, this.s1)
        return x
    }
    empty(): boolean { return this.s1.isEmpty() }
}

// Cách 2: luôn giữ s1 theo thứ tự hàng đợi (đỉnh là phần tử cũ nhất). push O(n), pop và peek O(1).
class PushCostly implements MyQueue {
    private s1 = new Stack()
    private s2 = new Stack()
    moved = 0
    push(x: number): void {
        this.moved += pour(this.s1, this.s2)
        this.s1.push(x) // phần tử mới nằm đáy
        this.moved += pour(this.s2, this.s1)
    }
    pop(): number { return this.s1.pop() }
    peek(): number { return this.s1.peek() }
    empty(): boolean { return this.s1.isEmpty() }
}

// Cách 3: hai ngăn lười. Mọi push vào inbox; chỉ khi outbox rỗng mới đổ cả inbox sang.
// Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): O(1) khấu hao.
class LazyTwoStacks implements MyQueue {
    private inbox = new Stack()
    private outbox = new Stack()
    moved = 0
    maxPour = 0 // lần đổ lớn nhất: chi phí xấu nhất của một lời gọi
    push(x: number): void { this.inbox.push(x) }
    private refill(): void {
        if (this.outbox.isEmpty()) { // outbox còn hàng thì không được đổ thêm, sẽ sai thứ tự
            const k = pour(this.inbox, this.outbox)
            this.moved += k
            this.maxPour = Math.max(this.maxPour, k)
        }
    }
    pop(): number { this.refill(); return this.outbox.pop() }
    peek(): number { this.refill(); return this.outbox.peek() }
    empty(): boolean { return this.inbox.isEmpty() && this.outbox.isEmpty() }
}
```

```python
# Đề chỉ cho dùng năm thao tác của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, đếm, hỏi rỗng.
# list làm ngăn xếp tốt: append và pop() ở cuối đều O(1). Các lớp dưới chỉ dùng
# append, pop() không tham số, s[-1] (xem đỉnh) và len(s); không dùng pop(0) hay s[0].


def pour(src, dst):
    """Đổ hết src sang dst: thứ tự bị lật ngược. Trả về số phần tử đã dời."""
    k = 0
    while src:
        dst.append(src.pop())
        k += 1
    return k


# Cách 1: đổ qua rồi đổ về ở mỗi lần lấy. push O(1), pop và peek O(n).
class PourBackEveryTime:
    def __init__(self):
        self.s1, self.s2 = [], []  # s1: phần tử mới nhất ở đỉnh
        self.moved = 0  # số lần lấy một phần tử khỏi ngăn này rồi đẩy sang ngăn kia, để đo

    def push(self, x: int) -> None:
        self.s1.append(x)

    def pop(self) -> int:
        self.moved += pour(self.s1, self.s2)  # giờ phần tử cũ nhất ở đỉnh s2
        x = self.s2.pop()
        self.moved += pour(self.s2, self.s1)  # đổ về như cũ
        return x

    def peek(self) -> int:
        self.moved += pour(self.s1, self.s2)
        x = self.s2[-1]
        self.moved += pour(self.s2, self.s1)
        return x

    def empty(self) -> bool:
        return len(self.s1) == 0


# Cách 2: luôn giữ s1 theo thứ tự hàng đợi (đỉnh là phần tử cũ nhất). push O(n), pop và peek O(1).
class PushCostly:
    def __init__(self):
        self.s1, self.s2 = [], []
        self.moved = 0

    def push(self, x: int) -> None:
        self.moved += pour(self.s1, self.s2)
        self.s1.append(x)  # phần tử mới nằm đáy
        self.moved += pour(self.s2, self.s1)

    def pop(self) -> int:
        return self.s1.pop()

    def peek(self) -> int:
        return self.s1[-1]

    def empty(self) -> bool:
        return len(self.s1) == 0


# Cách 3: hai ngăn lười. Mọi push vào inbox; chỉ khi outbox rỗng mới đổ cả inbox sang.
# Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): O(1) khấu hao.
class LazyTwoStacks:
    def __init__(self):
        self.inbox, self.outbox = [], []
        self.moved = 0

    def push(self, x: int) -> None:
        self.inbox.append(x)

    def _refill(self) -> None:
        if not self.outbox:  # outbox còn hàng thì không được đổ thêm, sẽ sai thứ tự
            self.moved += pour(self.inbox, self.outbox)

    def pop(self) -> int:
        self._refill()
        return self.outbox.pop()

    def peek(self) -> int:
        self._refill()
        return self.outbox[-1]

    def empty(self) -> bool:
        return not self.inbox and not self.outbox
```

```go
// Đề chỉ cho dùng năm thao tác của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, đếm, hỏi rỗng.
// Go không có kiểu ngăn xếp sẵn; một slice chỉ thêm và bớt ở cuối là đủ, Stack bọc nó lại.
type Stack struct{ items []int }

func (s *Stack) Push(x int) { s.items = append(s.items, x) }
func (s *Stack) Peek() int  { return s.items[len(s.items)-1] }
func (s *Stack) Pop() int {
	x := s.items[len(s.items)-1]
	s.items = s.items[:len(s.items)-1]
	return x
}
func (s *Stack) Size() int     { return len(s.items) }
func (s *Stack) IsEmpty() bool { return len(s.items) == 0 }

// Đổ hết from sang to: thứ tự bị lật ngược. Trả về số phần tử đã dời.
func pour(from, to *Stack) int {
	k := 0
	for !from.IsEmpty() {
		to.Push(from.Pop())
		k++
	}
	return k
}

// Cách 1: đổ qua rồi đổ về ở mỗi lần lấy. Push O(1), Pop và Peek O(n).
type PourBackEveryTime struct {
	s1, s2 Stack // s1: phần tử mới nhất ở đỉnh
	moved  int   // số lần lấy một phần tử khỏi ngăn này rồi đẩy sang ngăn kia, để đo
}

func (q *PourBackEveryTime) Push(x int) { q.s1.Push(x) }
func (q *PourBackEveryTime) Pop() int {
	q.moved += pour(&q.s1, &q.s2) // giờ phần tử cũ nhất ở đỉnh s2
	x := q.s2.Pop()
	q.moved += pour(&q.s2, &q.s1) // đổ về như cũ
	return x
}
func (q *PourBackEveryTime) Peek() int {
	q.moved += pour(&q.s1, &q.s2)
	x := q.s2.Peek()
	q.moved += pour(&q.s2, &q.s1)
	return x
}
func (q *PourBackEveryTime) Empty() bool { return q.s1.IsEmpty() }

// Cách 2: luôn giữ s1 theo thứ tự hàng đợi (đỉnh là phần tử cũ nhất). Push O(n), Pop và Peek O(1).
type PushCostly struct {
	s1, s2 Stack
	moved  int
}

func (q *PushCostly) Push(x int) {
	q.moved += pour(&q.s1, &q.s2)
	q.s1.Push(x) // phần tử mới nằm đáy
	q.moved += pour(&q.s2, &q.s1)
}
func (q *PushCostly) Pop() int    { return q.s1.Pop() }
func (q *PushCostly) Peek() int   { return q.s1.Peek() }
func (q *PushCostly) Empty() bool { return q.s1.IsEmpty() }

// Cách 3: hai ngăn lười. Mọi Push vào inbox; chỉ khi outbox rỗng mới đổ cả inbox sang.
// Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): O(1) khấu hao.
type LazyTwoStacks struct {
	inbox, outbox Stack
	moved         int
}

func (q *LazyTwoStacks) Push(x int) { q.inbox.Push(x) }
func (q *LazyTwoStacks) refill() {
	if q.outbox.IsEmpty() { // outbox còn hàng thì không được đổ thêm, sẽ sai thứ tự
		q.moved += pour(&q.inbox, &q.outbox)
	}
}
func (q *LazyTwoStacks) Pop() int    { q.refill(); return q.outbox.Pop() }
func (q *LazyTwoStacks) Peek() int   { q.refill(); return q.outbox.Peek() }
func (q *LazyTwoStacks) Empty() bool { return q.inbox.IsEmpty() && q.outbox.IsEmpty() }
```

```java
// Đề chỉ cho dùng năm thao tác của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, đếm, hỏi rỗng.
// Dùng ArrayDeque qua push, peek, pop, size, isEmpty (đều làm ở đầu deque, tức đỉnh ngăn xếp).
// Không dùng lớp Stack: nó kế thừa Vector, có khóa đồng bộ ở mọi lời gọi và cho cả get(i), add(i, x).
interface MyQueue {
    void push(int x);
    int pop();
    int peek();
    boolean empty();
    long moved(); // số lần lấy một phần tử khỏi ngăn này rồi đẩy sang ngăn kia, để đo
}

// Đổ hết from sang to: thứ tự bị lật ngược. Trả về số phần tử đã dời.
static int pour(Deque<Integer> from, Deque<Integer> to) {
    int k = 0;
    while (!from.isEmpty()) { to.push(from.pop()); k++; }
    return k;
}

// Cách 1: đổ qua rồi đổ về ở mỗi lần lấy. push O(1), pop và peek O(n).
static class PourBackEveryTime implements MyQueue {
    private final Deque<Integer> s1 = new ArrayDeque<>(), s2 = new ArrayDeque<>(); // s1: mới nhất ở đỉnh
    private long moved = 0;
    public void push(int x) { s1.push(x); }
    public int pop() {
        moved += pour(s1, s2); // giờ phần tử cũ nhất ở đỉnh s2
        int x = s2.pop();
        moved += pour(s2, s1); // đổ về như cũ
        return x;
    }
    public int peek() {
        moved += pour(s1, s2);
        int x = s2.peek();
        moved += pour(s2, s1);
        return x;
    }
    public boolean empty() { return s1.isEmpty(); }
    public long moved() { return moved; }
}

// Cách 2: luôn giữ s1 theo thứ tự hàng đợi (đỉnh là phần tử cũ nhất). push O(n), pop và peek O(1).
static class PushCostly implements MyQueue {
    private final Deque<Integer> s1 = new ArrayDeque<>(), s2 = new ArrayDeque<>();
    private long moved = 0;
    public void push(int x) {
        moved += pour(s1, s2);
        s1.push(x); // phần tử mới nằm đáy
        moved += pour(s2, s1);
    }
    public int pop() { return s1.pop(); }
    public int peek() { return s1.peek(); }
    public boolean empty() { return s1.isEmpty(); }
    public long moved() { return moved; }
}

// Cách 3: hai ngăn lười. Mọi push vào inbox; chỉ khi outbox rỗng mới đổ cả inbox sang.
// Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): O(1) khấu hao.
static class LazyTwoStacks implements MyQueue {
    private final Deque<Integer> inbox = new ArrayDeque<>(), outbox = new ArrayDeque<>();
    private long moved = 0;
    public void push(int x) { inbox.push(x); }
    private void refill() {
        if (outbox.isEmpty()) moved += pour(inbox, outbox); // outbox còn hàng thì không đổ thêm
    }
    public int pop() { refill(); return outbox.pop(); }
    public int peek() { refill(); return outbox.peek(); }
    public boolean empty() { return inbox.isEmpty() && outbox.isEmpty(); }
    public long moved() { return moved; }
}
```

```js
// Đề chỉ cho dùng năm thao tác của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, đếm, hỏi rỗng.
// Mảng JS làm ngăn xếp tốt (push, pop ở cuối đều O(1)); lớp Stack chỉ để lộ đúng năm thao tác đó.
class Stack {
    items = []
    push(x) { this.items.push(x) }
    peek() { return this.items[this.items.length - 1] }
    pop() { return this.items.pop() }
    size() { return this.items.length }
    isEmpty() { return this.items.length === 0 }
}

// Mọi cách đều có: moved, push(x), pop(), peek(), empty().

// Đổ hết `from` sang `to`: thứ tự bị lật ngược. Trả về số phần tử đã dời.
function pour(from, to) {
    let k = 0
    while (!from.isEmpty()) { to.push(from.pop()); k++ }
    return k
}

// Cách 1: đổ qua rồi đổ về ở mỗi lần lấy. push O(1), pop và peek O(n).
class PourBackEveryTime {
    s1 = new Stack() // phần tử mới nhất ở đỉnh
    s2 = new Stack()
    moved = 0
    push(x) { this.s1.push(x) }
    pop() {
        this.moved += pour(this.s1, this.s2) // giờ phần tử cũ nhất ở đỉnh s2
        const x = this.s2.pop()
        this.moved += pour(this.s2, this.s1) // đổ về như cũ
        return x
    }
    peek() {
        this.moved += pour(this.s1, this.s2)
        const x = this.s2.peek()
        this.moved += pour(this.s2, this.s1)
        return x
    }
    empty() { return this.s1.isEmpty() }
}

// Cách 2: luôn giữ s1 theo thứ tự hàng đợi (đỉnh là phần tử cũ nhất). push O(n), pop và peek O(1).
class PushCostly {
    s1 = new Stack()
    s2 = new Stack()
    moved = 0
    push(x) {
        this.moved += pour(this.s1, this.s2)
        this.s1.push(x) // phần tử mới nằm đáy
        this.moved += pour(this.s2, this.s1)
    }
    pop() { return this.s1.pop() }
    peek() { return this.s1.peek() }
    empty() { return this.s1.isEmpty() }
}

// Cách 3: hai ngăn lười. Mọi push vào inbox; chỉ khi outbox rỗng mới đổ cả inbox sang.
// Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): O(1) khấu hao.
class LazyTwoStacks {
    inbox = new Stack()
    outbox = new Stack()
    moved = 0
    maxPour = 0 // lần đổ lớn nhất: chi phí xấu nhất của một lời gọi
    push(x) { this.inbox.push(x) }
    refill() {
        if (this.outbox.isEmpty()) { // outbox còn hàng thì không được đổ thêm, sẽ sai thứ tự
            const k = pour(this.inbox, this.outbox)
            this.moved += k
            this.maxPour = Math.max(this.maxPour, k)
        }
    }
    pop() { this.refill(); return this.outbox.pop() }
    peek() { this.refill(); return this.outbox.peek() }
    empty() { return this.inbox.isEmpty() && this.outbox.isEmpty() }
}
```

```php
// Đề chỉ cho dùng năm thao tác của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, đếm, hỏi rỗng.
// Lớp Stack bọc một mảng PHP và chỉ thêm, xem, bớt ở cuối ($a[] = x, array_pop), đều O(1).
class Stack {
    private array $items = [];
    public function push(int $x): void { $this->items[] = $x; }
    public function peek(): int { return $this->items[count($this->items) - 1]; }
    public function pop(): int { return array_pop($this->items); }
    public function size(): int { return count($this->items); }
    public function isEmpty(): bool { return count($this->items) === 0; }
}

// Đổ hết $from sang $to: thứ tự bị lật ngược. Trả về số phần tử đã dời.
function pour(Stack $from, Stack $to): int {
    $k = 0;
    while (!$from->isEmpty()) { $to->push($from->pop()); $k++; }
    return $k;
}

// Cách 1: đổ qua rồi đổ về ở mỗi lần lấy. push O(1), pop và peek O(n).
class PourBackEveryTime {
    private Stack $s1; // phần tử mới nhất ở đỉnh
    private Stack $s2;
    public int $moved = 0; // số lần lấy một phần tử khỏi ngăn này rồi đẩy sang ngăn kia, để đo
    public function __construct() { $this->s1 = new Stack(); $this->s2 = new Stack(); }
    public function push(int $x): void { $this->s1->push($x); }
    public function pop(): int {
        $this->moved += pour($this->s1, $this->s2); // giờ phần tử cũ nhất ở đỉnh s2
        $x = $this->s2->pop();
        $this->moved += pour($this->s2, $this->s1); // đổ về như cũ
        return $x;
    }
    public function peek(): int {
        $this->moved += pour($this->s1, $this->s2);
        $x = $this->s2->peek();
        $this->moved += pour($this->s2, $this->s1);
        return $x;
    }
    public function empty(): bool { return $this->s1->isEmpty(); }
}

// Cách 2: luôn giữ s1 theo thứ tự hàng đợi (đỉnh là phần tử cũ nhất). push O(n), pop và peek O(1).
class PushCostly {
    private Stack $s1;
    private Stack $s2;
    public int $moved = 0;
    public function __construct() { $this->s1 = new Stack(); $this->s2 = new Stack(); }
    public function push(int $x): void {
        $this->moved += pour($this->s1, $this->s2);
        $this->s1->push($x); // phần tử mới nằm đáy
        $this->moved += pour($this->s2, $this->s1);
    }
    public function pop(): int { return $this->s1->pop(); }
    public function peek(): int { return $this->s1->peek(); }
    public function empty(): bool { return $this->s1->isEmpty(); }
}

// Cách 3: hai ngăn lười. Mọi push vào inbox; chỉ khi outbox rỗng mới đổ cả inbox sang.
// Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): O(1) khấu hao.
class LazyTwoStacks {
    private Stack $inbox;
    private Stack $outbox;
    public int $moved = 0;
    public function __construct() { $this->inbox = new Stack(); $this->outbox = new Stack(); }
    public function push(int $x): void { $this->inbox->push($x); }
    private function refill(): void {
        if ($this->outbox->isEmpty()) { // outbox còn hàng thì không được đổ thêm, sẽ sai thứ tự
            $this->moved += pour($this->inbox, $this->outbox);
        }
    }
    public function pop(): int { $this->refill(); return $this->outbox->pop(); }
    public function peek(): int { $this->refill(); return $this->outbox->peek(); }
    public function empty(): bool { return $this->inbox->isEmpty() && $this->outbox->isEmpty(); }
}
```

```rust
// Đề chỉ cho dùng năm thao tác của ngăn xếp: đẩy lên đỉnh, xem đỉnh, lấy đỉnh, đếm, hỏi rỗng.
// Vec làm ngăn xếp: push, pop, last, len, is_empty đều O(1) ở cuối vector.

// Đổ hết from sang to: thứ tự bị lật ngược. Trả về số phần tử đã dời.
fn pour(from: &mut Vec<i32>, to: &mut Vec<i32>) -> u64 {
    let mut k = 0;
    while let Some(x) = from.pop() {
        to.push(x);
        k += 1;
    }
    k
}

// Cách 1: đổ qua rồi đổ về ở mỗi lần lấy. push O(1), pop và peek O(n).
#[derive(Default)]
struct PourBackEveryTime {
    s1: Vec<i32>, // phần tử mới nhất ở đỉnh
    s2: Vec<i32>,
    moved: u64, // số lần lấy một phần tử khỏi ngăn này rồi đẩy sang ngăn kia, để đo
}

impl PourBackEveryTime {
    fn push(&mut self, x: i32) { self.s1.push(x); }
    fn pop(&mut self) -> i32 {
        self.moved += pour(&mut self.s1, &mut self.s2); // giờ phần tử cũ nhất ở đỉnh s2
        let x = self.s2.pop().unwrap();
        self.moved += pour(&mut self.s2, &mut self.s1); // đổ về như cũ
        x
    }
    fn peek(&mut self) -> i32 {
        self.moved += pour(&mut self.s1, &mut self.s2);
        let x = *self.s2.last().unwrap();
        self.moved += pour(&mut self.s2, &mut self.s1);
        x
    }
    fn empty(&self) -> bool { self.s1.is_empty() }
}

// Cách 2: luôn giữ s1 theo thứ tự hàng đợi (đỉnh là phần tử cũ nhất). push O(n), pop và peek O(1).
#[derive(Default)]
struct PushCostly {
    s1: Vec<i32>,
    s2: Vec<i32>,
    moved: u64,
}

impl PushCostly {
    fn push(&mut self, x: i32) {
        self.moved += pour(&mut self.s1, &mut self.s2);
        self.s1.push(x); // phần tử mới nằm đáy
        self.moved += pour(&mut self.s2, &mut self.s1);
    }
    fn pop(&mut self) -> i32 { self.s1.pop().unwrap() }
    fn peek(&mut self) -> i32 { *self.s1.last().unwrap() }
    fn empty(&self) -> bool { self.s1.is_empty() }
}

// Cách 3: hai ngăn lười. Mọi push vào inbox; chỉ khi outbox rỗng mới đổ cả inbox sang.
// Mỗi phần tử vào và ra mỗi ngăn đúng một lần, nên n thao tác tốn O(n): O(1) khấu hao.
#[derive(Default)]
struct LazyTwoStacks {
    inbox: Vec<i32>,
    outbox: Vec<i32>,
    moved: u64,
}

impl LazyTwoStacks {
    fn push(&mut self, x: i32) { self.inbox.push(x); }
    fn refill(&mut self) {
        if self.outbox.is_empty() {
            // outbox còn hàng thì không được đổ thêm, sẽ sai thứ tự
            self.moved += pour(&mut self.inbox, &mut self.outbox);
        }
    }
    // peek cần &mut self vì có thể phải đổ inbox sang outbox
    fn pop(&mut self) -> i32 {
        self.refill();
        self.outbox.pop().unwrap()
    }
    fn peek(&mut self) -> i32 {
        self.refill();
        *self.outbox.last().unwrap()
    }
    fn empty(&self) -> bool { self.inbox.is_empty() && self.outbox.is_empty() }
}
```

Mọi file in `8/8 ca đúng`. Bản TypeScript in thêm phép đo:

```text
$ node solution.ts
đẩy 10000, rồi lấy hết
  đổ qua đổ về mỗi lần lấy: 100000000 lần dời, 277.1 ms
  giữ thứ tự hàng đợi khi đẩy: 99990000 lần dời, 215.3 ms
  hai ngăn lười: 10000 lần dời, 0.8 ms
hai ngăn lười, đẩy 1000000 rồi lấy hết: 1000000 lần dời, lần đổ lớn nhất 1000000, 59.2 ms
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **"Lần lấy nào cũng phải đổ."** Chỉ đổ khi outbox rỗng. Đổ ở mọi lần lấy (rồi đổ về) là cách 1, O(n) mỗi lần.
- **Đổ thêm khi outbox còn hàng.** Phần tử mới chen lên trên phần tử cũ trong outbox và ra trước nó. Ở dãy đẩy 1, đẩy 2, lấy, đẩy 3, lấy, bản sai trả 3 thay vì 2.
- **"O(1) khấu hao nghĩa là lời gọi nào cũng nhanh."** Không: một lần `pop` vẫn có thể dời cả hàng (phép đo ở trên: 10⁶ phần tử trong một lần). Nếu từng lời gọi phải có giới hạn thời gian cứng, cần một cấu trúc khác: có những cách dựng hàng đợi từ ngăn xếp với O(1) xấu nhất cho mọi thao tác (hàng đợi "thời gian thực" của Hood và Melville, 1981), nhưng phức tạp hơn nhiều.
- **`empty()` chỉ nhìn một ngăn.** Hàng rỗng khi **cả** inbox và outbox rỗng. Chỉ nhìn outbox thì vừa đẩy xong đã báo rỗng.
- **`peek` cũng phải đổ.** Nếu outbox rỗng, phần tử đầu hàng đang nằm dưới đáy inbox. `peek` vì vậy có thể đổi trạng thái bên trong, dù nó không đổi nội dung hàng.
- **Java: dùng lớp `Stack`.** Tài liệu Java khuyên dùng `Deque` (như `ArrayDeque`) thay cho `Stack`. `Stack` kế thừa `Vector`, mọi phương thức có khóa đồng bộ, và nó còn cho `get(i)`, `add(i, x)`, những thao tác đề không cho phép.
- **Python: lấy ở đầu list.** `s.pop(0)` và `s[0]` là thao tác ở đáy, không phải đỉnh; dùng chúng là phá luật của đề, và `pop(0)` còn tốn O(n). Ngăn xếp chỉ dùng `append`, `pop()` và `s[-1]`.
- **JavaScript và TypeScript: `pop()` trên mảng rỗng trả `undefined`, không báo lỗi.** Lỗi logic (quên đổ) thành một giá trị `undefined` lặng lẽ đi tiếp. TypeScript chỉ bắt được nếu bạn không dùng `!` để ép kiểu.
- **Go: lấy khỏi slice rỗng.** `s[len(s)-1]` với slice rỗng gây `panic: runtime error: index out of range [-1]`.
- **PHP: `array_pop` trên mảng rỗng trả `null`.** Với kiểu trả về `int`, lời gọi văng `TypeError: … Return value must be of type int, null returned`.
- **Rust: `peek` cần `&mut self`.** Vì có thể phải đổ inbox sang outbox. `Vec::pop` trả `Option`, nên `unwrap()` trên ngăn rỗng sẽ panic.

## Câu hỏi tự kiểm tra

> [!question]- Dãy: đẩy 1, đẩy 2, đẩy 3, lấy, đẩy 4, lấy, lấy, lấy. Với hai ngăn lười, có mấy lần đổ, mỗi lần dời bao nhiêu phần tử?
> Hai lần. Lần lấy đầu tiên đổ 3 phần tử (1, 2, 3) và trả 1. Hai lần lấy sau trả 2 và 3 mà không đổ. Lần lấy cuối thấy outbox rỗng, đổ 1 phần tử (4) và trả 4. Tổng 4 lần dời cho 4 phần tử.

> [!question]- Vì sao không được đổ inbox sang outbox khi outbox còn phần tử?
> Mọi phần tử trong outbox vào hàng trước mọi phần tử trong inbox. Đổ inbox lên trên thì phần tử mới hơn nằm trên đỉnh và ra trước, sai thứ tự vào trước ra trước.

> [!question]- Đẩy 10⁶ phần tử rồi gọi `pop` một lần. Lần đó tốn bao nhiêu? Vậy sao vẫn gọi là O(1)?
> Lần đó dời 10⁶ phần tử, O(n). Nhưng mỗi phần tử chỉ được đổ một lần trong cả đời nó, nên tổng số lần dời của cả dãy không quá số lần `push`. Tổng chi phí n thao tác là O(n), chia đều là O(1) khấu hao. Không phải O(1) xấu nhất.

> [!question]- Cách 1 (đổ qua đổ về) dời bao nhiêu lần khi đẩy n phần tử rồi lấy hết? Kiểm bằng con số đo được.
> Lần lấy ở hàng có s phần tử dời 2s − 1 lần, cộng từ s = n xuống 1 được n². Với n = 10⁴ là 10⁸, khớp với 100 000 000 lần dời trong phép đo.

> [!question]- Một bạn viết `empty()` là `return outbox.isEmpty()`. Ca nào sai?
> Ngay sau `push(5)` trên hàng rỗng: 5 nằm trong inbox, outbox rỗng, nên `empty()` trả `true` dù hàng có một phần tử.

## Tham khảo

- [LeetCode 232: Implement Queue using Stacks](https://leetcode.com/problems/implement-queue-using-stacks/)
- [Java SE 21: Stack](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Stack.html). Đoạn khuyên dùng `Deque` thay cho `Stack`.
- [Java SE 21: ArrayDeque](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
- [Python tutorial: Using lists as stacks](https://docs.python.org/3/tutorial/datastructures.html#using-lists-as-stacks)
- [Rust std: Vec::pop](https://doc.rust-lang.org/std/vec/struct.Vec.html#method.pop)
- Cormen, Leiserson, Rivest, Stein, *Introduction to Algorithms*, chương 16 (phân tích khấu hao; bản in lần 3 là chương 17)
- Robert Hood, Robert Melville, "Real-time queue operations in pure LISP", *Information Processing Letters* 13(2), 1981
