---
title: "Reverse Linked List II"
description: "Đảo đúng một đoạn danh sách liên kết bằng nút giả và chuyển nút lên đầu đoạn."
date: 2026-12-02
tags: [algorithms, neetcode, linked-list]
type: problem
level: intermediate
draft: false
lc: 92
sources:
  - https://leetcode.com/problems/reverse-linked-list-ii/
  - https://doc.rust-lang.org/std/option/enum.Option.html#method.take
---

> [!tldr] Đọc nhanh
> - Đảo **chính các nút** từ `left` đến `right` (tính từ 1), giữ nguyên thứ tự của hai đoạn bên ngoài.
> - Gom tham chiếu vào mảng rồi nối lại dễ kiểm tra, tốn O(n) bộ nhớ. Một nút giả và thao tác chuyển nút lên đầu đoạn giúp làm trong O(1) bộ nhớ phụ.
> - Nút ở vị trí `left` ban đầu luôn là đuôi của phần đã đảo. Mỗi vòng lấy nút ngay sau đuôi đó và đưa lên đầu đoạn.

> [!info] Bối cảnh
> Bài LeetCode 92 thuộc [[posts/2026-11-24-neetcode-linked-list|ga LINK-01: Con trỏ trên danh sách liên kết]] trên **tuyến NeetCode: Cấu trúc liên kết**. Bài neo [[problems/reverse-linked-list|Reverse Linked List]] lật cả danh sách. Lần này mình chỉ lật một khúc và cần giữ cả hai mối nối ở ranh giới.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Tiền tố, hậu tố** là các nút nằm trước và sau đoạn cần đảo.
> - **Nút giả** là một nút đặt trước `head` để đoạn bắt đầu ở vị trí 1 vẫn có nút đứng trước. Xem [[concepts/dummy-node|Dummy Node]].
> - **Danh tính nút** là nút cụ thể mà một biến trỏ đến. Hai nút có cùng giá trị vẫn là hai nút riêng biệt.

## Hình dung trước: đảo vài toa trong đoàn tàu

Mình để nguyên đầu và cuối đoàn tàu, rồi lần lượt đưa mỗi toa kế tiếp trong đoạn cần đảo lên đầu đoạn. Cái móc ngay trước đoạn là nơi gắn toa vừa chuyển tới.

| Đời thường | Khái niệm |
|---|---|
| Móc ngay trước đoạn đang đổi chỗ | `before.next` |
| Toa đầu tiên phải chuyển về cuối đoạn | `tail` |
| Toa lấy từ ngay sau `tail` | `moved` |
| Các toa vẫn đi tiếp sau đoạn | Hậu tố |

## Vấn đề: đảo đoạn đóng [left, right]

Danh sách liên kết đơn có từ 1 đến 500 nút, giá trị mỗi nút nằm trong [−500, 500]. Với `1 ≤ left ≤ right ≤ n`, trả về đầu danh sách sau khi đảo thứ tự các nút trong đoạn. Chẳng hạn, `[9, 2, 7, 5, 8]` với `left = 2` và `right = 4` thành `[9, 5, 7, 2, 8]`. Nếu đoạn bắt đầu ở vị trí 1, nút đầu kết quả có thể thay đổi.

## Cơ chế

### Dùng mảng tham chiếu

Đi theo `next` từ đầu đến cuối, lưu từng nút vào mảng. Đảo phần tử mảng ở đoạn nửa mở `[left - 1, right)` rồi nối lại các nút theo thứ tự mới, với đuôi trỏ `null`. Mảng nắm giữ tất cả các nút trong lúc nối lại. Cách này giữ danh tính nút và dễ dùng làm lời giải đối chiếu. Nó đọc cả danh sách, tốn O(n) thời gian và O(n) bộ nhớ phụ.

### Chuyển từng nút lên đầu đoạn

Gọi `before` là nút ngay trước đoạn và `tail` là nút ban đầu ở vị trí `left`. Trong ví dụ, `before` là 9 và `tail` luôn là 2. Đưa 7 lên ngay sau 9, sau đó làm tương tự với 5.

```mermaid
flowchart TB
  A["Ban đầu<br/>9 → 2 → 7 → 5 → 8"]
  B["Đưa 7 lên trước 2<br/>9 → 7 → 2 → 5 → 8"]
  C["Đưa 5 lên đầu đoạn<br/>9 → 5 → 7 → 2 → 8"]
  A --> B --> C
```

Mỗi vòng giữ `moved = tail.next`, cho `tail.next` bỏ qua `moved`, rồi chèn `moved` ngay sau `before`. Sau k lần chuyển, k + 1 nút đầu của đoạn đã đảo, `tail` đứng cuối phần đó và `tail.next` trỏ tới phần chưa xử lý. Lần lặp tiếp theo mở rộng phần đảo thêm đúng một nút. Sau `right - left` lần, `tail.next` trỏ đúng tới hậu tố, kể cả khi hậu tố rỗng.

