---
title: "Thiết kế stack và queue: hàng đợi từ hai ngăn xếp, bộ đệm vòng và ngăn xếp theo tần suất"
description: "Ga 10 của tuyến NeetCode Mảng và chuỗi: dựng hàng đợi từ ngăn xếp và ngược lại, dựng hàng đợi trên một mảng cố định, và dựng ngăn xếp lấy ra phần tử xuất hiện nhiều nhất, mỗi thao tác O(1) hoặc O(1) khấu hao."
date: 2026-12-11T12:00:00+07:00
tags: [algorithms, neetcode, stack, queue, design]
type: learn
level: intermediate
series: neetcode-arr
part: 10
draft: false
sources:
  - https://leetcode.com/problems/implement-queue-using-stacks/
  - https://leetcode.com/problems/implement-stack-using-queues/
  - https://leetcode.com/problems/maximum-frequency-stack/
  - https://leetcode.com/problems/design-circular-queue/
  - https://docs.python.org/3/library/collections.html#collections.deque
  - https://doc.rust-lang.org/std/collections/struct.VecDeque.html
---

> [!tldr] Đọc nhanh
> - Pattern: dựng một cấu trúc có thứ tự ra cho trước (vào trước ra trước, vào sau ra trước, nhiều nhất ra trước) trên một kho có thứ tự khác, bằng cách giữ một **bất biến** nói phần tử sắp ra nằm ở đâu.
> - Bài neo Implement Queue using Stacks: [[concepts/two-stack-queue|hàng đợi hai ngăn xếp]]. Phần tử mới vào `inbox`; chỉ khi `outbox` rỗng mới đổ cả `inbox` sang, làm đảo thứ tự. Mỗi phần tử bị dời đúng một lần, nên mỗi thao tác là [[concepts/amortized-o1|O(1) khấu hao]]. Đổ qua đổ lại ở mỗi lần push thì 2000 phần tử tốn 3 998 000 lần dời thay vì 2000.
> - Chiều ngược lại không có mẹo đó: [[concepts/queue-rotation|xoay hàng đợi]] sau mỗi push để phần tử mới lên đầu, push O(n), pop O(1).
> - Design Circular Queue: [[concepts/ring-buffer|bộ đệm vòng]] k ô, nhớ `head` và `count`, đuôi là `(head + count) % k`. Chỉ nhớ `head` và `tail` thì hàng rỗng và hàng đầy trông giống hệt nhau.
> - Maximum Frequency Stack: [[concepts/frequency-stacks|ngăn xếp theo tần suất]], mỗi tần suất f một ngăn xếp. Lấy ra từ ngăn của tần suất lớn nhất, và để nguyên các bản sao ở ngăn thấp hơn.

> [!info] Bối cảnh
> Ga 10 của [[series/neetcode-arr|tuyến NeetCode: Mảng và chuỗi]]. Ở [[posts/2026-11-23-neetcode-stack|ga 6: Ngăn xếp]], mình dùng [[concepts/stack|ngăn xếp]] có sẵn; ở [[posts/2026-12-09-neetcode-hash-table-design|ga 9]], mình tự dựng bảng băm. Ga này tự dựng ngăn xếp và hàng đợi, khi đề chỉ cho dùng cấu trúc còn lại hoặc một mảng cố định. Bạn chỉ cần biết mảng và vòng lặp; các thuật ngữ còn lại có trong từ điển ngay dưới.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Ngăn xếp (stack)**: chỉ thêm và lấy ở một đầu, gọi là đỉnh; vào sau thì ra trước (LIFO). Xem [[concepts/stack|Stack]].
> - **Hàng đợi (queue)**: thêm ở cuối, lấy ở đầu; vào trước thì ra trước (FIFO), như hàng người chờ tính tiền.
> - **push, pop, peek/top**: thêm một phần tử, lấy ra một phần tử, xem phần tử sắp ra mà không lấy.
> - **Bất biến (invariant)**: một điều mình cam kết luôn đúng giữa hai thao tác, ví dụ "đỉnh `outbox` là đầu hàng". Mỗi thao tác chỉ cần giữ cho điều đó còn đúng.
> - **Khấu hao (amortized)**: chi phí trung bình mỗi thao tác khi chia đều vài thao tác đắt cho cả dãy. Xem [[concepts/amortized-o1|Amortized O(1)]] và [[concepts/aggregate-analysis|Aggregate Analysis]].
> - **Phép chia lấy dư (`%`)**: `7 % 3` là 1. Trên bộ đệm vòng, `(i + 1) % k` đưa chỉ số cuối mảng về 0.
> - **Hàng đợi hai đầu (deque)**: thêm và lấy được ở cả hai đầu. `deque` của Python, `ArrayDeque` của Java, `VecDeque` của Rust là deque có sẵn.

