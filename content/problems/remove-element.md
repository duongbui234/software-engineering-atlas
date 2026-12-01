---
title: "Remove Element"
description: "Dồn phần tử tại chỗ và so sánh số lần ghi của hai cách xóa tuyến tính."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
level: beginner
draft: false
type: problem
lc: 27
sources:
  - https://leetcode.com/problems/remove-element/
  - https://www.php.net/manual/en/functions.arguments.php#functions.arguments.by-reference
---

> [!tldr] Đọc nhanh
> - Trả về số phần tử giữ lại `k`. Judge kiểm tra `nums[0..k)` và cho phép đổi thứ tự trong đoạn đó.
> - Quét bằng con trỏ đọc, dồn phần tử hợp lệ vào vị trí ghi. Cách này giữ thứ tự tương đối, tốn O(n) thời gian và O(1) bộ nhớ phụ.
> - Thay phần tử cần xóa bằng phần tử cuối vùng đang xét. Giữ nguyên con trỏ đọc để kiểm tra phần tử vừa đưa về.

> [!info] Bối cảnh
> Bài LeetCode 27 thuộc [[posts/2026-11-23-neetcode-two-pointers|ga ARR-04: Hai con trỏ]] trên **tuyến NeetCode: Mảng và chuỗi**. Mình hình dung một kệ có các thùng cần giữ và các thùng phải gửi trả. Bạn chỉ cần biết vòng lặp và cách ghi vào một vị trí trong mảng.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Tại chỗ** nghĩa là ghi kết quả vào chính mảng đầu vào. Với các thuật toán bên dưới, biến theo dõi tốn O(1) bộ nhớ phụ.
> - **Tiền tố** `nums[0..k)` gồm đúng `k` phần tử đầu, dừng trước chỉ số `k`.
> - **Giữ thứ tự tương đối** nghĩa là hai phần tử được giữ vẫn xuất hiện trước sau như lúc đầu.

## Hình dung trước: dồn thùng trên kệ

Nếu muốn giữ thứ tự trên kệ, mình đọc từ trái sang phải và đặt thùng hợp lệ vào chỗ trống đầu tiên. Nếu chỉ cần đủ số thùng, mình có thể lấp chỗ trống bằng chiếc ở cuối. Chiếc cuối vừa chuyển có thể cũng thuộc diện gửi trả, nên phải kiểm tra nó tiếp.

| Đời thường | Khái niệm |
|---|---|
| Đọc nhãn từ trái sang phải | Con trỏ đọc |
| Đặt thùng vào ô trống đầu tiên | Con trỏ ghi, cách dùng [[concepts/two-pointers\|hai con trỏ]] |
| Kéo chiếc cuối về và kiểm tra lại nhãn | Thu nhỏ vùng đang xét, giữ nguyên con trỏ đọc |
| Giao đúng đoạn kệ còn hàng | Trả `k` và chỉ kiểm tra tiền tố |

```mermaid
flowchart TB
  A["Kệ: 4, 2, 4, 6, 4"]
  B["Đọc từ trái sang phải"]
  C["Chỉ ghi thùng<br/>có nhãn khác 4"]
  D["Tiền tố: 2, 6<br/>Trả k = 2"]
  A --> B --> C --> D
```

## Vấn đề: giữ lại các giá trị khác val

