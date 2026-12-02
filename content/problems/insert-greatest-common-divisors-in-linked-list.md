---
title: "Insert Greatest Common Divisors in Linked List"
description: "Tìm ước chung lớn nhất bằng Euclid rồi chèn một nút vào mỗi khe giữa các nút gốc."
date: 2026-12-02
tags: [algorithms, neetcode, linked-list]
type: problem
level: intermediate
draft: false
lc: 2807
sources:
  - https://leetcode.com/problems/insert-greatest-common-divisors-in-linked-list/
  - https://mathcs.clarku.edu/~djoyce/java/elements/bookVII/propVII2.html
  - https://doc.rust-lang.org/std/option/enum.Option.html
---

> [!tldr] Đọc nhanh
> - Chèn đúng một nút vào mỗi khe giữa hai nút **ban đầu**, mang ước chung lớn nhất của hai giá trị.
> - Lưu nút phải trước khi đổi `next`. Sau khi chèn, chuyển thẳng đến nút phải đã lưu.
> - Tìm ước bằng [[concepts/euclidean-algorithm|thuật toán Euclid]] giảm chi phí mỗi cặp từ O(V) xuống O(1 + log V), với V là giá trị lớn nhất.

> [!info] Bối cảnh
> Bài LeetCode 2807 thuộc [[posts/2026-11-24-neetcode-linked-list|ga LINK-01: Con trỏ trên danh sách liên kết]] trên **tuyến NeetCode: Cấu trúc liên kết**. Mình xử lý hai việc riêng: chọn giá trị của nút mới và nối nó vào khe mà không làm thay đổi cặp tiếp theo.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **GCD** (ước chung lớn nhất) là số nguyên dương lớn nhất chia hết cả hai số, ví dụ `gcd(20, 12) = 4`.
> - **Phần dư** `a % b` là phần còn lại sau khi chia nguyên a cho b.
> - **Nút gốc** là nút thuộc danh sách lúc đầu. Nút vừa chèn chỉ xuất hiện trong kết quả.

## Hình dung trước: lắp khớp nối giữa các toa

Mỗi cặp toa cũ cần một khớp nối mới có kích thước hợp cả hai. Mình ghi nhớ toa bên phải, lắp khớp rồi đi thẳng sang toa đó để làm khe kế tiếp.

| Đời thường | Khái niệm |
|---|---|
| Toa đang đứng cạnh | `current` |
| Toa kế tiếp đã ghi nhớ | `right` |
| Khớp mới giữa hai toa | Nút có giá trị `gcd(current.val, right.val)` |
| Bước sang toa phải | `current = right` |

## Vấn đề: chèn đúng giữa các nút gốc

Danh sách liên kết đơn có từ 1 đến 5.000 nút, mỗi giá trị là số nguyên từ 1 đến 1.000. Với mỗi cặp nút kề nhau ban đầu, chèn một nút mang GCD của cặp đó. Giữ thứ tự và các nút gốc rồi trả về đầu danh sách. Với `[20, 12, 9]`, kết quả là `[20, 4, 12, 3, 9]`. Danh sách một nút không có khe nào.

## Cơ chế

### Giữ nút phải rồi chèn

Giả sử `current` đang ở một nút gốc và mọi khe đứng trước nó đã xử lý. Lưu `right = current.next`. Cho `current.next` trỏ tới nút mới có `next = right`. Chuyển `current` tới `right`, nên bất biến vẫn giữ cho cặp kế tiếp. Khi `current.next` rỗng, đã qua đủ `n - 1` khe.

```mermaid
flowchart TB
  A["Gốc: 20 → 12 → 9"]
  B["Nhớ nút 12<br/>Chèn GCD 4"]
  C["20 → 4 → 12 → 9<br/>Tiếp tục từ 12"]
  D["Chèn GCD 3<br/>20 → 4 → 12 → 3 → 9"]
  A --> B --> C --> D
```

### Từ thử ước đến Euclid

Cách đối chiếu thử các ứng viên từ `min(a, b)` giảm dần. Ứng viên đầu tiên chia hết cả hai là lớn nhất vì ta thử từ lớn đến nhỏ. Mỗi cặp tốn tối đa O(V) lần thử.