## Hình dung trước: bếp của một quán ăn

Bếp nhận phiếu gọi món bằng một **cây ghim**: phiếu mới cắm đè lên trên, nên rút ra thì được phiếu mới nhất. Bếp lại muốn nấu theo thứ tự khách gọi. Cách của bếp trưởng: khi khay "đang nấu" hết phiếu, rút cả xấp ra khỏi cây ghim, lật ngược đặt vào khay; phiếu cũ nhất giờ nằm trên cùng. Phiếu mới vẫn cắm vào cây ghim, chờ tới lần lật sau. Cửa ra món có một bàn tròn k ô; người bưng đi vòng theo một chiều, nhớ ô đang tới lượt và số đĩa đang chờ. Hôm đông, bếp ưu tiên món đang được gọi nhiều nhất, và có cả một dãy cây ghim đánh số 1, 2, 3…: lần thứ f một món được gọi thì phiếu cắm vào cây ghim số f.

| Đời thường | Khái niệm |
|---|---|
| Cây ghim phiếu: phiếu mới đè lên trên | [[concepts/stack\|ngăn xếp]] |
| Khách được phục vụ theo thứ tự gọi | hàng đợi |
| Cây ghim nhận phiếu, khay "đang nấu" để lấy phiếu | `inbox` và `outbox` của [[concepts/two-stack-queue\|hàng đợi hai ngăn xếp]] |
| Chỉ lật xấp phiếu khi khay đã hết | dời lười, mỗi phiếu bị lật đúng một lần: [[concepts/amortized-o1\|O(1) khấu hao]] |
| Một hàng người, người mới tới thì mọi người phía trước lần lượt vòng ra sau | [[concepts/queue-rotation\|xoay hàng đợi]]: ngăn xếp từ một hàng đợi |
| Bàn tròn k ô, nhớ ô tới lượt và số đĩa đang chờ | [[concepts/ring-buffer\|bộ đệm vòng]] với `head` và `count` |
| Dãy cây ghim đánh số theo lần gọi thứ mấy của món | [[concepts/frequency-stacks\|ngăn xếp theo tần suất]] |

```mermaid
flowchart TB
  A["push(x)"] --> B["đặt x lên đỉnh inbox"]
  B ~~~ C
  C["pop() hoặc peek()"] --> D["outbox còn<br/>phần tử?"]
  D -->|"còn"| E["lấy đỉnh outbox"]
  D -->|"rỗng"| F["đổ hết inbox<br/>sang outbox"]
  F --> E
```

## Vấn đề: đề chỉ cho dùng cấu trúc "sai"

Implement Queue using Stacks đòi một hàng đợi có `push`, `pop`, `peek`, `empty`, nhưng chỉ được dùng các thao tác của ngăn xếp: thêm lên đỉnh, lấy từ đỉnh, xem đỉnh, hỏi kích thước. Có tối đa 100 lời gọi, và phần nâng cao hỏi: làm sao để mỗi thao tác là O(1) khấu hao? Ba bài còn lại của ga cùng một kiểu: Implement Stack using Queues làm điều ngược lại, Design Circular Queue chỉ cho một mảng cố định k ô, và Maximum Frequency Stack đòi một ngăn xếp lấy ra phần tử xuất hiện nhiều nhất.

Mình từng nghĩ hàng đợi từ hai ngăn xếp phải tốn O(n) mỗi thao tác: muốn lấy phần tử đáy thì phải dỡ hết những phần tử phía trên ra chỗ khác, rồi chất lại. Cách đó đúng, nhưng làm thừa: lần sau lại dỡ ra đúng những phần tử đó. Hóa ra chỉ cần **không chất lại**. Sau khi dỡ, ngăn thứ hai đang giữ đúng thứ tự ra của hàng đợi, và nó còn dùng được cho tới khi cạn.

## Cơ chế

### Bài neo Implement Queue using Stacks: dời lười

Hai ngăn xếp, mỗi ngăn một vai:

- `inbox` nhận mọi phần tử mới.
- `outbox` giữ phần tử theo đúng thứ tự ra. Bất biến: **đỉnh `outbox` là đầu hàng**, và mọi phần tử trong `outbox` vào hàng sớm hơn mọi phần tử trong `inbox`.

