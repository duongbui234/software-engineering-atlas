---
title: "Happy Number"
description: "Lặp phép cộng bình phương các chữ số rồi dùng tập đã thăm hoặc hai con trỏ để nhận ra dãy về 1 hay mắc trong vòng lặp."
date: 2026-12-01
tags: [algorithms, neetcode, arithmetic]
level: beginner
draft: false
type: problem
lc: 202
sources:
  - https://leetcode.com/problems/happy-number/
  - https://neetcode.io/solutions/happy-number
---

> [!tldr] Đọc nhanh
> - Lấy từng chữ số bằng phần dư khi chia 10, bình phương rồi cộng. Phần nguyên của phép chia bỏ chữ số vừa lấy.
> - Mỗi số có đúng một bước kế tiếp. Gặp lại một số nghĩa là các bước sau sẽ lặp y hệt.
> - Dùng tập đã thăm để thấy số nào lặp, hoặc dùng hai con trỏ Floyd để phát hiện vòng chỉ bằng hai số đang giữ.

> [!info] Bối cảnh
> Đây là bài LeetCode 202 tại [[posts/2026-12-01-neetcode-arithmetic|ga MISC-07: Số học]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình tưởng tượng một trò chuyền thẻ qua máy tính điểm, mỗi lượt máy in ra số ghi trên thẻ tiếp theo. Bạn chỉ cần biết vòng lặp và phép chia lấy dư để theo dõi cả hai cách giải.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Phép chia lấy nguyên bỏ phần lẻ của thương, như 23 chia 10 lấy 2.
> - Tập đã thăm (visited set) lưu các giá trị đã gặp và trả lời nhanh một giá trị có trong tập hay chưa.
> - Điểm bất động (fixed point) là giá trị giữ nguyên sau một bước; ở đây `f(1) = 1`.

## Hình dung trước: máy chuyền thẻ

Máy đọc các chữ số trên thẻ hiện tại, bình phương từng chữ số rồi in tổng lên thẻ mới. Mình có thể ghi từng số lên sổ để dò trùng, hoặc cho hai máy đi cùng quy tắc với tốc độ khác nhau.

| Đời thường | Khái niệm |
|---|---|
| Đọc từng ô từ hàng đơn vị | [[concepts/digit-decomposition\|Digit Decomposition]] |
| Cùng một thẻ luôn in ra cùng một thẻ kế tiếp | Hàm chuyển `f` xác định |
| Một số lặp lại trong sổ | [[concepts/happy-number-cycle\|Digit-Square Cycle]] |
| Hai máy gặp ở cùng số dù tốc độ khác nhau | Floyd hai con trỏ |

```mermaid
flowchart TB
  A["Thẻ 23"]
  B["Thẻ 13"]
  C["Thẻ 10"]
  D["Thẻ 1"]
  E["Mọi thẻ sau đều là 1"]
  A -->|"2² + 3²"| B -->|"1² + 3²"| C -->|"1² + 0²"| D --> E
```

## Vấn đề: dãy có tới 1 không?

Đầu vào là số nguyên `1 ≤ n ≤ 2³¹ − 1`. Gọi `f(n)` là tổng bình phương các chữ số thập phân của `n`. Áp dụng `f` nhiều lần, trả `true` nếu dãy chứa 1, kể cả ngay ở đầu. Chẳng hạn, `23 → 13 → 10 → 1` trả `true`. [Đề gốc LeetCode 202](https://leetcode.com/problems/happy-number/)

Mình từng nghĩ chỉ cần đợi số nhỏ dần tới 1. Với 4, thẻ kế tiếp lại là 16. Dãy đi `4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4`, nên đợi mãi cũng không tới 1.

## Cơ chế

### Tách chữ số và chặn miền trạng thái

Trong một lần tính `f`, lấy `digit = n % 10`, cộng `digit * digit`, rồi chia lấy nguyên `n / 10`. Lặp đến khi hết chữ số. Mỗi chữ số đóng góp nhiều nhất 81. Đầu vào có tối đa 10 chữ số, nên sau một bước giá trị nằm trong `1..810`. Các bước về sau luôn nằm trong miền hữu hạn này, vì một số trong miền có tối đa ba chữ số, nên bước tiếp theo không vượt 243. Vì vậy dãy sẽ tới 1 hoặc gặp lại một giá trị.

### Cách theo dõi trực tiếp: tập đã thăm

Trước khi tính bước kế tiếp, kiểm tra `n` có bằng 1 hay đã nằm trong tập. Nếu chưa, thêm `n` rồi tính `f(n)`. Một giá trị trùng cho biết phần dãy từ lần trước gặp nó sẽ lặp vô hạn. Tập cũng giữ đủ các giá trị đã đi qua nếu muốn kiểm tra từng bước khi debug.

### Cách tiết kiệm bộ nhớ: Floyd

Đặt hai con trỏ ở cùng trạng thái rồi cho `slow` đi một bước và `fast` đi hai bước mỗi vòng. Khi cả hai vào chu trình, khoảng cách giữa chúng thay đổi một vị trí mỗi vòng, tính theo độ dài chu trình. Vì vậy chúng chắc chắn gặp nhau. Nếu dãy tới 1 thì 1 tạo chu trình dài một, nên điểm gặp là 1; trong mọi chu trình khác, điểm gặp luôn khác 1.

| Cách | Thời gian với giới hạn đề | Bộ nhớ phụ theo số trạng thái |
|---|---|---|
| Tập đã thăm | O(D), với D là số chữ số đầu vào | O(k) cho k trạng thái đã lưu |
| Floyd | O(D) | O(1) |

Ngoài một số lượt tách ban đầu có thể xử lý D chữ số mỗi lượt, số lần lặp còn lại bị chặn bằng một hằng số vì miền `1..810` cố định. Theo giới hạn đó, ngay cả O(k) cũng có cận hằng số; khác biệt thực tế là tập lưu từng giá trị, còn Floyd giữ hai giá trị. Mình đếm số lần gọi hàm trên cùng đầu vào 4 bằng cách gắn bộ đếm vào bản TypeScript. Tập gọi 8 lần, Floyd gọi 24 lần, cả hai trả `false`. Đây là số lượt tính, chưa tính chi phí tra tập.

## Ví dụ chạy được

[TypeScript](../code/neetcode-happy-number/happy.ts) · [Python](../code/neetcode-happy-number/happy.py) · [Go](../code/neetcode-happy-number/happy.go) · [Java](../code/neetcode-happy-number/happy.java) · [JavaScript](../code/neetcode-happy-number/happy.js) · [PHP](../code/neetcode-happy-number/happy.php) · [Rust](../code/neetcode-happy-number/happy.rs)

```ts
function digitSquareSum(n: number): number {
  let sum = 0
  while (n > 0) {
    const digit = n % 10
    sum += digit * digit
    n = Math.trunc(n / 10)
  }
  return sum
}

function happySet(n: number): boolean {
  const seen = new Set<number>()
  while (n !== 1 && !seen.has(n)) {
    seen.add(n)
    n = digitSquareSum(n)
  }
  return n === 1
}

function happyFloyd(n: number): boolean {
  let slow = n
  let fast = n
  do {
    slow = digitSquareSum(slow)
    fast = digitSquareSum(digitSquareSum(fast))
  } while (slow !== fast)
  return slow === 1
}
```
```py
def digit_square_sum(n):
    total = 0
    while n > 0:
        n, digit = divmod(n, 10)
        total += digit * digit
    return total


def happy_set(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = digit_square_sum(n)
    return n == 1


def happy_floyd(n):
    slow = digit_square_sum(n)
    fast = digit_square_sum(slow)
    while slow != fast:
        slow = digit_square_sum(slow)
        fast = digit_square_sum(digit_square_sum(fast))
    return slow == 1
```
```go
package main

func digitSquareSum(n int) int {
	sum := 0
	for n > 0 {
		digit := n % 10
		sum += digit * digit
		n /= 10
	}
	return sum
}

func happySet(n int) bool {
	seen := make(map[int]bool)
	for n != 1 && !seen[n] {
		seen[n] = true
		n = digitSquareSum(n)
	}
	return n == 1
}

func happyFloyd(n int) bool {
	slow := digitSquareSum(n)
	fast := digitSquareSum(slow)
	for slow != fast {
		slow = digitSquareSum(slow)
		fast = digitSquareSum(digitSquareSum(fast))
	}
	return slow == 1
}
```
```java
import java.util.HashSet;
import java.util.Set;

class Happy {
    static int digitSquareSum(int n) {
        int sum = 0;
        while (n > 0) {
            int digit = n % 10;
            sum += digit * digit;
            n /= 10;
        }
        return sum;
    }

    static boolean happySet(int n) {
        Set<Integer> seen = new HashSet<>();
        while (n != 1 && seen.add(n)) {
            n = digitSquareSum(n);
        }
        return n == 1;
    }

    static boolean happyFloyd(int n) {
        int slow = digitSquareSum(n);
        int fast = digitSquareSum(slow);
        while (slow != fast) {
            slow = digitSquareSum(slow);
            fast = digitSquareSum(digitSquareSum(fast));
        }
        return slow == 1;
    }
}
```
```js
function digitSquareSum(n) {
  let sum = 0
  while (n > 0) {
    const digit = n % 10
    sum += digit * digit
    n = Math.trunc(n / 10)
  }
  return sum
}

function happySet(n) {
  const seen = new Set()
  while (n !== 1 && !seen.has(n)) {
    seen.add(n)
    n = digitSquareSum(n)
  }
  return n === 1
}

function happyFloyd(n) {
  let slow = n
  let fast = n
  do {
    slow = digitSquareSum(slow)
    fast = digitSquareSum(digitSquareSum(fast))
  } while (slow !== fast)
  return slow === 1
}
```
```php
<?php

function digitSquareSum(int $n): int {
    $sum = 0;
    while ($n > 0) {
        $digit = $n % 10;
        $sum += $digit * $digit;
        $n = intdiv($n, 10);
    }
    return $sum;
}

function happySet(int $n): bool {
    $seen = [];
    while ($n !== 1 && !isset($seen[$n])) {
        $seen[$n] = true;
        $n = digitSquareSum($n);
    }
    return $n === 1;
}

function happyFloyd(int $n): bool {
    $slow = digitSquareSum($n);
    $fast = digitSquareSum($slow);
    while ($slow !== $fast) {
        $slow = digitSquareSum($slow);
        $fast = digitSquareSum(digitSquareSum($fast));
    }
    return $slow === 1;
}
```
```rust
use std::collections::HashSet;

fn digit_square_sum(mut n: i32) -> i32 {
    let mut sum = 0;
    while n > 0 {
        let digit = n % 10;
        sum += digit * digit;
        n /= 10;
    }
    sum
}

fn happy_set(mut n: i32) -> bool {
    let mut seen = HashSet::new();
    while n != 1 && seen.insert(n) {
        n = digit_square_sum(n);
    }
    n == 1
}

fn happy_floyd(n: i32) -> bool {
    let mut slow = digit_square_sum(n);
    let mut fast = digit_square_sum(slow);
    while slow != fast {
        slow = digit_square_sum(slow);
        fast = digit_square_sum(digit_square_sum(fast));
    }
    slow == 1
}
```

Mỗi file kiểm sáu ca có đáp án biết trước, gồm 1, 7, 23, hai giá trị mắc vòng và biên nguyên 32 bit. File còn đối chiếu kết quả hai cách trên toàn bộ `1..10000`. Cả bảy ngôn ngữ cùng in:

```text
6/6 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Dừng khi gặp một chữ số bất kỳ sẽ làm sai ca 7. Dãy từ 7 vẫn đi tiếp qua 49 và cuối cùng tới 1.
- Kiểm hai con trỏ trước khi chúng nhúc nhích thì chúng luôn trùng tại giá trị đầu vào. Hãy cho chúng đi trước lần so đầu.
- TypeScript, JavaScript và PHP cần nói rõ chuyện bỏ phần lẻ. Trong hai bản Node dùng `Math.trunc(n / 10)`; PHP dùng `intdiv(n, 10)`. Python trả cả thương nguyên lẫn phần dư bằng `divmod(n, 10)`.

## Câu hỏi tự kiểm tra

> [!question]- Điều gì đảm bảo dãy không thể luôn sinh ra số mới?
> Một bước đưa mọi đầu vào về `1..810` và các bước sau nằm trong miền đó. Sau hữu hạn bước sẽ phải gặp lại một giá trị nếu chưa thấy 1.

> [!question]- Nếu Floyd gặp nhau ở 37 thì vì sao có thể trả false ngay?
> Điểm gặp sau khi con trỏ đã đi nằm trong chu trình. Chu trình chứa 1 chỉ có một phần tử, nên điểm gặp 37 thuộc một chu trình khác.

## Tham khảo

- [LeetCode 202 – Happy Number](https://leetcode.com/problems/happy-number/)
- [NeetCode – Happy Number](https://neetcode.io/solutions/happy-number)