Euclid thay `(a, b)` bằng `(b, a % b)`. Tập ước chung giữ nguyên: nếu d chia a và b, nó chia `a - q × b`. Nếu d chia b và phần dư đó, nó cũng chia `q × b + phần dư`, tức a. Vì phần dư giảm và luôn không âm, khi b về 0, a là GCD. Trong nhiều nhất hai bước, toán hạng thứ hai giảm ít nhất một nửa. Nếu phần dư thứ nhất lớn hơn nửa b, phần dư kế tiếp là b trừ phần dư ấy. Mỗi cặp vì thế cần O(1 + log V) bước.

Duyệt toàn danh sách tốn O(nV) với thử ước hoặc O(n(1 + log V)) với Euclid. Cả hai dùng O(1) bộ nhớ phụ ngoài `n - 1` nút bắt buộc của đầu ra. Với 5.000 nút luân phiên 610 và 987, bản JavaScript ghi được 3.049.390 lượt thử ứng viên và 72.486 vòng tính phần dư. Đây là hai loại thao tác đếm được, không phải số mili giây.

## Ví dụ chạy được

[TypeScript](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.ts) · [Python](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.py) · [Go](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.go) · [Java](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.java) · [JavaScript](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.js) · [PHP](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.php) · [Rust](../code/neetcode-insert-greatest-common-divisors-in-linked-list/solution.rs)

Mỗi file chạy hai cách tính ước trên sáu ca, gồm GCD lớn hơn 1, cặp nguyên tố cùng nhau, giá trị trùng, cặp 1 và 1.000, danh sách một nút và danh sách 5.000 nút. Các ca kiểm cả danh tính nút cũ tại vị trí chẵn nếu đếm từ 0 và đuôi kết quả.

```ts
function gcdByTrial(a: number, b: number): number {
  let divisor = Math.min(a, b)
  while (a % divisor !== 0 || b % divisor !== 0) divisor--
  return divisor
}

function gcdEuclid(a: number, b: number): number {
  while (b !== 0) {
    const remainder = a % b
    a = b
    b = remainder
  }
  return a
}

function insertGcds(head: ListNode, gcd = gcdEuclid): ListNode {
  let current = head
  while (current.next) {
    const right = current.next
    current.next = new ListNode(gcd(current.val, right.val), right)
    current = right
  }
  return head
}
```

```python
def gcd_by_trial(a, b):
    divisor = min(a, b)
    while a % divisor != 0 or b % divisor != 0:
        divisor -= 1
    return divisor


def gcd_euclid(a, b):
    while b != 0:
        a, b = b, a % b
    return a


def insert_gcds(head, gcd=gcd_euclid):
    current = head
    while current.next is not None:
        right = current.next
        current.next = ListNode(gcd(current.val, right.val), right)
        current = right
    return head
```

```go
func gcdByTrial(a, b int) int {
	divisor := min(a, b)
	for a%divisor != 0 || b%divisor != 0 {
		divisor--
	}
	return divisor
}

func gcdEuclid(a, b int) int {
	for b != 0 {
		a, b = b, a%b
	}
	return a
}

func insertGCDs(head *ListNode, gcd func(int, int) int) *ListNode {
	for current := head; current.Next != nil; {
		right := current.Next
		current.Next = &ListNode{Val: gcd(current.Val, right.Val), Next: right}
		current = right
	}
	return head
}

```

```java
static int gcdByTrial(int a, int b) {
    int divisor = Math.min(a, b);
    while (a % divisor != 0 || b % divisor != 0) divisor--;
    return divisor;
}

static int gcdEuclid(int a, int b) {
    while (b != 0) {
        int remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

static ListNode insertGcds(ListNode head, IntBinaryOperator gcd) {
    for (var current = head; current.next != null; ) {
        var right = current.next;
        current.next = new ListNode(gcd.applyAsInt(current.val, right.val), right);
        current = right;
    }
    return head;
}
```