| Thao tác | Làm gì | Chi phí |
|---|---|---|
| `push(x)` | đặt x lên đỉnh `inbox` | O(1) |
| `pop()` | `outbox` rỗng thì đổ hết `inbox` sang; rồi lấy đỉnh `outbox` | O(n) tệ nhất, O(1) khấu hao |
| `peek()` | như `pop` nhưng chỉ xem | O(n) tệ nhất, O(1) khấu hao |
| `empty()` | cả hai ngăn đều rỗng | O(1) |

Đổ `inbox` sang `outbox` là lấy từng phần tử từ đỉnh này đặt lên đỉnh kia, nên thứ tự bị đảo: phần tử vào sớm nhất, đang nằm đáy `inbox`, lên đỉnh `outbox`. Chỗ dễ sai là **lúc nào** được đổ. Nếu `outbox` còn phần tử mà vẫn đổ thêm, phần tử mới từ `inbox` sẽ nằm *trên* những phần tử cũ hơn, và bất biến vỡ. Hình 1 đi qua đúng tình huống đó: `push(4)` xảy ra khi `outbox` còn 2 và 3, nên 4 phải chờ ở `inbox`.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/neetcode-stack-queue-design/two-stack-transfer.html" title="Hàng đợi hai ngăn xếp qua bảy bước push, pop và dời lười" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Bốn phần tử đi qua hàng đợi hai ngăn xếp: chỉ những lần pop gặp outbox rỗng mới dời, và tổng cộng bốn phần tử bị dời bốn lần.</span><a href="../diagrams/neetcode-stack-queue-design/two-stack-transfer.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

### Vì sao O(1) khấu hao

Một lần `pop` riêng lẻ có thể tốn O(n): lần pop đầu sau n lần push phải dời n phần tử. Nhưng hãy đếm theo phần tử thay vì theo thao tác ([[concepts/aggregate-analysis|phân tích gộp]]). Trong cả đời mình, mỗi phần tử chỉ trải qua tối đa bốn thao tác ngăn xếp: vào `inbox`, ra khỏi `inbox`, vào `outbox`, ra khỏi `outbox`. Phần tử đã vào `outbox` thì không bao giờ quay lại `inbox`. Vậy n thao tác hàng đợi tốn tối đa 4n thao tác ngăn xếp, trung bình O(1) mỗi thao tác.

Nói theo kiểu trả trước: mỗi lần `push` trả 3 đồng, 1 đồng cho chính nó và 2 đồng gửi lại cho lần dời sau này của phần tử đó (lấy khỏi `inbox`, đặt vào `outbox`). Khi tới lúc dời, tiền đã có sẵn, nên `pop` chỉ phải trả 1 đồng cho việc lấy đỉnh `outbox`.

Khoản tiết kiệm đến từ chữ "lười". Bản ngây thơ giữ một ngăn xếp luôn theo thứ tự hàng đợi: mỗi lần `push` đổ hết sang ngăn phụ, đặt phần tử mới, rồi đổ ngược về. File code đếm số lần dời với 2000 lần push rồi 2000 lần pop:

| Cách | Số lần dời phần tử | Chi phí mỗi push |
|---|---|---|
| đổ qua rồi đổ về ở mỗi lần `push` | 3 998 000 | O(n) |
| dời lười, chỉ khi `outbox` rỗng | 2000 | O(1) khấu hao |

3 998 000 = 2000 × 1999: lần push thứ i dời 2(i − 1) phần tử. Con số này giống nhau ở cả bảy ngôn ngữ vì nó đếm thao tác chứ không đo thời gian.

### Chiều ngược lại, Implement Stack using Queues: xoay hàng đợi

Giờ chỉ có hàng đợi: thêm ở cuối, lấy ở đầu, xem đầu, hỏi kích thước. Bất biến mình chọn: **đầu hàng là đỉnh ngăn xếp**. Sau khi thêm x vào cuối, lấy lần lượt n − 1 phần tử đứng trước nó ra khỏi đầu rồi thêm lại vào cuối. Cả hàng xoay một vòng, x lên đầu, các phần tử khác giữ nguyên thứ tự tương đối. `push` tốn O(n), còn `pop` và `top` chỉ là lấy hay xem đầu hàng, O(1).

Đề gốc cho hai hàng đợi; phần nâng cao hỏi làm bằng một. Một hàng đợi là đủ vì phép xoay không cần chỗ chứa tạm. Cũng có thể làm ngược lại: `push` O(1), còn `pop` xoay n − 1 phần tử ra sau để lấy phần tử cuối.