Đầu vào có từ 0 đến 100 phần tử, mỗi phần tử trong `0..50`, còn `val` trong `0..100`. Sửa `nums` để tiền tố chứa chính xác các phần tử khác `val`, kể cả các giá trị lặp. Trả về độ dài tiền tố. Ví dụ `[4,2,4,6,4]` với `val = 4` cần trả `2`, tiền tố có `2` và `6` theo thứ tự bất kỳ. [Đề gốc LeetCode 27](https://leetcode.com/problems/remove-element/)

Mình từng nghĩ phải dời toàn bộ đoạn bên phải sau mỗi lần xóa. Điều đề thực sự kiểm tra là tiền tố sau cùng, nên mình chỉ cần biết đoạn nào đã đọc và định ghi ở đâu.

## Cơ chế

### Dịch phần đuôi mỗi lần xóa

Giữ `end` là độ dài hiệu lực. Khi gặp `val`, dịch `nums[read+1..end)` sang trái một ô, giảm `end` và đọc lại tại `read`. Cách này giữ thứ tự. Nếu mọi phần tử đều bị xóa, số lần dịch lần lượt là `n−1, n−2, …, 0`. Mất O(n²) thời gian trong ca xấu nhất và O(1) bộ nhớ phụ.

### Dồn tiến bằng con trỏ ghi

Với mỗi `read`, [[concepts/loop-invariant|bất biến]] là `nums[0..write)` chứa đúng những giá trị cần giữ đã đọc trước đó. Đọc giá trị hiện tại trước. Nếu cần giữ, ghi vào `nums[write]` và tăng `write`. Do `write ≤ read`, lần ghi chỉ chạm ô đang đọc hoặc một ô đã đọc. Cuối vòng lặp, `write` chính là `k`.

### Lấp bằng phần tử cuối

Tiền tố `nums[0..read)` đã hợp lệ. Vùng `nums[read..end)` còn cần phân loại, và phần từ `end` trở đi không ảnh hưởng kết quả. Gặp `val`, giảm `end` rồi sao chép `nums[end]` vào `nums[read]`. Giữ `read` để kiểm tra phần tử vừa sao chép. Gặp giá trị cần giữ, tăng `read`. Mỗi lượt làm vùng chưa phân loại ngắn đi một ô, nên vừa đủ n lượt và dùng O(1) bộ nhớ phụ. Cách này có thể đổi thứ tự.

### Đo số lần ghi

Mình dùng JavaScript Proxy bọc mảng để đếm phép gán ô của ba hàm. Phép đo chỉ tính lần ghi vào mảng đầu vào.

| Mảng n = 100, val = 9 | Dịch | Dồn tiến | Lấp từ cuối |
|---|---:|---:|---:|
| 99 số 1 rồi đến 9 | 0 | 99 | 1 |
| Cả 100 số đều là 9 | 4.950 | 0 | 100 |

Hai cách tuyến tính dùng cùng O(n) thời gian, nhưng cách dồn tiến ghi mỗi phần tử giữ lại một lần, còn cách lấp từ cuối ghi mỗi phần tử xóa một lần, kể cả lần cuối tự chép vào chính nó.

## Ví dụ chạy được

[TypeScript](../code/neetcode-remove-element/solution.ts) · [Python](../code/neetcode-remove-element/solution.py) · [Go](../code/neetcode-remove-element/solution.go) · [Java](../code/neetcode-remove-element/solution.java) · [JavaScript](../code/neetcode-remove-element/solution.js) · [PHP](../code/neetcode-remove-element/solution.php) · [Rust](../code/neetcode-remove-element/solution.rs)

```ts
import assert from "node:assert/strict";

function removeByShift(nums: number[], val: number): number {
  let read = 0;
  let end = nums.length;
  while (read < end) {
    if (nums[read] !== val) {
      read++;
      continue;
    }
    for (let i = read + 1; i < end; i++) nums[i - 1] = nums[i];
    end--;
  }
  return end;
}

function removeElement(nums: number[], val: number): number {
  let write = 0;
  for (const value of nums) {
    if (value !== val) nums[write++] = value;
  }
  return write;
}

function removeByTail(nums: number[], val: number): number {
  let read = 0;
  let end = nums.length;
  while (read < end) {
    if (nums[read] === val) nums[read] = nums[--end];
    else read++;
  }
  return end;
}
```
```py
def remove_by_shift(nums, val):
    read, end = 0, len(nums)
    while read < end:
        if nums[read] != val:
            read += 1
            continue
        for i in range(read + 1, end):
            nums[i - 1] = nums[i]
        end -= 1
    return end


def remove_element(nums, val):
    write = 0
    for value in nums:
        if value != val:
            nums[write] = value
            write += 1
    return write


def remove_by_tail(nums, val):
    read, end = 0, len(nums)
    while read < end:
        if nums[read] == val:
            end -= 1
            nums[read] = nums[end]
        else:
            read += 1
    return end
```
```go
package main

import (
	"fmt"
	"slices"
)

func removeByShift(nums []int, val int) int {
	read, end := 0, len(nums)
	for read < end {
		if nums[read] != val {
			read++
			continue
		}
		for i := read + 1; i < end; i++ {
			nums[i-1] = nums[i]
		}
		end--
	}
	return end
}

func removeElement(nums []int, val int) int {
	write := 0
	for _, value := range nums {
		if value != val {
			nums[write] = value
			write++
		}
	}
	return write
}

func removeByTail(nums []int, val int) int {
	read, end := 0, len(nums)
	for read < end {
		if nums[read] == val {
			end--
			nums[read] = nums[end]
		} else {
			read++
		}
	}
	return end
}
```
```java
import java.util.Arrays;

class Solution {
  static int removeByShift(int[] nums, int val) {
    int read = 0;
    int end = nums.length;
    while (read < end) {
      if (nums[read] != val) {
        read++;
        continue;
      }
      for (int i = read + 1; i < end; i++) nums[i - 1] = nums[i];
      end--;
    }
    return end;
  }

  static int removeElement(int[] nums, int val) {
    int write = 0;
    for (int value : nums) {
      if (value != val) nums[write++] = value;
    }
    return write;
  }

  static int removeByTail(int[] nums, int val) {
    int read = 0;
    int end = nums.length;
    while (read < end) {
      if (nums[read] == val) nums[read] = nums[--end];
      else read++;
    }
    return end;
  }
}
```
```js
import assert from "node:assert/strict";

function removeByShift(nums, val) {
  let read = 0;
  let end = nums.length;
  while (read < end) {
    if (nums[read] !== val) {
      read++;
      continue;
    }
    for (let i = read + 1; i < end; i++) nums[i - 1] = nums[i];
    end--;
  }
  return end;
}

function removeElement(nums, val) {
  let write = 0;
  for (const value of nums) {
    if (value !== val) nums[write++] = value;
  }
  return write;
}

function removeByTail(nums, val) {
  let read = 0;
  let end = nums.length;
  while (read < end) {
    if (nums[read] === val) nums[read] = nums[--end];
    else read++;
  }
  return end;
}
```
```php
<?php

function removeByShift(array &$nums, int $val): int {
    $read = 0;
    $end = count($nums);
    while ($read < $end) {
        if ($nums[$read] !== $val) {
            $read++;
            continue;
        }
        for ($i = $read + 1; $i < $end; $i++) {
            $nums[$i - 1] = $nums[$i];
        }
        $end--;
    }
    return $end;
}

function removeElement(array &$nums, int $val): int {
    $write = 0;
    $n = count($nums);
    for ($read = 0; $read < $n; $read++) {
        $value = $nums[$read];
        if ($value !== $val) {
            $nums[$write++] = $value;
        }
    }
    return $write;
}

function removeByTail(array &$nums, int $val): int {
    $read = 0;
    $end = count($nums);
    while ($read < $end) {
        if ($nums[$read] === $val) {
            $nums[$read] = $nums[--$end];
        } else {
            $read++;
        }
    }
    return $end;
}
```
```rs
fn remove_by_shift(nums: &mut [i32], val: i32) -> usize {
    let mut read = 0;
    let mut end = nums.len();
    while read < end {
        if nums[read] != val {
            read += 1;
            continue;
        }
        for i in read + 1..end {
            nums[i - 1] = nums[i];
        }
        end -= 1;
    }
    end
}

fn remove_element(nums: &mut [i32], val: i32) -> usize {
    let mut write = 0;
    for read in 0..nums.len() {
        let value = nums[read];
        if value != val {
            nums[write] = value;
            write += 1;
        }
    }
    write
}

fn remove_by_tail(nums: &mut [i32], val: i32) -> usize {
    let mut read = 0;
    let mut end = nums.len();
    while read < end {
        if nums[read] == val {
            end -= 1;
            nums[read] = nums[end];
        } else {
            read += 1;
        }
    }
    end
}
```

Ba cách cùng chạy bảy ca. Hai cách giữ thứ tự được kiểm tra nguyên tiền tố. Với cách lấp từ cuối, bộ kiểm tra sắp xếp **bản sao** của tiền tố để so cả giá trị lẫn số lần xuất hiện. Cả bảy ngôn ngữ in:

```text
21/21 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Sau khi lấp từ cuối, tăng `read` ngay sẽ bỏ qua một giá trị vừa chuyển về. Thử `[4,2,4]` với `val = 4`.
- Phải ghi vào chính mảng đầu vào. Chỉ gán biến cục bộ `nums` bằng kết quả lọc sẽ để mảng của bên gọi giữ dữ liệu cũ.
- Trong PHP, dùng tham chiếu `&$nums` để cập nhật mảng của bên gọi. Trong Go và Rust, có thể dùng slice có thể ghi để chia sẻ phần lưu trữ với bên gọi.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao cách dồn tiến không ghi đè dữ liệu chưa đọc?
> Đã đọc một phần tử trước mỗi quyết định, và số lần ghi đến lúc đó không thể vượt số phần tử đã đọc. Vị trí ghi không nằm bên phải vị trí vừa đọc.

> [!question]- Hai cách tuyến tính chọn gì nếu cần giữ thứ tự?
> Dùng cách dồn tiến. Giá trị hợp lệ được ghi theo đúng thứ tự đọc.

## Tham khảo

- [LeetCode 27 – Remove Element](https://leetcode.com/problems/remove-element/)
- [PHP – Passing arguments by reference](https://www.php.net/manual/en/functions.arguments.php#functions.arguments.by-reference)