```javascript
function gcdByTrial(a, b) {
  let divisor = Math.min(a, b)
  while (a % divisor !== 0 || b % divisor !== 0) divisor--
  return divisor
}

function gcdEuclid(a, b) {
  while (b !== 0) {
    const remainder = a % b
    a = b
    b = remainder
  }
  return a
}

function insertGcds(head, gcd = gcdEuclid) {
  let current = head
  while (current.next) {
    const right = current.next
    current.next = new ListNode(gcd(current.val, right.val), right)
    current = right
  }
  return head
}
```

```php
function gcdByTrial(int $a, int $b): int {
    $divisor = min($a, $b);
    while ($a % $divisor !== 0 || $b % $divisor !== 0) $divisor--;
    return $divisor;
}

function gcdEuclid(int $a, int $b): int {
    while ($b !== 0) {
        $remainder = $a % $b;
        $a = $b;
        $b = $remainder;
    }
    return $a;
}

function insertGcds(ListNode $head, callable $gcd): ListNode {
    $current = $head;
    while ($current->next !== null) {
        $right = $current->next;
        $current->next = new ListNode($gcd($current->val, $right->val), $right);
        $current = $right;
    }
    return $head;
}
```

```rust
fn gcd_by_trial(a: i32, b: i32) -> i32 {
    let mut divisor = a.min(b);
    while a % divisor != 0 || b % divisor != 0 {
        divisor -= 1;
    }
    divisor
}

fn gcd_euclid(mut a: i32, mut b: i32) -> i32 {
    while b != 0 {
        (a, b) = (b, a % b);
    }
    a
}

fn insert_gcds(mut head: Link, gcd: fn(i32, i32) -> i32) -> Link {
    let mut cursor = &mut head;
    while let Some(current) = cursor {
        let Some(right) = current.next.take() else {
            break;
        };
        let inserted = current.next.insert(Box::new(ListNode {
            val: gcd(current.val, right.val),
            next: Some(right),
        }));
        cursor = &mut inserted.next;
    }
    head
}
```

```text
6/6 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Bước sang nút mới.** Sau khi gán `current.next`, đặt `current = current.next` sẽ xử lý một cặp ngoài đề. Dùng `right` đã lưu.
- **Chỉ so giá trị để nhận biết nút gốc.** Nút chèn có thể bằng giá trị của cả hai hàng xóm. Phân biệt bằng vị trí trong phép duyệt hoặc bằng danh tính.
- **Chia dư cho 0.** Vòng Euclid kiểm `b != 0` trước khi tính phần dư. Giá trị đầu vào dương bảo đảm thử ước sẽ dừng ở 1 hoặc sớm hơn.
- **Gán hai toán hạng.** Python và Go có thể cập nhật đồng thời bằng gán nhiều biến. Với Java, TypeScript, JavaScript và PHP, tính `remainder` trước khi ghi đè a.
- **Nút phải trong Rust.** `take()` lấy quyền sở hữu nút phải khỏi liên kết cũ. Đặt nút phải vào `inserted.next` rồi cho con trỏ mượn mut trỏ vào đúng ô đó.

## Câu hỏi tự kiểm tra

> [!question]- Ba nút gốc đều mang giá trị 8. Kết quả dài bao nhiêu?
> Có hai khe gốc nên kết quả có năm nút. Tất cả mang giá trị 8.

> [!question]- Vì sao vẫn trả đúng head ban đầu?
> Chỉ sửa liên kết ở giữa hai nút. Không có phép chèn nào đứng trước nút đầu.

> [!question]- Trong `gcd(20, 12)`, vì sao có thể bỏ 20 đi?
> Ta có `20 = 1 × 12 + 8`. Một số chia cả 20 và 12 đúng khi nó chia cả 12 và 8, nên GCD không đổi.

## Tham khảo

- [Insert Greatest Common Divisors in Linked List (LeetCode 2807)](https://leetcode.com/problems/insert-greatest-common-divisors-in-linked-list/)
- [Euclid, Elements, quyển VII, mệnh đề 2](https://mathcs.clarku.edu/~djoyce/java/elements/bookVII/propVII2.html)
- [Rust `Option::take` và `Option::insert`](https://doc.rust-lang.org/std/option/enum.Option.html)