Chiều này không có mẹo khấu hao như bài neo. Mình hiểu nó như sau: đổ một ngăn xếp sang ngăn khác làm **đảo** thứ tự, và thứ tự đảo đó dùng được cho mọi lần pop sau; còn cho phần tử đi qua một hàng đợi thì thứ tự **giữ nguyên**, nên một vòng xoay không để lại gì có ích cho lần sau.

### Design Circular Queue: bộ đệm vòng

Hàng đợi có sức chứa cố định k, trên một mảng k ô. Cách dễ nhất là thêm vào cuối mảng và xóa ở đầu mảng, nhưng xóa ở đầu phải dời mọi phần tử còn lại lên một ô. [[concepts/ring-buffer|Bộ đệm vòng]] thì để phần tử đứng yên và cho **chỉ số** chạy vòng:

- `head`: ô của đầu hàng. `count`: số phần tử đang có.
- Thêm (`enQueue`): đầy (`count == k`) thì trả `false`; không thì ghi vào ô `(head + count) % k`, tăng `count`.
- Lấy (`deQueue`): rỗng thì trả `false`; không thì `head = (head + 1) % k`, giảm `count`. Ô cũ không cần xóa, lần ghi sau sẽ đè lên.
- `Front` là `a[head]`, `Rear` là `a[(head + count − 1) % k]`; hàng rỗng thì cả hai trả −1.

Mọi thao tác đều O(1) thật sự, không cần khấu hao. Chỗ đáng nói là vì sao mình nhớ `count` thay vì một chỉ số đuôi `tail`. Với k = 3, hàng rỗng có `head == tail`; thêm ba phần tử thì `tail` chạy hết một vòng và lại bằng `head`. Hai trạng thái trái ngược trông giống hệt nhau. Có ba cách gỡ: giữ `count` (cách của mình), chừa trống một ô (mảng k + 1 ô, "đầy" là `(tail + 1) % (k + 1) == head`), hoặc thêm một cờ `full`.

`VecDeque` của Rust là một bộ đệm vòng tự nới, theo đúng tài liệu của nó; `ArrayDeque` của Java cũng là deque trên mảng tự nới. Bài này chỉ bỏ phần tự nới đi.

### Maximum Frequency Stack: mỗi tần suất một ngăn xếp

`pop` phải lấy ra phần tử xuất hiện nhiều nhất trong ngăn xếp; hòa thì lấy phần tử gần đỉnh nhất. Mình từng nghĩ phải giữ các phần tử sắp theo tần suất, và mỗi lần tần suất đổi thì gỡ phần tử ra khỏi chỗ cũ. Hóa ra không cần gỡ gì cả. [[concepts/frequency-stacks|Ngăn xếp theo tần suất]] dùng hai thứ:

- `freq[x]`: x đang xuất hiện mấy lần.
- `groups[f]`: một ngăn xếp các phần tử **theo thứ tự lúc chúng đạt tần suất f**.

`push(x)`: tăng `freq[x]` lên f, rồi đặt x lên đỉnh `groups[f]`. Phần tử push ba lần nằm ở cả `groups[1]`, `groups[2]` và `groups[3]`. `pop()`: lấy đỉnh của `groups[maxFreq]`, giảm `freq` của nó; nếu ngăn đó rỗng thì `maxFreq` giảm 1.

Vì sao đúng? Bản sao ở ngăn thấp không sai: khi x mất một lần xuất hiện và còn tần suất 2, thì lúc nó đạt tần suất 2 chính là chỗ `groups[2]` đã ghi. Trong một ngăn, phần tử đạt tần suất f muộn nhất nằm trên đỉnh, và đó cũng là phần tử có lần xuất hiện cuối gần đỉnh ngăn xếp nhất, đúng luật hòa. Còn `maxFreq` chỉ cần giảm đúng 1: mọi phần tử ở ngăn f đều có bản sao ở ngăn f − 1, nên ngăn f − 1 không thể rỗng. Mọi thao tác là O(1). Một cách khác là đưa cặp (tần suất, thứ tự push) vào một heap lớn nhất, tốn O(log n) mỗi thao tác.

### Khuôn chung

```text
1. Ghi ra hợp đồng: có những thao tác nào,
   phần tử nào phải ra trước.
2. Chọn kho bên dưới và một bất biến nói
   phần tử sắp ra nằm ở đâu: đỉnh outbox,
   đầu hàng sau khi xoay, a[head],
   đỉnh groups[maxFreq].
3. Mỗi thao tác chỉ làm đủ để bất biến còn
   đúng; việc đắt thì hoãn tới lúc buộc phải làm.
4. Nói rõ chi phí là tệ nhất hay khấu hao.
```

