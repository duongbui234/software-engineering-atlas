---
title: "Implement Stack using Queues"
description: "Dựng một ngăn xếp vào sau ra trước chỉ bằng hàng đợi: hai hàng đợi với chi phí dồn vào lúc đẩy hoặc lúc lấy, rồi một hàng đợi duy nhất xoay vòng, kèm phép đếm số lần dời cho thấy khi nào cách nào thắng."
date: 2026-12-11
tags: [algorithms, neetcode, stack, queue, design]
type: problem
lc: 225
level: beginner
draft: false
sources:
  - https://leetcode.com/problems/implement-stack-using-queues/
  - https://docs.python.org/3/tutorial/datastructures.html#using-lists-as-queues
  - https://docs.python.org/3/library/collections.html#collections.deque
  - https://www.php.net/manual/en/function.array-shift.php
  - https://www.php.net/manual/en/class.splqueue.php
  - https://go.dev/blog/slices-intro
  - https://doc.rust-lang.org/std/collections/struct.VecDeque.html
---

> [!tldr] Đọc nhanh
> - Hàng đợi chỉ cho lấy phần tử **cũ nhất**, ngăn xếp cần lấy phần tử **mới nhất**. Không có phép đổ nào lật được thứ tự của hàng đợi, nên phải **xoay**: lấy ở đầu rồi xếp lại vào cuối.
> - Xoay lúc đẩy: thêm x vào cuối rồi đưa mọi phần tử đứng trước x ra sau nó, để x đứng đầu hàng. `push` O(n), `pop` và `top` O(1). Đây là [[concepts/queue-rotation|xoay hàng đợi]], và chỉ cần **một** hàng đợi (câu hỏi thêm của đề).
> - Xoay lúc lấy: `push` O(1), `pop` đưa n − 1 phần tử ra sau rồi lấy phần tử còn lại; `top` O(1) nhờ nhớ phần tử vừa đẩy.
> - Không có cách nào là O(1) khấu hao cả hai chiều. Mình đếm được: tải "đẩy nhiều, đọc đỉnh nhiều" thì cách xoay lúc đẩy dời 49 995 000 lần còn cách xoay lúc lấy dời 0 lần; tải "đẩy rồi lấy hết" thì cả hai dời đúng 49 995 000 lần.

> [!info] Bối cảnh
> Đây là bài LeetCode 225, thuộc [[posts/2026-12-11-neetcode-stack-queue-design|ga 10: Thiết kế stack và queue]] trên **tuyến NeetCode: Mảng và chuỗi**. Bài này là chiều ngược của [[problems/implement-queue-using-stacks|Implement Queue using Stacks]], và cho thấy vì sao chiều ngược khó hơn. Bạn chỉ cần biết [[concepts/stack|ngăn xếp]] là gì (đã gặp ở [[posts/2026-11-23-neetcode-stack|ga 6: Ngăn xếp]]) và cách viết một lớp có vài phương thức.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/stack|Ngăn xếp]] (stack): vào sau ra trước (LIFO). Chỉ thêm, xem và lấy ở **đỉnh**.
> - **Hàng đợi** (queue): vào trước ra trước (FIFO). Thêm ở **cuối**, xem và lấy ở **đầu**.
> - **Xoay** (rotate) một hàng đợi k lần: lặp k lần "lấy phần tử đầu, thêm nó vào cuối". Thứ tự vòng của các phần tử không đổi, chỉ đổi người đứng đầu.
> - **Lần dời**: một lần lấy phần tử khỏi hàng rồi xếp lại vào hàng (cùng hàng hoặc hàng kia). Mình đếm lần dời để so các cách mà không phụ thuộc tốc độ máy.
> - **deque** (double-ended queue, hàng đợi hai đầu): cấu trúc thêm và lấy được ở cả hai đầu trong O(1). Bài này chỉ dùng nó như một hàng đợi thường.
> - [[concepts/amortized-o1|Amortized O(1)]] (O(1) khấu hao): có lời gọi đắt, nhưng chia tổng chi phí của cả dãy cho số lời gọi thì vẫn là hằng số.

## Hình dung trước: hàng người trước quầy, nhưng phục vụ người mới tới trước

Một quầy chỉ có một hàng người: ai tới thì đứng cuối hàng, quầy chỉ phục vụ người đứng đầu. Quản lý lại muốn phục vụ **người mới tới nhất** trước. Không ai được chen ngang, chỉ có một cách: mỗi khi có người mới đứng vào cuối hàng, mọi người đứng trước họ lần lượt rời đầu hàng và đi vòng ra xếp sau. Một vòng như vậy xong thì người mới tới đứng ngay ở quầy, và những người còn lại vẫn giữ thứ tự "mới tới trước".

Cách khác: cứ để mọi người đứng yên theo thứ tự tới. Chỉ khi quầy gọi thì cho n − 1 người đầu tiên đi vòng ra sau, người còn lại ở đầu hàng là người mới tới nhất. Quản lý ghi nhớ mặt người vừa tới, để ai hỏi "ai sẽ được phục vụ tiếp?" thì trả lời ngay mà không cần xoay.

| Đời thường | Khái niệm |
|---|---|
| Hàng người: vào ở cuối, ra ở đầu | hàng đợi, chỉ có năm thao tác chuẩn |
| Người đứng ngay quầy | đầu hàng = đỉnh ngăn xếp |
| Người mới vào, mọi người phía trước vòng ra sau | [[concepts/queue-rotation\|xoay khi đẩy]]: `push` O(n), `pop` O(1) |
| Đứng yên, khi quầy gọi mới cho n − 1 người vòng ra sau | xoay khi lấy: `push` O(1), `pop` O(n) |
| Quản lý nhớ mặt người vừa tới | biến `topValue`, để `top` là O(1) |
| Hai hàng: người mới đứng một hàng trống, người cũ sang xếp sau | hai hàng đợi, cùng ý với xoay |

```mermaid
flowchart TB
  A["push(x)"]
  B["thêm x vào cuối hàng"]
  C["k = số phần tử − 1"]
  D["k > 0?"]
  E["lấy phần tử đầu,<br/>thêm vào cuối; k = k − 1"]
  F["x đứng đầu hàng:<br/>pop và top là O(1)"]
  A --> B --> C --> D
  D -- "có" --> E --> D
  D -- "không" --> F
```

## Vấn đề: ngăn xếp mà chỉ có hàng đợi

