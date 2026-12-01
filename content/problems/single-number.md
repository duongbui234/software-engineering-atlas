---
title: "Single Number"
description: "Tìm giá trị xuất hiện đúng một lần giữa các cặp giá trị bằng một lượt XOR và một biến tích lũy."
date: 2026-12-01
tags: [algorithms, neetcode, bit-manipulation]
level: beginner
draft: false
type: problem
lc: 136
sources:
  - https://leetcode.com/problems/single-number/
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-bitwiseXOR
  - https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types
  - https://go.dev/ref/spec#Arithmetic_operators
  - https://www.php.net/manual/en/language.operators.bitwise.php
---

> [!tldr] Đọc nhanh
> - XOR của hai giá trị giống nhau bằng 0. XOR với 0 trả lại giá trị ban đầu.
> - Có thể đổi thứ tự và gom lại các phép XOR, nên hai lần xuất hiện của một số triệt tiêu dù cách xa nhau trong mảng.
> - XOR cả mảng từ giá trị 0 cần O(n) thời gian và O(1) bộ nhớ phụ.

> [!info] Bối cảnh
> Đây là bài LeetCode 136 tại [[posts/2026-12-01-neetcode-bit-manipulation|ga MISC-08: Thao tác bit]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình hình dung mỗi mã số điều khiển một dãy đèn để thấy một cặp biến mất thế nào. Bạn chỉ cần biết vòng lặp và cách một số nguyên được viết thành các bit.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **XOR** (`^`) cho bit 1 khi hai bit cùng vị trí khác nhau, và cho 0 khi chúng giống nhau.
> - **Tập băm** (hash set) lưu các giá trị riêng biệt. Với bảng băm thông thường, thêm, tìm hoặc xóa mất O(1) thời gian trung bình.
> - **Biến tích lũy** (accumulator) giữ kết quả gộp của phần mảng đã đọc.

## Hình dung trước: dãy đèn gạt

Trên bàn có một dãy đèn ban đầu đều tắt. Mỗi thẻ chỉ mình gạt những đèn tương ứng với bit 1 trên thẻ. Nhận cùng một thẻ hai lần làm các đèn đó trở lại trạng thái trước cả hai lần gạt, kể cả khi các thẻ khác xen ở giữa.

| Đời thường | Khái niệm |
|---|---|
| Chỉ lật các đèn mà thẻ đánh dấu | XOR vào biến tích lũy |
| Gạt cùng một nhóm đèn hai lần | [[concepts/xor-cancellation\|XOR Cancellation]] |
| Đọc dãy đèn sau thẻ cuối | Giá trị xuất hiện một lần |

```mermaid
flowchart TB
  A["Đèn đều tắt<br/>000"] --> B["Gạt theo thẻ 4<br/>100"]
  B --> C["Gạt theo thẻ 7<br/>011"]
  C --> D["Gạt lại theo thẻ 4<br/>111"]
  D --> E["Đọc được 7"]
```

## Vấn đề: tìm số đi lẻ

Mảng có từ 1 đến 30.000 số nguyên, mỗi số nằm trong đoạn [−30.000, 30.000]. Chính xác một giá trị xuất hiện một lần, và mọi giá trị khác xuất hiện đúng hai lần. Chẳng hạn, `[4, 7, 4]` trả `7`. Đề yêu cầu thời gian tuyến tính và bộ nhớ phụ hằng số. [Đề gốc LeetCode 136](https://leetcode.com/problems/single-number/)

Mình có thể tìm số đi lẻ bằng cách dò lại xem mỗi ô có bạn ở đâu. Khi số lẻ nằm cuối và các cặp ở xa nhau, nhiều ô phải đọc đi đọc lại.

## Cơ chế

### Dò từng cặp

Với mỗi chỉ số `i`, dò một `j` khác `i` có cùng giá trị. Gặp phần tử không có bạn thì trả ngay. Cách này dùng O(1) bộ nhớ phụ và tốn O(n²) thời gian trong trường hợp xấu nhất.

### Ghi lại các giá trị chưa ghép cặp

Nếu số chưa có trong tập, thêm nó. Nếu đã có, lần gặp thứ hai xóa nó. Sau mỗi bước, tập chứa các giá trị đã xuất hiện số lần lẻ trong phần mảng đã đọc. Cuối cùng tập chứa đúng số cần tìm. Mỗi phần tử có một lượt xử lý, nên thời gian kỳ vọng O(n) và bộ nhớ phụ O(n) trong trường hợp giữ nhiều giá trị chưa gặp lần hai.

### XOR để triệt tiêu

Xét một vị trí bit. Mỗi bit 1 đảo bit tích lũy, còn bit 0 giữ nguyên nó. Vì thế bit kết quả là 1 chính xác khi số lần gặp bit 1 ở vị trí đó là lẻ. Phép XOR vì vậy có tính giao hoán và kết hợp. Mỗi cặp giống nhau đưa vào hai lần gạt ở đúng các vị trí, và tự triệt tiêu.

Với `[4, 7, 4]`, kết quả là `0 ^ 4 ^ 7 ^ 4 = (4 ^ 4) ^ 7 = 7`. Trong vòng lặp, sau khi đọc `k` ô, biến tích lũy bằng XOR của đúng `k` ô đó. Khi hết mảng, các cặp đều triệt tiêu. Mỗi lần đọc cập nhật một biến, nên mất O(n) thời gian và O(1) bộ nhớ phụ.

### Đếm công việc trên cùng một mảng

Mình gắn bộ đếm vào bản JavaScript và chạy mảng gồm hai khối `1..999` liên tiếp, rồi một giá trị `-30000`. Vét cạn thực hiện **1.998.000** phép so sánh giá trị. Tập băm giữ nhiều nhất **999** phần tử. Cách XOR thực hiện **1.999** lượt cập nhật cùng một biến. Các số này đo lượng công việc trên mảng đã chọn.

## Ví dụ chạy được

Các tab trích ba hàm từ mỗi file. Sáu ca gồm mảng một phần tử, đáp án 0, đáp án âm, các cặp xen kẽ và hai đầu mút của miền giá trị. Tải mã [TypeScript](../code/neetcode-single-number/single.ts) · [Python](../code/neetcode-single-number/single.py) · [Go](../code/neetcode-single-number/single.go) · [Java](../code/neetcode-single-number/single.java) · [JavaScript](../code/neetcode-single-number/single.js) · [PHP](../code/neetcode-single-number/single.php) · [Rust](../code/neetcode-single-number/single.rs).

```ts
function singleByScan(nums: number[]): number {
  for (let i = 0; i < nums.length; i++) {
    let paired = false;
    for (let j = 0; j < nums.length; j++) {
      if (i !== j && nums[i] === nums[j]) {
        paired = true;
        break;
      }
    }
    if (!paired) return nums[i];
  }
  throw new Error("Expected one unpaired value");
}

function singleBySet(nums: number[]): number {
  const unpaired = new Set<number>();
  for (const value of nums) {
    if (!unpaired.delete(value)) unpaired.add(value);
  }
  for (const value of unpaired) return value;
  throw new Error("Expected one unpaired value");
}

function singleNumber(nums: number[]): number {
  let remaining = 0;
  for (const value of nums) remaining ^= value;
  return remaining;
}
```
```py
def single_by_scan(nums):
    for i, value in enumerate(nums):
        for j, other in enumerate(nums):
            if i != j and value == other:
                break
        else:
            return value
    raise ValueError("Expected one unpaired value")


def single_by_set(nums):
    unpaired = set()
    for value in nums:
        if value in unpaired:
            unpaired.remove(value)
        else:
            unpaired.add(value)
    return next(iter(unpaired))


def single_number(nums):
    remaining = 0
    for value in nums:
        remaining ^= value
    return remaining
```
```go
func singleByScan(nums []int) int {
	for i, value := range nums {
		paired := false
		for j, other := range nums {
			if i != j && value == other {
				paired = true
				break
			}
		}
		if !paired {
			return value
		}
	}
	panic("Expected one unpaired value")
}

func singleBySet(nums []int) int {
	unpaired := make(map[int]struct{})
	for _, value := range nums {
		if _, ok := unpaired[value]; ok {
			delete(unpaired, value)
		} else {
			unpaired[value] = struct{}{}
		}
	}
	for value := range unpaired {
		return value
	}
	panic("Expected one unpaired value")
}

func singleNumber(nums []int) int {
	remaining := 0
	for _, value := range nums {
		remaining ^= value
	}
	return remaining
}
```
```java
import java.util.HashSet;
import java.util.Set;

class Single {
    static int singleByScan(int[] nums) {
        for (int i = 0; i < nums.length; i++) {
            boolean paired = false;
            for (int j = 0; j < nums.length; j++) {
                if (i != j && nums[i] == nums[j]) {
                    paired = true;
                    break;
                }
            }
            if (!paired) return nums[i];
        }
        throw new IllegalArgumentException("Expected one unpaired value");
    }

    static int singleBySet(int[] nums) {
        Set<Integer> unpaired = new HashSet<>();
        for (int value : nums) {
            if (!unpaired.remove(value)) unpaired.add(value);
        }
        return unpaired.iterator().next();
    }

    static int singleNumber(int[] nums) {
        int remaining = 0;
        for (int value : nums) remaining ^= value;
        return remaining;
    }
}
```
```js
function singleByScan(nums) {
  for (let i = 0; i < nums.length; i++) {
    let paired = false;
    for (let j = 0; j < nums.length; j++) {
      if (i !== j && nums[i] === nums[j]) {
        paired = true;
        break;
      }
    }
    if (!paired) return nums[i];
  }
  throw new Error("Expected one unpaired value");
}

function singleBySet(nums) {
  const unpaired = new Set();
  for (const value of nums) {
    if (!unpaired.delete(value)) unpaired.add(value);
  }
  for (const value of unpaired) return value;
  throw new Error("Expected one unpaired value");
}

function singleNumber(nums) {
  let remaining = 0;
  for (const value of nums) remaining ^= value;
  return remaining;
}
```
```php
<?php

function singleByScan(array $nums): int {
    foreach ($nums as $i => $value) {
        $paired = false;
        foreach ($nums as $j => $other) {
            if ($i !== $j && $value === $other) {
                $paired = true;
                break;
            }
        }
        if (!$paired) return $value;
    }
    throw new InvalidArgumentException("Expected one unpaired value");
}

function singleBySet(array $nums): int {
    $unpaired = [];
    foreach ($nums as $value) {
        if (isset($unpaired[$value])) {
            unset($unpaired[$value]);
        } else {
            $unpaired[$value] = true;
        }
    }
    return array_key_first($unpaired);
}

function singleNumber(array $nums): int {
    $remaining = 0;
    foreach ($nums as $value) $remaining ^= $value;
    return $remaining;
}
```
```rs
use std::collections::HashSet;

fn single_by_scan(nums: &[i32]) -> i32 {
    for (i, &value) in nums.iter().enumerate() {
        let paired = nums
            .iter()
            .enumerate()
            .any(|(j, &other)| i != j && value == other);
        if !paired {
            return value;
        }
    }
    panic!("Expected one unpaired value");
}

fn single_by_set(nums: &[i32]) -> i32 {
    let mut unpaired = HashSet::new();
    for &value in nums {
        if !unpaired.remove(&value) {
            unpaired.insert(value);
        }
    }
    *unpaired.iter().next().expect("Expected one unpaired value")
}

fn single_number(nums: &[i32]) -> i32 {
    let mut remaining = 0;
    for &value in nums {
        remaining ^= value;
    }
    remaining
}
```

```text
6/6 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Khởi tạo biến tích lũy bằng 0. Khởi tạo bằng phần tử đầu rồi duyệt lại cả mảng sẽ đưa phần tử đầu vào hai lần.
- Toán tử `^` trên `number` của JavaScript và TypeScript thao tác trên số nguyên có dấu 32 bit. Miền bài này nằm gọn trong đó. Giữ nguyên kết quả có dấu nếu đáp án âm, vì `>>> 0` sẽ đổi cách đọc bit thành số không dấu. Python định nghĩa các phép bit trên số nguyên theo phần bù hai với số bit dấu không giới hạn.
- Trong Go, `a ^ b` là XOR, còn `^a` đảo các bit. Trong PHP, toán tử `^` giữa hai chuỗi chạy theo từng byte, nên ví dụ đưa vào các số nguyên.

## Câu hỏi tự kiểm tra

> [!question]- Hai thẻ giống nhau có cần nằm cạnh nhau không?
> Có thể đưa chúng về cạnh nhau trong phép tính vì XOR có tính giao hoán và kết hợp. Thứ tự đọc mảng không đổi kết quả.

> [!question]- Vòng lặp đã đọc ba ô thì biến tích lũy biểu diễn điều gì?
> Nó là XOR của đúng ba ô đầu. Ở mỗi vị trí, bit kết quả ghi nhận số bit 1 đã gặp là chẵn hay lẻ.

> [!question]- Điều gì xảy ra nếu có ba giá trị lẻ thay cho một?
> XOR sẽ gộp cả ba giá trị lẻ thành một số. Muốn suy ra một giá trị riêng, cần giả thiết của đề rằng chỉ có một số đi lẻ.

## Tham khảo

- [LeetCode 136: Single Number](https://leetcode.com/problems/single-number/)
- [ECMAScript: Number::bitwiseXOR](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-bitwiseXOR)
- [Python: thao tác bit trên số nguyên](https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types)
- [Go Language Specification: toán tử số học](https://go.dev/ref/spec#Arithmetic_operators)
- [PHP Manual: thao tác bit](https://www.php.net/manual/en/language.operators.bitwise.php)