### Bốn bài, bốn bất biến

| Bài | Điểm khác |
|---|---|
| [[problems/implement-queue-using-stacks\|Implement Queue using Stacks]] | Bài neo. Hai ngăn xếp `inbox` và `outbox`; chỉ đổ khi `outbox` rỗng. `pop` tệ nhất O(n) nhưng O(1) khấu hao. |
| [[problems/implement-stack-using-queues\|Implement Stack using Queues]] | Chiều ngược lại. Một hàng đợi, xoay n − 1 phần tử sau mỗi `push` để phần tử mới lên đầu. `push` O(n), không có mẹo khấu hao. |
| [[problems/design-circular-queue\|Design Circular Queue]] | Mảng cố định k ô, `head` và `count`, chỉ số chạy vòng bằng `% k`. Mọi thao tác O(1) tệ nhất; phân biệt rỗng và đầy bằng `count`. |
| [[problems/maximum-frequency-stack\|Maximum Frequency Stack]] | Thứ tự ra theo tần suất rồi theo độ gần đỉnh. Mỗi tần suất một ngăn xếp, giữ bản sao ở ngăn thấp; O(1) mỗi thao tác. |

## Ví dụ chạy được

Mỗi file dựng cả bốn cấu trúc, rồi tự chạy 22 ca. Mười ca viết tay gồm `push` xen giữa các lần `pop`, kiểm 1000 phần tử bị dời đúng 1000 lần, ngăn xếp tần suất có hòa, hàng vòng đầy, rỗng và k = 1. Mười hai ca còn lại chạy thao tác ngẫu nhiên (20 000 lượt cho hàng đợi, 5000 cho ngăn xếp từ hàng đợi, 3000 cho ngăn xếp tần suất) và so từng kết quả với một mô hình đơn giản làm đáp án: mảng hay deque có sẵn, và với bài 895 là bản chậm đếm lại tần suất ở mỗi lần `pop`. Cuối file là phép đếm số lần dời ở trên.

Tải [TypeScript](../code/neetcode-stack-queue-design/station.ts), [Python](../code/neetcode-stack-queue-design/station.py), [Go](../code/neetcode-stack-queue-design/station.go), [Java](../code/neetcode-stack-queue-design/station.java), [JavaScript](../code/neetcode-stack-queue-design/station.js), [PHP](../code/neetcode-stack-queue-design/station.php) hoặc [Rust](../code/neetcode-stack-queue-design/station.rs). Các tab chỉ hiện bài neo.

```ts
// 232. Implement Queue using Stacks (bài neo): hai ngăn xếp, dời lười.
// inbox nhận phần tử mới; outbox giữ phần tử theo thứ tự ra. Chỉ dời khi outbox rỗng.
class MyQueue {
  private inbox: number[] = [];
  private outbox: number[] = [];
  moves = 0; // số lần một phần tử bị dời từ inbox sang outbox

  push(x: number): void {
    this.inbox.push(x);
  }

  pop(): number {
    this.refill();
    return this.outbox.pop()!;
  }

  peek(): number {
    this.refill();
    return this.outbox[this.outbox.length - 1];
  }

  empty(): boolean {
    return this.inbox.length === 0 && this.outbox.length === 0;
  }

  // Đổ inbox sang outbox làm đảo ngược thứ tự: phần tử vào sớm nhất lên đỉnh outbox.
  private refill(): void {
    if (this.outbox.length > 0) return; // còn hàng thì chưa dời, nếu không sẽ trộn thứ tự
    while (this.inbox.length > 0) {
      this.outbox.push(this.inbox.pop()!);
      this.moves++;
    }
  }
}
```

```py
# 232. Implement Queue using Stacks (bài neo): hai ngăn xếp, dời lười.
# inbox nhận phần tử mới; outbox giữ phần tử theo thứ tự ra. Chỉ dời khi outbox rỗng.
class MyQueue:
    def __init__(self) -> None:
        self.inbox: list[int] = []
        self.outbox: list[int] = []
        self.moves = 0  # số lần một phần tử bị dời từ inbox sang outbox

    def push(self, x: int) -> None:
        self.inbox.append(x)

    def pop(self) -> int:
        self._refill()
        return self.outbox.pop()

    def peek(self) -> int:
        self._refill()
        return self.outbox[-1]

    def empty(self) -> bool:
        return not self.inbox and not self.outbox

    # Đổ inbox sang outbox làm đảo ngược thứ tự: phần tử vào sớm nhất lên đỉnh outbox.
    def _refill(self) -> None:
        if self.outbox:  # còn hàng thì chưa dời, nếu không sẽ trộn thứ tự
            return
        while self.inbox:
            self.outbox.append(self.inbox.pop())
            self.moves += 1
```