Chỉ cần tới vị trí `right`, nên thời gian là O(right), tối đa O(n), và bộ nhớ phụ O(1). Với Rust, `Option<Box<ListNode>>` sở hữu nút tiếp theo. Mình dùng `take()` để tách, đảo các hộp, rồi đi qua đoạn vừa đảo thêm một lượt để nối hậu tố. Bản Rust cũng tốn O(right) thời gian và O(1) bộ nhớ phụ.

Trên danh sách 500 nút, khi đảo vị trí 2–4, bản JavaScript đọc/ghi trường `next` của nút gốc 500/500 lần với mảng và 7/6 lần với chuyển nút. Mình đếm lượt truy cập trường qua getter/setter, bỏ qua nút giả và khâu dựng danh sách.

## Ví dụ chạy được

[TypeScript](../code/neetcode-reverse-linked-list-ii/solution.ts) · [Python](../code/neetcode-reverse-linked-list-ii/solution.py) · [Go](../code/neetcode-reverse-linked-list-ii/solution.go) · [Java](../code/neetcode-reverse-linked-list-ii/solution.java) · [JavaScript](../code/neetcode-reverse-linked-list-ii/solution.js) · [PHP](../code/neetcode-reverse-linked-list-ii/solution.php) · [Rust](../code/neetcode-reverse-linked-list-ii/solution.rs)

Mỗi file kiểm cả hai cách trên sáu ca, gồm đảo giữa đoạn, chạm đầu hoặc cuối, đảo toàn bộ với giá trị trùng, đoạn một nút và danh sách 500 nút. Mỗi ca kiểm cả danh tính, giá trị từng nút và điểm kết thúc danh sách.

```ts
function reverseWithArray(head: ListNode, left: number, right: number): ListNode {
  const nodes: ListNode[] = []
  for (let node: ListNode | null = head; node; node = node.next) nodes.push(node)
  for (let a = left - 1, b = right - 1; a < b; a++, b--) {
    ;[nodes[a], nodes[b]] = [nodes[b], nodes[a]]
  }
  for (let i = 0; i < nodes.length; i++) nodes[i].next = nodes[i + 1] ?? null
  return nodes[0]
}

function reverseBetween(head: ListNode, left: number, right: number): ListNode {
  const dummy = new ListNode(0, head)
  let before = dummy
  for (let pos = 1; pos < left; pos++) before = before.next!
  const tail = before.next!
  for (let pos = left; pos < right; pos++) {
    const moved = tail.next!
    tail.next = moved.next
    moved.next = before.next
    before.next = moved
  }
  return dummy.next!
}
```

```python
def reverse_with_array(head, left, right):
    nodes = []
    node = head
    while node is not None:
        nodes.append(node)
        node = node.next
    a, b = left - 1, right - 1
    while a < b:
        nodes[a], nodes[b] = nodes[b], nodes[a]
        a, b = a + 1, b - 1
    for i, node in enumerate(nodes):
        node.next = nodes[i + 1] if i + 1 < len(nodes) else None
    return nodes[0]


def reverse_between(head, left, right):
    dummy = ListNode(0, head)
    before = dummy
    for _ in range(left - 1):
        before = before.next
    tail = before.next
    for _ in range(right - left):
        moved = tail.next
        tail.next = moved.next
        moved.next = before.next
        before.next = moved
    return dummy.next
```

```go
func reverseWithArray(head *ListNode, left, right int) *ListNode {
	nodes := []*ListNode{}
	for node := head; node != nil; node = node.Next {
		nodes = append(nodes, node)
	}
	for a, b := left-1, right-1; a < b; a, b = a+1, b-1 {
		nodes[a], nodes[b] = nodes[b], nodes[a]
	}
	for i := 0; i+1 < len(nodes); i++ {
		nodes[i].Next = nodes[i+1]
	}
	nodes[len(nodes)-1].Next = nil
	return nodes[0]
}

func reverseBetween(head *ListNode, left, right int) *ListNode {
	dummy := ListNode{Next: head}
	before := &dummy
	for pos := 1; pos < left; pos++ {
		before = before.Next
	}
	tail := before.Next
	for pos := left; pos < right; pos++ {
		moved := tail.Next
		tail.Next = moved.Next
		moved.Next = before.Next
		before.Next = moved
	}
	return dummy.Next
}

```

```java
static ListNode reverseWithArray(ListNode head, int left, int right) {
    var nodes = new ArrayList<ListNode>();
    for (var node = head; node != null; node = node.next) nodes.add(node);
    for (int a = left - 1, b = right - 1; a < b; a++, b--) {
        Collections.swap(nodes, a, b);
    }
    for (int i = 0; i + 1 < nodes.size(); i++) nodes.get(i).next = nodes.get(i + 1);
    nodes.getLast().next = null;
    return nodes.getFirst();
}

static ListNode reverseBetween(ListNode head, int left, int right) {
    var dummy = new ListNode(0, head);
    var before = dummy;
    for (int pos = 1; pos < left; pos++) before = before.next;
    var tail = before.next;
    for (int pos = left; pos < right; pos++) {
        var moved = tail.next;
        tail.next = moved.next;
        moved.next = before.next;
        before.next = moved;
    }
    return dummy.next;
}
```