Viết lớp `MyStack` hoạt động như một ngăn xếp vào sau ra trước, có bốn phương thức: `push(x)` đẩy x lên đỉnh, `pop()` bỏ phần tử ở đỉnh và trả nó về, `top()` trả phần tử ở đỉnh mà không bỏ, `empty()` trả về ngăn có rỗng không. Đề cho dùng hai hàng đợi, và chỉ qua các thao tác chuẩn của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, hỏi kích thước, hỏi rỗng. Giá trị x từ 1 tới 9, có tối đa 100 lời gọi, và `pop`, `top` không bao giờ được gọi khi ngăn rỗng. Câu hỏi thêm: làm được với **một** hàng đợi không? [Đề gốc LeetCode 225](https://leetcode.com/problems/implement-stack-using-queues/)

Ví dụ: đẩy 1, đẩy 2, xem đỉnh được 2, lấy được 2, hỏi rỗng được `false`.

Ở [[problems/implement-queue-using-stacks|bài ngược lại]], đổ một ngăn xếp sang ngăn thứ hai là lật được thứ tự. Mình từng nghĩ bài này cũng có mẹo "đổ sang hàng thứ hai" như vậy. Hóa ra đổ một hàng đợi sang hàng khác thì thứ tự **giữ nguyên**: phần tử cũ nhất vẫn ra trước. Hàng thứ hai không lật được gì; nó chỉ là chỗ đứng tạm. Muốn phần tử mới nhất ra trước, phải trả giá O(n) ở đâu đó.

## Cơ chế

### Cách 1: hai hàng đợi, đẩy tốn O(n)

Giữ q1 luôn theo thứ tự ngăn xếp: đầu hàng là đỉnh. `push(x)`: thêm x vào q2 (đang rỗng), rồi lấy từng phần tử của q1 xếp vào sau x. Giờ q2 là x rồi tới các phần tử cũ theo đúng thứ tự cũ; đổi tên q1 và q2 cho nhau. `pop` và `top` chỉ là lấy và xem đầu q1, O(1).

`push` vào ngăn có s phần tử dời s lần: O(n). Đổi tên (gán lại hai biến) là O(1), không chép gì.

### Cách 2: hai hàng đợi, lấy tốn O(n)

Ngược lại: `push(x)` chỉ thêm x vào cuối q1, O(1). q1 giữ thứ tự vào, nên đỉnh ngăn xếp là phần tử **cuối** q1, chỗ hàng đợi không cho lấy. `pop()`: chuyển n − 1 phần tử đầu sang q2, phần tử còn lại trong q1 là đỉnh; lấy nó ra rồi đổi tên q1 và q2.

`top()` mà cũng chuyển n − 1 phần tử thì tốn O(n). Mẹo là nhớ `topValue`: mỗi `push` ghi lại x, và trong lúc `pop` chuyển phần tử, phần tử được chuyển **sau cùng** chính là đỉnh mới. Nhờ vậy `top` là O(1).

### Cách 3: một hàng đợi, xoay khi đẩy

Câu hỏi thêm của đề. Không cần hàng thứ hai: thêm x vào cuối, rồi xoay s phần tử đứng trước x (s là số phần tử trước khi thêm), tức lặp s lần "lấy đầu, thêm vào cuối". Sau vòng xoay, x đứng đầu và các phần tử cũ theo sau đúng thứ tự cũ. Đây là [[concepts/queue-rotation|xoay hàng đợi]].

Lần theo đẩy 1, 2, 3 (hàng viết từ đầu tới cuối):

| Bước | Sau khi thêm | Xoay | Hàng |
|---|---|---|---|
| đẩy 1 | 1 | 0 lần | 1 |
| đẩy 2 | 1, 2 | 1 lần: 1 ra sau | 2, 1 |
| đẩy 3 | 2, 1, 3 | 2 lần: 2 rồi 1 ra sau | 3, 2, 1 |

Đầu hàng luôn là phần tử mới nhất. `push` O(n), `pop` và `top` O(1), bộ nhớ O(n) mà chỉ một hàng.

### Cách 4: một hàng đợi, xoay khi lấy

Một hàng, `push` thêm vào cuối và ghi `topValue`. `pop` xoay n − 1 phần tử ra sau (phần tử xoay sau cùng thành `topValue` mới), rồi lấy phần tử đang đứng đầu. `push` O(1), `pop` O(n), `top` O(1).

| Cách | push | pop | top | Số hàng |
|---|---|---|---|---|
| 1. Hai hàng, đẩy tốn | O(n) | O(1) | O(1) | 2 |
| 2. Hai hàng, lấy tốn | O(1) | O(n) | O(1) | 2 |
| 3. Một hàng, xoay khi đẩy | O(n) | O(1) | O(1) | 1 |
| 4. Một hàng, xoay khi lấy | O(1) | O(n) | O(1) | 1 |

### Không có bữa trưa miễn phí như bài ngược lại

Ở bài hàng đợi từ ngăn xếp, mỗi phần tử chỉ bị đổ một lần trong đời nó, nên cả dãy là O(n). Ở đây không có điều đó: trong cách 3, một phần tử bị xoay ra sau **mỗi lần** có phần tử mới đẩy lên trên nó. Đẩy n phần tử tốn 0 + 1 + … + (n − 1) = n(n − 1)/2 lần dời, tức trung bình O(n) mỗi `push`, không phải O(1) khấu hao.

Còn chọn xoay lúc đẩy hay lúc lấy thì tùy tải. Mình chứng minh được cách xoay khi lấy **không bao giờ** dời nhiều hơn cách xoay khi đẩy trên cùng một dãy thao tác. Một lần `pop` ở ngăn có s phần tử dời s − 1 lần. Ghép nó với lần `push` gần nhất đã đưa ngăn từ s − 1 lên s phần tử: lần `push` đó, ở cách xoay khi đẩy, cũng dời s − 1 lần. Hai lần `pop` khác nhau luôn ghép với hai lần `push` khác nhau, nên tổng bên lấy không vượt tổng bên đẩy. Hai bên bằng nhau khi mọi phần tử đều bị lấy ra; bên lấy rẻ hơn hẳn khi có nhiều phần tử được đẩy mà không bao giờ bị lấy.

Đổi lại, cách xoay khi đẩy cho `pop` và `top` là O(1) **xấu nhất**, và hàng của nó luôn nằm sẵn theo thứ tự ngăn xếp. Nếu thao tác đọc cần nhanh đều, chịu chậm lúc ghi, thì đó là lựa chọn hợp lý.

### Đo: hai kiểu tải

Bản TypeScript đếm số lần dời và đo thời gian, với n = 10⁴. Một lần chạy trên máy mình:

| Tải | Cách | Số lần dời | Thời gian |
|---|---|---|---|
| đẩy 10⁴, rồi xem đỉnh 10⁴ lần | 1. Hai hàng, đẩy tốn | 49 995 000 | khoảng 380 ms |
| | 2. Hai hàng, lấy tốn | 0 | khoảng 0,6 ms |
| | 3. Xoay khi đẩy | 49 995 000 | khoảng 580 ms |
| | 4. Xoay khi lấy | 0 | khoảng 0,6 ms |
| đẩy 10⁴, rồi lấy hết | 1. Hai hàng, đẩy tốn | 49 995 000 | khoảng 520 ms |
| | 2. Hai hàng, lấy tốn | 49 995 000 | khoảng 480 ms |
| | 3. Xoay khi đẩy | 49 995 000 | khoảng 540 ms |
| | 4. Xoay khi lấy | 49 995 000 | khoảng 610 ms |

49 995 000 = 10⁴ × (10⁴ − 1) / 2, đúng công thức. Ở tải thứ hai, bốn cách dời bằng nhau và thời gian cùng cỡ; khác biệt vài chục phần trăm giữa chúng đổi theo lần chạy. Ở tải thứ nhất, hai cách lấy tốn không dời gì vì không có lần lấy nào.

## Ví dụ chạy được

Mỗi file cài bốn cách, rồi chạy 8 ca: 3 dãy viết tay và 5 dãy 2000 thao tác ngẫu nhiên. Mỗi ca so từng kết quả của cả bốn cách với một ngăn xếp mẫu; một ca chỉ tính là đúng khi cả bốn cách đều khớp. TypeScript và JavaScript tự viết lớp `Queue` (mảng cộng chỉ số đầu); Python dùng `collections.deque`, Go một `Queue` tự viết trên slice, Java `ArrayDeque` qua kiểu `Queue`, PHP `SplQueue`, Rust `VecDeque`. Mỗi bản chỉ gọi năm thao tác chuẩn của hàng đợi.

[TypeScript](../code/neetcode-implement-stack-using-queues/solution.ts) · [Python](../code/neetcode-implement-stack-using-queues/solution.py) · [Go](../code/neetcode-implement-stack-using-queues/solution.go) · [Java](../code/neetcode-implement-stack-using-queues/solution.java) · [JavaScript](../code/neetcode-implement-stack-using-queues/solution.js) · [PHP](../code/neetcode-implement-stack-using-queues/solution.php) · [Rust](../code/neetcode-implement-stack-using-queues/solution.rs)

```ts
// Đề chỉ cho dùng năm thao tác của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, đếm, hỏi rỗng.
// Mảng JS có shift(), nhưng shift() dời mọi phần tử còn lại nên có thể tốn O(n).
// Vì vậy mình tự viết hàng đợi trên một mảng cộng chỉ số đầu, và chỉ để lộ đúng năm thao tác đó.
class Queue {
    private items: number[] = []
    private head = 0
    pushBack(x: number): void { this.items.push(x) }
    peekFront(): number { return this.items[this.head] }
    popFront(): number {
        const x = this.items[this.head++]
        if (this.head * 2 >= this.items.length) { // đã lấy quá nửa: cắt phần đã lấy cho mảng khỏi phình
            this.items = this.items.slice(this.head)
            this.head = 0
        }
        return x
    }
    size(): number { return this.items.length - this.head }
    isEmpty(): boolean { return this.size() === 0 }
}

interface MyStack {
    moved: number // số lần lấy một phần tử ra rồi xếp lại vào hàng, để đo
    push(x: number): void
    pop(): number
    top(): number
    empty(): boolean
}

// Cách 1: hai hàng đợi, đẩy tốn O(n). q1 luôn xếp theo thứ tự ngăn xếp: đầu hàng là đỉnh.
class PushCostlyTwoQueues implements MyStack {
    private q1 = new Queue()
    private q2 = new Queue()
    moved = 0
    push(x: number): void {
        this.q2.pushBack(x) // phần tử mới đứng đầu q2
        while (!this.q1.isEmpty()) { // xếp mọi phần tử cũ vào sau nó
            this.q2.pushBack(this.q1.popFront())
            this.moved++
        }
        ;[this.q1, this.q2] = [this.q2, this.q1]
    }
    pop(): number { return this.q1.popFront() }
    top(): number { return this.q1.peekFront() }
    empty(): boolean { return this.q1.isEmpty() }
}

// Cách 2: hai hàng đợi, lấy tốn O(n). push O(1); pop dời n − 1 phần tử sang q2, phần tử còn lại là đỉnh.
class PopCostlyTwoQueues implements MyStack {
    private q1 = new Queue()
    private q2 = new Queue()
    private topValue = 0 // nhớ phần tử vào sau cùng để top() là O(1)
    moved = 0
    push(x: number): void {
        this.q1.pushBack(x)
        this.topValue = x
    }
    pop(): number {
        while (this.q1.size() > 1) {
            this.topValue = this.q1.popFront() // phần tử dời sau cùng sẽ là đỉnh mới
            this.q2.pushBack(this.topValue)
            this.moved++
        }
        const x = this.q1.popFront()
        ;[this.q1, this.q2] = [this.q2, this.q1]
        return x
    }
    top(): number { return this.topValue }
    empty(): boolean { return this.q1.isEmpty() }
}

// Cách 3: một hàng đợi, xoay khi đẩy. Thêm x vào cuối rồi xoay size − 1 phần tử đứng trước nó ra sau.
class RotateOnPush implements MyStack {
    private q = new Queue()
    moved = 0
    push(x: number): void {
        this.q.pushBack(x)
        for (let i = this.q.size() - 1; i > 0; i--) {
            this.q.pushBack(this.q.popFront())
            this.moved++
        }
    }
    pop(): number { return this.q.popFront() }
    top(): number { return this.q.peekFront() }
    empty(): boolean { return this.q.isEmpty() }
}

// Cách 4: một hàng đợi, xoay khi lấy. push O(1); pop xoay size − 1 phần tử ra sau rồi lấy đầu hàng.
class RotateOnPop implements MyStack {
    private q = new Queue()
    private topValue = 0
    moved = 0
    push(x: number): void {
        this.q.pushBack(x)
        this.topValue = x
    }
    pop(): number {
        for (let i = this.q.size() - 1; i > 0; i--) {
            this.topValue = this.q.popFront()
            this.q.pushBack(this.topValue)
            this.moved++
        }
        return this.q.popFront()
    }
    top(): number { return this.topValue }
    empty(): boolean { return this.q.isEmpty() }
}
```

```python
# Đề chỉ cho dùng năm thao tác của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, đếm, hỏi rỗng.
# deque làm được nhiều hơn thế (lấy ở cuối, đánh chỉ số); các lớp dưới chỉ dùng
# append (thêm vào cuối), popleft (lấy đầu), q[0] (xem đầu) và len(q).


# Cách 1: hai hàng đợi, đẩy tốn O(n). q1 luôn xếp theo thứ tự ngăn xếp: đầu hàng là đỉnh.
class PushCostlyTwoQueues:
    def __init__(self):
        self.q1, self.q2 = deque(), deque()
        self.moved = 0  # số lần lấy một phần tử ra rồi xếp lại vào hàng, để đo

    def push(self, x: int) -> None:
        self.q2.append(x)  # phần tử mới đứng đầu q2
        while self.q1:  # xếp mọi phần tử cũ vào sau nó
            self.q2.append(self.q1.popleft())
            self.moved += 1
        self.q1, self.q2 = self.q2, self.q1

    def pop(self) -> int:
        return self.q1.popleft()

    def top(self) -> int:
        return self.q1[0]

    def empty(self) -> bool:
        return len(self.q1) == 0


# Cách 2: hai hàng đợi, lấy tốn O(n). push O(1); pop dời n − 1 phần tử sang q2, phần tử còn lại là đỉnh.
class PopCostlyTwoQueues:
    def __init__(self):
        self.q1, self.q2 = deque(), deque()
        self.top_value = 0  # nhớ phần tử vào sau cùng để top() là O(1)
        self.moved = 0

    def push(self, x: int) -> None:
        self.q1.append(x)
        self.top_value = x

    def pop(self) -> int:
        while len(self.q1) > 1:
            self.top_value = self.q1.popleft()  # phần tử dời sau cùng sẽ là đỉnh mới
            self.q2.append(self.top_value)
            self.moved += 1
        x = self.q1.popleft()
        self.q1, self.q2 = self.q2, self.q1
        return x

    def top(self) -> int:
        return self.top_value

    def empty(self) -> bool:
        return len(self.q1) == 0


# Cách 3: một hàng đợi, xoay khi đẩy. Thêm x vào cuối rồi xoay len − 1 phần tử đứng trước nó ra sau.
class RotateOnPush:
    def __init__(self):
        self.q = deque()
        self.moved = 0

    def push(self, x: int) -> None:
        self.q.append(x)
        for _ in range(len(self.q) - 1):
            self.q.append(self.q.popleft())
            self.moved += 1

    def pop(self) -> int:
        return self.q.popleft()

    def top(self) -> int:
        return self.q[0]

    def empty(self) -> bool:
        return len(self.q) == 0


# Cách 4: một hàng đợi, xoay khi lấy. push O(1); pop xoay len − 1 phần tử ra sau rồi lấy đầu hàng.
class RotateOnPop:
    def __init__(self):
        self.q = deque()
        self.top_value = 0
        self.moved = 0

    def push(self, x: int) -> None:
        self.q.append(x)
        self.top_value = x

    def pop(self) -> int:
        for _ in range(len(self.q) - 1):
            self.top_value = self.q.popleft()
            self.q.append(self.top_value)
            self.moved += 1
        return self.q.popleft()

    def top(self) -> int:
        return self.top_value

    def empty(self) -> bool:
        return len(self.q) == 0
```

```go
// Đề chỉ cho dùng năm thao tác của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, đếm, hỏi rỗng.
// Go không có kiểu hàng đợi sẵn. Cắt slice kiểu q = q[1:] thì phần đã lấy vẫn nằm trong mảng
// bên dưới, nên Queue giữ chỉ số đầu và chép phần còn lại sang slice mới khi đã lấy quá nửa.
type Queue struct {
	items []int
	head  int
}

func (q *Queue) PushBack(x int) { q.items = append(q.items, x) }
func (q *Queue) PeekFront() int { return q.items[q.head] }
func (q *Queue) PopFront() int {
	x := q.items[q.head]
	q.head++
	if q.head*2 >= len(q.items) {
		q.items = append([]int(nil), q.items[q.head:]...)
		q.head = 0
	}
	return x
}
func (q *Queue) Size() int     { return len(q.items) - q.head }
func (q *Queue) IsEmpty() bool { return q.Size() == 0 }

// Cách 1: hai hàng đợi, đẩy tốn O(n). q1 luôn xếp theo thứ tự ngăn xếp: đầu hàng là đỉnh.
type PushCostlyTwoQueues struct {
	q1, q2 *Queue
	moved  int // số lần lấy một phần tử ra rồi xếp lại vào hàng, để đo
}

func NewPushCostlyTwoQueues() *PushCostlyTwoQueues {
	return &PushCostlyTwoQueues{q1: &Queue{}, q2: &Queue{}}
}
func (s *PushCostlyTwoQueues) Push(x int) {
	s.q2.PushBack(x)      // phần tử mới đứng đầu q2
	for !s.q1.IsEmpty() { // xếp mọi phần tử cũ vào sau nó
		s.q2.PushBack(s.q1.PopFront())
		s.moved++
	}
	s.q1, s.q2 = s.q2, s.q1
}
func (s *PushCostlyTwoQueues) Pop() int    { return s.q1.PopFront() }
func (s *PushCostlyTwoQueues) Top() int    { return s.q1.PeekFront() }
func (s *PushCostlyTwoQueues) Empty() bool { return s.q1.IsEmpty() }

// Cách 2: hai hàng đợi, lấy tốn O(n). Push O(1); Pop dời n − 1 phần tử sang q2, phần tử còn lại là đỉnh.
type PopCostlyTwoQueues struct {
	q1, q2   *Queue
	topValue int // nhớ phần tử vào sau cùng để Top() là O(1)
	moved    int
}

func NewPopCostlyTwoQueues() *PopCostlyTwoQueues {
	return &PopCostlyTwoQueues{q1: &Queue{}, q2: &Queue{}}
}
func (s *PopCostlyTwoQueues) Push(x int) {
	s.q1.PushBack(x)
	s.topValue = x
}
func (s *PopCostlyTwoQueues) Pop() int {
	for s.q1.Size() > 1 {
		s.topValue = s.q1.PopFront() // phần tử dời sau cùng sẽ là đỉnh mới
		s.q2.PushBack(s.topValue)
		s.moved++
	}
	x := s.q1.PopFront()
	s.q1, s.q2 = s.q2, s.q1
	return x
}
func (s *PopCostlyTwoQueues) Top() int    { return s.topValue }
func (s *PopCostlyTwoQueues) Empty() bool { return s.q1.IsEmpty() }

// Cách 3: một hàng đợi, xoay khi đẩy. Thêm x vào cuối rồi xoay Size − 1 phần tử đứng trước nó ra sau.
type RotateOnPush struct {
	q     *Queue
	moved int
}

func NewRotateOnPush() *RotateOnPush { return &RotateOnPush{q: &Queue{}} }
func (s *RotateOnPush) Push(x int) {
	s.q.PushBack(x)
	for i := s.q.Size() - 1; i > 0; i-- {
		s.q.PushBack(s.q.PopFront())
		s.moved++
	}
}
func (s *RotateOnPush) Pop() int    { return s.q.PopFront() }
func (s *RotateOnPush) Top() int    { return s.q.PeekFront() }
func (s *RotateOnPush) Empty() bool { return s.q.IsEmpty() }

// Cách 4: một hàng đợi, xoay khi lấy. Push O(1); Pop xoay Size − 1 phần tử ra sau rồi lấy đầu hàng.
type RotateOnPop struct {
	q        *Queue
	topValue int
	moved    int
}

func NewRotateOnPop() *RotateOnPop { return &RotateOnPop{q: &Queue{}} }
func (s *RotateOnPop) Push(x int) {
	s.q.PushBack(x)
	s.topValue = x
}
func (s *RotateOnPop) Pop() int {
	for i := s.q.Size() - 1; i > 0; i-- {
		s.topValue = s.q.PopFront()
		s.q.PushBack(s.topValue)
		s.moved++
	}
	return s.q.PopFront()
}
func (s *RotateOnPop) Top() int    { return s.topValue }
func (s *RotateOnPop) Empty() bool { return s.q.IsEmpty() }
```

```java
// Đề chỉ cho dùng năm thao tác của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, đếm, hỏi rỗng.
// Khai báo biến kiểu Queue<Integer> (không phải ArrayDeque) để trình biên dịch chỉ cho gọi
// offer, peek, poll, size, isEmpty; ArrayDeque bên dưới làm cả năm việc trong O(1).
interface MyStack {
    void push(int x);
    int pop();
    int top();
    boolean empty();
    long moved(); // số lần lấy một phần tử ra rồi xếp lại vào hàng, để đo
}

// Cách 1: hai hàng đợi, đẩy tốn O(n). q1 luôn xếp theo thứ tự ngăn xếp: đầu hàng là đỉnh.
static class PushCostlyTwoQueues implements MyStack {
    private Queue<Integer> q1 = new ArrayDeque<>(), q2 = new ArrayDeque<>();
    private long moved = 0;
    public void push(int x) {
        q2.offer(x); // phần tử mới đứng đầu q2
        while (!q1.isEmpty()) { // xếp mọi phần tử cũ vào sau nó
            q2.offer(q1.poll());
            moved++;
        }
        Queue<Integer> t = q1; q1 = q2; q2 = t;
    }
    public int pop() { return q1.poll(); }
    public int top() { return q1.peek(); }
    public boolean empty() { return q1.isEmpty(); }
    public long moved() { return moved; }
}

// Cách 2: hai hàng đợi, lấy tốn O(n). push O(1); pop dời n − 1 phần tử sang q2, phần tử còn lại là đỉnh.
static class PopCostlyTwoQueues implements MyStack {
    private Queue<Integer> q1 = new ArrayDeque<>(), q2 = new ArrayDeque<>();
    private int topValue = 0; // nhớ phần tử vào sau cùng để top() là O(1)
    private long moved = 0;
    public void push(int x) {
        q1.offer(x);
        topValue = x;
    }
    public int pop() {
        while (q1.size() > 1) {
            topValue = q1.poll(); // phần tử dời sau cùng sẽ là đỉnh mới
            q2.offer(topValue);
            moved++;
        }
        int x = q1.poll();
        Queue<Integer> t = q1; q1 = q2; q2 = t;
        return x;
    }
    public int top() { return topValue; }
    public boolean empty() { return q1.isEmpty(); }
    public long moved() { return moved; }
}

// Cách 3: một hàng đợi, xoay khi đẩy. Thêm x vào cuối rồi xoay size − 1 phần tử đứng trước nó ra sau.
static class RotateOnPush implements MyStack {
    private final Queue<Integer> q = new ArrayDeque<>();
    private long moved = 0;
    public void push(int x) {
        q.offer(x);
        for (int i = q.size() - 1; i > 0; i--) {
            q.offer(q.poll());
            moved++;
        }
    }
    public int pop() { return q.poll(); }
    public int top() { return q.peek(); }
    public boolean empty() { return q.isEmpty(); }
    public long moved() { return moved; }
}

// Cách 4: một hàng đợi, xoay khi lấy. push O(1); pop xoay size − 1 phần tử ra sau rồi lấy đầu hàng.
static class RotateOnPop implements MyStack {
    private final Queue<Integer> q = new ArrayDeque<>();
    private int topValue = 0;
    private long moved = 0;
    public void push(int x) {
        q.offer(x);
        topValue = x;
    }
    public int pop() {
        for (int i = q.size() - 1; i > 0; i--) {
            topValue = q.poll();
            q.offer(topValue);
            moved++;
        }
        return q.poll();
    }
    public int top() { return topValue; }
    public boolean empty() { return q.isEmpty(); }
    public long moved() { return moved; }
}
```

```js
// Đề chỉ cho dùng năm thao tác của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, đếm, hỏi rỗng.
// Mảng JS có shift(), nhưng shift() dời mọi phần tử còn lại nên có thể tốn O(n).
// Vì vậy mình tự viết hàng đợi trên một mảng cộng chỉ số đầu, và chỉ để lộ đúng năm thao tác đó.
class Queue {
    items = []
    head = 0
    pushBack(x) { this.items.push(x) }
    peekFront() { return this.items[this.head] }
    popFront() {
        const x = this.items[this.head++]
        if (this.head * 2 >= this.items.length) { // đã lấy quá nửa: cắt phần đã lấy cho mảng khỏi phình
            this.items = this.items.slice(this.head)
            this.head = 0
        }
        return x
    }
    size() { return this.items.length - this.head }
    isEmpty() { return this.size() === 0 }
}

// Mọi cách đều có: moved, push(x), pop(), top(), empty().

// Cách 1: hai hàng đợi, đẩy tốn O(n). q1 luôn xếp theo thứ tự ngăn xếp: đầu hàng là đỉnh.
class PushCostlyTwoQueues {
    q1 = new Queue()
    q2 = new Queue()
    moved = 0
    push(x) {
        this.q2.pushBack(x) // phần tử mới đứng đầu q2
        while (!this.q1.isEmpty()) { // xếp mọi phần tử cũ vào sau nó
            this.q2.pushBack(this.q1.popFront())
            this.moved++
        }
        ;[this.q1, this.q2] = [this.q2, this.q1]
    }
    pop() { return this.q1.popFront() }
    top() { return this.q1.peekFront() }
    empty() { return this.q1.isEmpty() }
}

// Cách 2: hai hàng đợi, lấy tốn O(n). push O(1); pop dời n − 1 phần tử sang q2, phần tử còn lại là đỉnh.
class PopCostlyTwoQueues {
    q1 = new Queue()
    q2 = new Queue()
    topValue = 0 // nhớ phần tử vào sau cùng để top() là O(1)
    moved = 0
    push(x) {
        this.q1.pushBack(x)
        this.topValue = x
    }
    pop() {
        while (this.q1.size() > 1) {
            this.topValue = this.q1.popFront() // phần tử dời sau cùng sẽ là đỉnh mới
            this.q2.pushBack(this.topValue)
            this.moved++
        }
        const x = this.q1.popFront()
        ;[this.q1, this.q2] = [this.q2, this.q1]
        return x
    }
    top() { return this.topValue }
    empty() { return this.q1.isEmpty() }
}

// Cách 3: một hàng đợi, xoay khi đẩy. Thêm x vào cuối rồi xoay size − 1 phần tử đứng trước nó ra sau.
class RotateOnPush {
    q = new Queue()
    moved = 0
    push(x) {
        this.q.pushBack(x)
        for (let i = this.q.size() - 1; i > 0; i--) {
            this.q.pushBack(this.q.popFront())
            this.moved++
        }
    }
    pop() { return this.q.popFront() }
    top() { return this.q.peekFront() }
    empty() { return this.q.isEmpty() }
}

// Cách 4: một hàng đợi, xoay khi lấy. push O(1); pop xoay size − 1 phần tử ra sau rồi lấy đầu hàng.
class RotateOnPop {
    q = new Queue()
    topValue = 0
    moved = 0
    push(x) {
        this.q.pushBack(x)
        this.topValue = x
    }
    pop() {
        for (let i = this.q.size() - 1; i > 0; i--) {
            this.topValue = this.q.popFront()
            this.q.pushBack(this.topValue)
            this.moved++
        }
        return this.q.popFront()
    }
    top() { return this.topValue }
    empty() { return this.q.isEmpty() }
}
```

```php
// Đề chỉ cho dùng năm thao tác của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, đếm, hỏi rỗng.
// SplQueue là danh sách liên kết hai chiều: enqueue (thêm vào cuối), dequeue (lấy đầu),
// bottom() (xem đầu), count(), isEmpty() đều O(1). Không dùng array_shift: nó đánh lại chỉ số
// mọi phần tử còn lại nên tốn O(n).

// Cách 1: hai hàng đợi, đẩy tốn O(n). q1 luôn xếp theo thứ tự ngăn xếp: đầu hàng là đỉnh.
class PushCostlyTwoQueues {
    private SplQueue $q1;
    private SplQueue $q2;
    public int $moved = 0; // số lần lấy một phần tử ra rồi xếp lại vào hàng, để đo
    public function __construct() { $this->q1 = new SplQueue(); $this->q2 = new SplQueue(); }
    public function push(int $x): void {
        $this->q2->enqueue($x); // phần tử mới đứng đầu q2
        while (!$this->q1->isEmpty()) { // xếp mọi phần tử cũ vào sau nó
            $this->q2->enqueue($this->q1->dequeue());
            $this->moved++;
        }
        [$this->q1, $this->q2] = [$this->q2, $this->q1];
    }
    public function pop(): int { return $this->q1->dequeue(); }
    public function top(): int { return $this->q1->bottom(); }
    public function empty(): bool { return $this->q1->isEmpty(); }
}

// Cách 2: hai hàng đợi, lấy tốn O(n). push O(1); pop dời n − 1 phần tử sang q2, phần tử còn lại là đỉnh.
class PopCostlyTwoQueues {
    private SplQueue $q1;
    private SplQueue $q2;
    private int $topValue = 0; // nhớ phần tử vào sau cùng để top() là O(1)
    public int $moved = 0;
    public function __construct() { $this->q1 = new SplQueue(); $this->q2 = new SplQueue(); }
    public function push(int $x): void {
        $this->q1->enqueue($x);
        $this->topValue = $x;
    }
    public function pop(): int {
        while ($this->q1->count() > 1) {
            $this->topValue = $this->q1->dequeue(); // phần tử dời sau cùng sẽ là đỉnh mới
            $this->q2->enqueue($this->topValue);
            $this->moved++;
        }
        $x = $this->q1->dequeue();
        [$this->q1, $this->q2] = [$this->q2, $this->q1];
        return $x;
    }
    public function top(): int { return $this->topValue; }
    public function empty(): bool { return $this->q1->isEmpty(); }
}

// Cách 3: một hàng đợi, xoay khi đẩy. Thêm x vào cuối rồi xoay count − 1 phần tử đứng trước nó ra sau.
class RotateOnPush {
    private SplQueue $q;
    public int $moved = 0;
    public function __construct() { $this->q = new SplQueue(); }
    public function push(int $x): void {
        $this->q->enqueue($x);
        for ($i = $this->q->count() - 1; $i > 0; $i--) {
            $this->q->enqueue($this->q->dequeue());
            $this->moved++;
        }
    }
    public function pop(): int { return $this->q->dequeue(); }
    public function top(): int { return $this->q->bottom(); }
    public function empty(): bool { return $this->q->isEmpty(); }
}

// Cách 4: một hàng đợi, xoay khi lấy. push O(1); pop xoay count − 1 phần tử ra sau rồi lấy đầu hàng.
class RotateOnPop {
    private SplQueue $q;
    private int $topValue = 0;
    public int $moved = 0;
    public function __construct() { $this->q = new SplQueue(); }
    public function push(int $x): void {
        $this->q->enqueue($x);
        $this->topValue = $x;
    }
    public function pop(): int {
        for ($i = $this->q->count() - 1; $i > 0; $i--) {
            $this->topValue = $this->q->dequeue();
            $this->q->enqueue($this->topValue);
            $this->moved++;
        }
        return $this->q->dequeue();
    }
    public function top(): int { return $this->topValue; }
    public function empty(): bool { return $this->q->isEmpty(); }
}
```

```rust
// Đề chỉ cho dùng năm thao tác của hàng đợi: thêm vào cuối, xem đầu, lấy đầu, đếm, hỏi rỗng.
// VecDeque là mảng vòng nên push_back, pop_front, front, len, is_empty đều O(1).
// Nó làm được cả push_front, pop_back; các kiểu dưới không dùng tới hai hàm đó.

// Cách 1: hai hàng đợi, đẩy tốn O(n). q1 luôn xếp theo thứ tự ngăn xếp: đầu hàng là đỉnh.
#[derive(Default)]
struct PushCostlyTwoQueues {
    q1: VecDeque<i32>,
    q2: VecDeque<i32>,
    moved: u64, // số lần lấy một phần tử ra rồi xếp lại vào hàng, để đo
}

impl PushCostlyTwoQueues {
    fn push(&mut self, x: i32) {
        self.q2.push_back(x); // phần tử mới đứng đầu q2
        while let Some(y) = self.q1.pop_front() {
            // xếp mọi phần tử cũ vào sau nó
            self.q2.push_back(y);
            self.moved += 1;
        }
        std::mem::swap(&mut self.q1, &mut self.q2);
    }
    fn pop(&mut self) -> i32 { self.q1.pop_front().unwrap() }
    fn top(&self) -> i32 { *self.q1.front().unwrap() }
    fn empty(&self) -> bool { self.q1.is_empty() }
}

// Cách 2: hai hàng đợi, lấy tốn O(n). push O(1); pop dời n − 1 phần tử sang q2, phần tử còn lại là đỉnh.
#[derive(Default)]
struct PopCostlyTwoQueues {
    q1: VecDeque<i32>,
    q2: VecDeque<i32>,
    top_value: i32, // nhớ phần tử vào sau cùng để top() là O(1)
    moved: u64,
}

impl PopCostlyTwoQueues {
    fn push(&mut self, x: i32) {
        self.q1.push_back(x);
        self.top_value = x;
    }
    fn pop(&mut self) -> i32 {
        while self.q1.len() > 1 {
            self.top_value = self.q1.pop_front().unwrap(); // phần tử dời sau cùng sẽ là đỉnh mới
            self.q2.push_back(self.top_value);
            self.moved += 1;
        }
        let x = self.q1.pop_front().unwrap();
        std::mem::swap(&mut self.q1, &mut self.q2);
        x
    }
    fn top(&self) -> i32 { self.top_value }
    fn empty(&self) -> bool { self.q1.is_empty() }
}

// Cách 3: một hàng đợi, xoay khi đẩy. Thêm x vào cuối rồi xoay len − 1 phần tử đứng trước nó ra sau.
#[derive(Default)]
struct RotateOnPush {
    q: VecDeque<i32>,
    moved: u64,
}

impl RotateOnPush {
    fn push(&mut self, x: i32) {
        self.q.push_back(x);
        for _ in 1..self.q.len() {
            let y = self.q.pop_front().unwrap();
            self.q.push_back(y);
            self.moved += 1;
        }
    }
    fn pop(&mut self) -> i32 { self.q.pop_front().unwrap() }
    fn top(&self) -> i32 { *self.q.front().unwrap() }
    fn empty(&self) -> bool { self.q.is_empty() }
}

// Cách 4: một hàng đợi, xoay khi lấy. push O(1); pop xoay len − 1 phần tử ra sau rồi lấy đầu hàng.
#[derive(Default)]
struct RotateOnPop {
    q: VecDeque<i32>,
    top_value: i32,
    moved: u64,
}

impl RotateOnPop {
    fn push(&mut self, x: i32) {
        self.q.push_back(x);
        self.top_value = x;
    }
    fn pop(&mut self) -> i32 {
        for _ in 1..self.q.len() {
            self.top_value = self.q.pop_front().unwrap();
            self.q.push_back(self.top_value);
            self.moved += 1;
        }
        self.q.pop_front().unwrap()
    }
    fn top(&self) -> i32 { self.top_value }
    fn empty(&self) -> bool { self.q.is_empty() }
}
```

Mọi file in `8/8 ca đúng`. Bản TypeScript và JavaScript in thêm phép đo ở trên và phép thử `shift()`; bản Python và PHP in phép thử lấy ở đầu mảng của ngôn ngữ đó (xem phần bẫy).

```text
$ node solution.ts
đẩy 10000, rồi xem đỉnh 10000 lần
  hai hàng đợi, đẩy O(n): 49995000 lần dời, 383.4 ms
  hai hàng đợi, lấy O(n): 0 lần dời, 0.6 ms
  một hàng đợi, xoay khi đẩy: 49995000 lần dời, 581.3 ms
  một hàng đợi, xoay khi lấy: 0 lần dời, 0.6 ms
đẩy 10000, rồi lấy hết
  hai hàng đợi, đẩy O(n): 49995000 lần dời, 519.2 ms
  hai hàng đợi, lấy O(n): 49995000 lần dời, 484.2 ms
  một hàng đợi, xoay khi đẩy: 49995000 lần dời, 541.0 ms
  một hàng đợi, xoay khi lấy: 49995000 lần dời, 612.8 ms
lấy hết 10000 phần tử: shift() 0.7 ms, hàng đợi có chỉ số đầu 0.3 ms
lấy hết 100000 phần tử: shift() 794.4 ms, hàng đợi có chỉ số đầu 0.5 ms
8/8 ca đúng

$ python3 solution.py
lấy hết 10000 phần tử: list.pop(0) 6.8 ms, deque.popleft() 0.4 ms
lấy hết 100000 phần tử: list.pop(0) 873.3 ms, deque.popleft() 4.7 ms
8/8 ca đúng

$ php solution.php
lấy hết 10000 phần tử: array_shift 59.7 ms, SplQueue 0.3 ms
lấy hết 50000 phần tử: array_shift 1469.6 ms, SplQueue 1.0 ms
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **"Đổ sang hàng thứ hai là lật được thứ tự."** Đúng với ngăn xếp, sai với hàng đợi: đổ một hàng đợi sang hàng khác giữ nguyên thứ tự. Hàng thứ hai chỉ là chỗ đứng tạm, và cách 3 cho thấy không cần nó.
- **Xoay sai số lần.** Sau khi thêm x, phải xoay đúng (số phần tử − 1) lần. Xoay thiếu một lần thì x không lên đầu; mình thử bớt một lần xoay trong bản sao của file TypeScript và cả 8 ca đều sai.
- **`top` của cách lấy tốn mà không nhớ `topValue`.** Hoặc `top` phải xoay cả hàng (O(n)), hoặc trả sai. Và sau `pop`, `topValue` phải là phần tử được chuyển sau cùng, không phải phần tử vừa bị lấy.
- **JavaScript và TypeScript: dùng `shift()` làm "lấy đầu".** Đặc tả ECMAScript cho `shift()` dời mọi phần tử còn lại lên một chỗ. Phép đo ở trên: lấy hết 10⁴ phần tử bằng `shift()` vẫn nhanh, nhưng 10⁵ phần tử mất gần 800 ms, so với 0,5 ms của hàng đợi có chỉ số đầu. Đừng dựa vào việc engine tối ưu được ở cỡ nhỏ.
- **Python: dùng `list.pop(0)`.** Tài liệu Python nói thẳng list không hiệu quả khi làm hàng đợi, vì lấy ở đầu phải dời mọi phần tử còn lại. Đo: 873 ms cho 10⁵ phần tử, so với 4,7 ms của `deque.popleft()`.
- **PHP: dùng `array_shift`.** Nó đánh lại mọi chỉ số số nguyên của mảng, nên mỗi lần O(n): 1,5 giây để lấy hết 5 × 10⁴ phần tử. `SplQueue` làm cùng việc trong khoảng 1 ms. Với `SplQueue`, xem đầu hàng là `bottom()`, không phải `top()`: `top()` trả phần tử ở **cuối**.
- **Go: hàng đợi kiểu `q = q[1:]`.** Cắt slice không giải phóng phần đầu của mảng bên dưới; một hàng sống lâu cứ thêm ở cuối và cắt ở đầu sẽ giữ bộ nhớ của mọi phần tử đã lấy cho tới khi `append` cấp mảng mới. Bản Go ở đây giữ chỉ số đầu và chép phần còn lại sang slice mới khi đã lấy quá nửa.
- **Java: khai báo biến kiểu `ArrayDeque` hoặc `LinkedList`.** Hai lớp đó có cả `pollLast`, `peekLast`, `push` ở đầu, tức làm được ngăn xếp ngay, và dùng chúng là phá luật của đề. Khai báo kiểu `Queue<Integer>` để trình biên dịch chỉ cho gọi `offer`, `peek`, `poll`, `size`, `isEmpty`.
- **Rust: `VecDeque` có sẵn `pop_back`.** Gọi nó là xong bài nhưng sai luật. Bản Rust chỉ dùng `push_back`, `pop_front`, `front`, `len`, `is_empty`; `std::mem::swap` đổi hai hàng mà không chép phần tử.

## Câu hỏi tự kiểm tra

> [!question]- Hàng (từ đầu tới cuối) đang là 3, 1. Với cách xoay khi đẩy, `push(4)` đi qua những trạng thái nào?
> Thêm 4: 3, 1, 4. Xoay 2 lần: 1, 4, 3 rồi 4, 3, 1. Giờ `top()` trả 4, và sau khi lấy 4 thì 3 đứng đầu, đúng thứ tự ngăn xếp.

> [!question]- Vì sao đổ một hàng đợi sang hàng đợi khác không giúp gì, trong khi đổ ngăn xếp thì có?
> Đổ ngăn xếp lấy từ đỉnh (mới nhất) và đẩy lên đỉnh ngăn kia, nên phần tử mới nhất xuống đáy: thứ tự lật ngược. Đổ hàng đợi lấy từ đầu (cũ nhất) và thêm vào cuối hàng kia, nên phần tử cũ nhất vẫn đứng đầu: thứ tự giữ nguyên.

> [!question]- Ở cách xoay khi lấy, sau `pop` thì `topValue` được cập nhật thế nào, và vì sao đúng?
> Trong lúc xoay n − 1 phần tử ra sau, mỗi phần tử xoay được ghi vào `topValue`. Phần tử xoay sau cùng là phần tử đứng ngay trước đỉnh cũ theo thứ tự vào, tức phần tử vào sau cùng trong số còn lại: đỉnh mới.

> [!question]- Tải là 10⁴ lần `push` rồi 10⁴ lần `top`, không có `pop`. Nên chọn cách nào, và mỗi cách dời bao nhiêu lần?
> Xoay khi lấy (hoặc hai hàng, lấy tốn): 0 lần dời, vì không có `pop` và `top` đọc `topValue`. Xoay khi đẩy dời 10⁴ × (10⁴ − 1) / 2 = 49 995 000 lần.

> [!question]- Đẩy n phần tử bằng cách xoay khi đẩy tốn bao nhiêu lần dời? Có phải O(1) khấu hao như hai ngăn lười ở bài ngược lại không?
> 0 + 1 + … + (n − 1) = n(n − 1)/2, trung bình khoảng n/2 lần mỗi `push`, tức O(n) khấu hao. Khác bài ngược lại, ở đây một phần tử bị xoay lại mỗi khi có phần tử mới đẩy lên trên nó, nên không có giới hạn "mỗi phần tử một lần".

## Tham khảo

- [LeetCode 225: Implement Stack using Queues](https://leetcode.com/problems/implement-stack-using-queues/)
- [Python tutorial: Using lists as queues](https://docs.python.org/3/tutorial/datastructures.html#using-lists-as-queues). Đoạn nói list chậm khi lấy ở đầu.
- [Python: collections.deque](https://docs.python.org/3/library/collections.html#collections.deque)
- [PHP manual: array_shift](https://www.php.net/manual/en/function.array-shift.php) và [SplQueue](https://www.php.net/manual/en/class.splqueue.php)
- [The Go Blog: Go Slices: usage and internals](https://go.dev/blog/slices-intro). Mục "A possible gotcha" về phần mảng bị giữ lại sau khi cắt.
- [MDN: Array.prototype.shift()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/shift)
- [Rust std: VecDeque](https://doc.rust-lang.org/std/collections/struct.VecDeque.html)