```go
// 232. Implement Queue using Stacks (bài neo): hai ngăn xếp, dời lười.
// inbox nhận phần tử mới; outbox giữ phần tử theo thứ tự ra. Chỉ dời khi outbox rỗng.
type MyQueue struct {
	inbox, outbox []int
	moves         int // số lần một phần tử bị dời từ inbox sang outbox
}

func (q *MyQueue) Push(x int) {
	q.inbox = append(q.inbox, x)
}

func (q *MyQueue) Pop() int {
	q.refill()
	x := q.outbox[len(q.outbox)-1]
	q.outbox = q.outbox[:len(q.outbox)-1]
	return x
}

func (q *MyQueue) Peek() int {
	q.refill()
	return q.outbox[len(q.outbox)-1]
}

func (q *MyQueue) Empty() bool {
	return len(q.inbox) == 0 && len(q.outbox) == 0
}

// Đổ inbox sang outbox làm đảo ngược thứ tự: phần tử vào sớm nhất lên đỉnh outbox.
func (q *MyQueue) refill() {
	if len(q.outbox) > 0 { // còn hàng thì chưa dời, nếu không sẽ trộn thứ tự
		return
	}
	for len(q.inbox) > 0 {
		last := len(q.inbox) - 1
		q.outbox = append(q.outbox, q.inbox[last])
		q.inbox = q.inbox[:last]
		q.moves++
	}
}
```

```java
// Ngăn xếp số nguyên trên mảng tự nới, để khỏi đóng gói int thành Integer.
static final class IntStack {
    private int[] a = new int[8];
    private int size = 0;

    void push(int x) {
        if (size == a.length) a = java.util.Arrays.copyOf(a, size * 2);
        a[size++] = x;
    }
    int pop() { return a[--size]; }
    int peek() { return a[size - 1]; }
    boolean isEmpty() { return size == 0; }
}

// 232. Implement Queue using Stacks (bài neo): hai ngăn xếp, dời lười.
// inbox nhận phần tử mới; outbox giữ phần tử theo thứ tự ra. Chỉ dời khi outbox rỗng.
static class MyQueue {
    private final IntStack inbox = new IntStack();
    private final IntStack outbox = new IntStack();
    int moves = 0; // số lần một phần tử bị dời từ inbox sang outbox

    public void push(int x) {
        inbox.push(x);
    }

    public int pop() {
        refill();
        return outbox.pop();
    }

    public int peek() {
        refill();
        return outbox.peek();
    }

    public boolean empty() {
        return inbox.isEmpty() && outbox.isEmpty();
    }

    // Đổ inbox sang outbox làm đảo ngược thứ tự: phần tử vào sớm nhất lên đỉnh outbox.
    private void refill() {
        if (!outbox.isEmpty()) return; // còn hàng thì chưa dời, nếu không sẽ trộn thứ tự
        while (!inbox.isEmpty()) {
            outbox.push(inbox.pop());
            moves++;
        }
    }
}
```

```js
// 232. Implement Queue using Stacks (bài neo): hai ngăn xếp, dời lười.
// inbox nhận phần tử mới; outbox giữ phần tử theo thứ tự ra. Chỉ dời khi outbox rỗng.
class MyQueue {
  inbox = [];
  outbox = [];
  moves = 0; // số lần một phần tử bị dời từ inbox sang outbox

  push(x) {
    this.inbox.push(x);
  }

  pop() {
    this.refill();
    return this.outbox.pop();
  }

  peek() {
    this.refill();
    return this.outbox[this.outbox.length - 1];
  }

  empty() {
    return this.inbox.length === 0 && this.outbox.length === 0;
  }

  // Đổ inbox sang outbox làm đảo ngược thứ tự: phần tử vào sớm nhất lên đỉnh outbox.
  refill() {
    if (this.outbox.length > 0) return; // còn hàng thì chưa dời, nếu không sẽ trộn thứ tự
    while (this.inbox.length > 0) {
      this.outbox.push(this.inbox.pop());
      this.moves++;
    }
  }
}
```