```javascript
function reverseWithArray(head, left, right) {
  const nodes = []
  for (let node = head; node; node = node.next) nodes.push(node)
  for (let a = left - 1, b = right - 1; a < b; a++, b--) {
    ;[nodes[a], nodes[b]] = [nodes[b], nodes[a]]
  }
  for (let i = 0; i < nodes.length; i++) nodes[i].next = nodes[i + 1] ?? null
  return nodes[0]
}

function reverseBetween(head, left, right) {
  const dummy = new ListNode(0, head)
  let before = dummy
  for (let pos = 1; pos < left; pos++) before = before.next
  const tail = before.next
  for (let pos = left; pos < right; pos++) {
    const moved = tail.next
    tail.next = moved.next
    moved.next = before.next
    before.next = moved
  }
  return dummy.next
}
```

```php
function reverseWithArray(ListNode $head, int $left, int $right): ListNode {
    $nodes = [];
    for ($node = $head; $node !== null; $node = $node->next) $nodes[] = $node;
    for ($a = $left - 1, $b = $right - 1; $a < $b; $a++, $b--) {
        [$nodes[$a], $nodes[$b]] = [$nodes[$b], $nodes[$a]];
    }
    foreach ($nodes as $i => $node) $node->next = $nodes[$i + 1] ?? null;
    return $nodes[0];
}

function reverseBetween(ListNode $head, int $left, int $right): ListNode {
    $dummy = new ListNode(0, $head);
    $before = $dummy;
    for ($pos = 1; $pos < $left; $pos++) $before = $before->next;
    $tail = $before->next;
    for ($pos = $left; $pos < $right; $pos++) {
        $moved = $tail->next;
        $tail->next = $moved->next;
        $moved->next = $before->next;
        $before->next = $moved;
    }
    return $dummy->next;
}
```

```rust
fn reverse_with_array(mut head: Link, left: usize, right: usize) -> Link {
    let mut nodes = Vec::new();
    while let Some(mut node) = head {
        head = node.next.take();
        nodes.push(node);
    }
    nodes[left - 1..right].reverse();
    for mut node in nodes.into_iter().rev() {
        node.next = head;
        head = Some(node);
    }
    head
}

fn reverse_between(mut head: Link, left: usize, right: usize) -> Link {
    let mut before = &mut head;
    for _ in 1..left {
        before = &mut before.as_mut().unwrap().next;
    }
    let mut rest = before.take();
    let mut reversed = None;
    for _ in left..=right {
        let mut node = rest.take().unwrap();
        rest = node.next.take();
        node.next = reversed;
        reversed = Some(node);
    }
    *before = reversed;
    for _ in left..=right {
        before = &mut before.as_mut().unwrap().next;
    }
    *before = rest;
    head
}
```

```text
6/6 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Nhầm chỉ số.** Đề đánh số từ 1. Đoạn `[left - 1, right)` trong mảng vẫn chứa nút ở vị trí `right`.
- **Đổi giá trị thay vì đổi liên kết.** Danh sách với hai nút cùng giá trị có thể cho đúng dãy số dù các nút ở sai chỗ. Bộ kiểm tra so chính đối tượng hoặc địa chỉ nút.
- **Làm mất đường đi hoặc tạo vòng.** Gỡ `moved` khỏi sau `tail` trước, rồi mới trỏ ngược `moved.next` về đầu đoạn. Trả `dummy.next` để lấy được đầu mới khi `left = 1`.
- **Đọc tham chiếu rỗng.** Toán tử `!` của TypeScript chỉ dựa vào bảo đảm của đề và số vòng lặp. Java cần giữ thứ tự gán; Go phải giữ con trỏ `*ListNode`, vì sao chép struct chỉ đổi bản sao.
- **Đổi cách biểu diễn trong Rust.** Gán thẳng sang `next` có thể giải phóng đoạn con đang được sở hữu. `take()` chuyển quyền sở hữu sang một biến trước khi ô liên kết được gán lại.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao `tail` giữ nguyên qua các vòng?
> Mỗi vòng đưa một nút từ ngay sau `tail` đến trước toàn bộ phần đã đảo. `tail` vẫn là nút đứng cuối phần đó.

> [!question]- Nếu `left = right` thì cách chuyển nút làm gì?
> Vòng chuyển chạy 0 lần. Danh sách giữ nguyên và đầu trả về vẫn là `dummy.next`.

> [!question]- Khi nào cần nối lại hậu tố một cách riêng?
> Khi cách làm tách đoạn ra để lật, như bản Rust. Cách chuyển nút ở đây cập nhật `tail.next` ở mỗi vòng, nên hậu tố tự nằm sau `tail` khi kết thúc.

## Tham khảo

- [Reverse Linked List II (LeetCode 92)](https://leetcode.com/problems/reverse-linked-list-ii/)
- [Rust `Option::take`](https://doc.rust-lang.org/std/option/enum.Option.html#method.take)