```php
// 232. Implement Queue using Stacks (bài neo): hai ngăn xếp, dời lười.
// inbox nhận phần tử mới; outbox giữ phần tử theo thứ tự ra. Chỉ dời khi outbox rỗng.
class MyQueue
{
    private array $inbox = [];
    private array $outbox = [];
    public int $moves = 0; // số lần một phần tử bị dời từ inbox sang outbox

    function push(int $x): void
    {
        $this->inbox[] = $x;
    }

    function pop(): int
    {
        $this->refill();
        return array_pop($this->outbox);
    }

    function peek(): int
    {
        $this->refill();
        return $this->outbox[count($this->outbox) - 1];
    }

    function empty(): bool
    {
        return !$this->inbox && !$this->outbox;
    }

    // Đổ inbox sang outbox làm đảo ngược thứ tự: phần tử vào sớm nhất lên đỉnh outbox.
    private function refill(): void
    {
        if ($this->outbox) {
            return; // còn hàng thì chưa dời, nếu không sẽ trộn thứ tự
        }
        while ($this->inbox) {
            $this->outbox[] = array_pop($this->inbox);
            $this->moves++;
        }
    }
}
```

```rs
// 232. Implement Queue using Stacks (bài neo): hai ngăn xếp, dời lười.
// inbox nhận phần tử mới; outbox giữ phần tử theo thứ tự ra. Chỉ dời khi outbox rỗng.
#[derive(Default)]
struct MyQueue {
    inbox: Vec<i32>,
    outbox: Vec<i32>,
    moves: usize, // số lần một phần tử bị dời từ inbox sang outbox
}

impl MyQueue {
    fn new() -> Self {
        Self::default()
    }

    fn push(&mut self, x: i32) {
        self.inbox.push(x);
    }

    fn pop(&mut self) -> i32 {
        self.refill();
        self.outbox.pop().unwrap()
    }

    fn peek(&mut self) -> i32 {
        self.refill();
        *self.outbox.last().unwrap()
    }

    fn empty(&self) -> bool {
        self.inbox.is_empty() && self.outbox.is_empty()
    }

    // Đổ inbox sang outbox làm đảo ngược thứ tự: phần tử vào sớm nhất lên đỉnh outbox.
    fn refill(&mut self) {
        if !self.outbox.is_empty() {
            return; // còn hàng thì chưa dời, nếu không sẽ trộn thứ tự
        }
        while let Some(x) = self.inbox.pop() {
            self.outbox.push(x);
            self.moves += 1;
        }
    }
}
```

```text
$ node station.ts
2000 push rồi 2000 pop, dời ngay mỗi lần push: 3998000 lần dời
2000 push rồi 2000 pop, dời lười khi outbox rỗng: 2000 lần dời
22/22 ca đúng
```

Python, Go, Java, JavaScript, PHP và Rust in đúng ba dòng này.

## Hiểu lầm và bẫy hay gặp

- **"Hàng đợi hai ngăn xếp đổ qua đổ lại ở mỗi thao tác."** Chỉ đổ khi `outbox` rỗng, và không bao giờ đổ ngược về. Mỗi phần tử bị dời một lần, nên tổng chi phí là O(n) cho n thao tác.
- **Đổ khi `outbox` còn phần tử.** Phần tử mới nằm đè lên phần tử cũ, và `pop` trả sai thứ tự. Mình thử bỏ dòng kiểm tra `outbox` rỗng trong một bản sao của file TypeScript: 3 trong 22 ca báo sai, kể cả ca `push` xen giữa các lần `pop`.
- **Nhầm O(1) khấu hao với O(1) mỗi lần.** Một lần `pop` vẫn có thể tốn O(n). Với hệ thống cần độ trễ đều cho từng thao tác, đó là khác biệt thật.
- **Hàng đợi bằng `list.pop(0)` của Python hay `array.shift()` của JavaScript.** Tài liệu Python nói rõ `pop(0)` trên list tốn O(n) vì phải dời dữ liệu; dùng `collections.deque`. Lấy đầu mảng trong JavaScript cũng dời các phần tử còn lại về mặt ngữ nghĩa; bộ đệm vòng hay một chỉ số `head` tránh được việc đó.
- **Bộ đệm vòng chỉ nhớ `head` và `tail`.** Rỗng và đầy cùng có `head == tail`. Giữ `count`, chừa một ô, hoặc thêm cờ.
- **Lùi chỉ số bằng `(tail − 1) % k`.** Khi `tail` là 0, kết quả là −1 trong JavaScript, Java, Go và PHP; với `usize` của Rust thì phép trừ tràn và panic ở bản debug. Viết `(tail − 1 + k) % k`, hoặc tính từ `head + count − 1` như ở trên, vốn không bao giờ âm khi hàng có phần tử.
- **Ngăn xếp tần suất: gỡ phần tử khỏi các ngăn thấp khi pop.** Không cần, và làm thế sẽ sai: bản sao ở ngăn thấp chính là thông tin cho những lần pop sau.
- **PHP: `SplQueue::top()` không phải đầu hàng.** `SplQueue` kế thừa danh sách liên kết hai chiều; `top()` xem phần tử ở **cuối**, `bottom()` mới là đầu hàng.
- **Java: `Queue<Integer>.poll()` trên hàng rỗng trả `null`.** Gán vào `int` thì gặp `NullPointerException` lúc mở hộp. Đề đảm bảo không gọi `pop` trên hàng rỗng, nhưng code ngoài đời phải kiểm.

## Câu hỏi tự kiểm tra

> [!question]- Hàng đợi hai ngăn xếp: push 1, push 2, pop, push 3, pop, pop. Mỗi pop trả gì, và tổng cộng bao nhiêu lần dời?
> Pop đầu tiên gặp `outbox` rỗng nên dời 1 và 2, trả 1. Push 3 vào `inbox`. Pop thứ hai lấy 2 từ `outbox`, không dời. Pop thứ ba gặp `outbox` rỗng, dời 3 rồi trả 3. Kết quả 1, 2, 3, tổng 3 lần dời.

> [!question]- Vì sao không được đổ `inbox` sang `outbox` khi `outbox` còn phần tử?
> Mọi phần tử trong `outbox` vào hàng sớm hơn mọi phần tử trong `inbox`. Đổ thêm thì phần tử mới nằm trên đỉnh `outbox` và bị lấy ra trước những phần tử cũ hơn.

> [!question]- Bộ đệm vòng k = 4 có `head = 3`, `count = 2`. Đầu hàng và cuối hàng ở ô nào, và lần `enQueue` tiếp theo ghi vào ô nào?
> Đầu hàng ở ô 3, cuối hàng ở ô (3 + 2 − 1) % 4 = 0, và lần thêm tiếp theo ghi vào ô (3 + 2) % 4 = 1.

> [!question]- Ngăn xếp tần suất: push 4, 4, 6, 4, 6, rồi pop bốn lần. Kết quả là gì?
> Các ngăn là `groups[1] = [4, 6]`, `groups[2] = [4, 6]`, `groups[3] = [4]`. Pop lần lượt trả 4 (tần suất 3), 6 (hòa tần suất 2, 6 gần đỉnh hơn), 4, rồi 6.

> [!question]- Ngăn xếp từ hàng đợi có `push` O(n). Có thể đẩy chi phí sang `pop` không, và khi nào nên làm vậy?
> Có: `push` chỉ thêm vào cuối, còn `pop` xoay n − 1 phần tử ra sau để lấy phần tử cuối. Nên chọn cách này khi push nhiều hơn hẳn pop; chọn cách xoay ở `push` khi `pop` và `top` được gọi nhiều.

## Tham khảo

- LeetCode: [232. Implement Queue using Stacks](https://leetcode.com/problems/implement-queue-using-stacks/), [225. Implement Stack using Queues](https://leetcode.com/problems/implement-stack-using-queues/), [622. Design Circular Queue](https://leetcode.com/problems/design-circular-queue/), [895. Maximum Frequency Stack](https://leetcode.com/problems/maximum-frequency-stack/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (danh sách và nhóm bài)
- Cormen, Leiserson, Rivest, Stein, *Introduction to Algorithms*: mục 10.1 (ngăn xếp, hàng đợi trên bộ đệm vòng, bài tập dựng hàng đợi từ hai ngăn xếp và ngược lại) và chương phân tích khấu hao (chương 17 ở bản 3, chương 16 ở bản 4)
- Tài liệu Python, [`collections.deque`](https://docs.python.org/3/library/collections.html#collections.deque): vì sao `list.pop(0)` tốn O(n)
- Tài liệu Rust, [`VecDeque`](https://doc.rust-lang.org/std/collections/struct.VecDeque.html): deque trên bộ đệm vòng tự nới
- Tài liệu Java, [`ArrayDeque`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html) và PHP, [`SplQueue`](https://www.php.net/manual/en/class.splqueue.php)
