---
title: "Remove Duplicates from Sorted Array"
description: "Giữ một đại diện theo thứ tự trong mỗi nhóm giá trị bằng nhau bằng con trỏ đọc và ghi."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
level: beginner
draft: false
type: problem
lc: 26
sources:
  - https://leetcode.com/problems/remove-duplicates-from-sorted-array/
  - https://www.php.net/manual/en/functions.arguments.php#functions.arguments.by-reference
---

> [!tldr] Đọc nhanh
> - Mảng đã sắp xếp, nên mọi bản sao của cùng một giá trị nằm thành một nhóm liền nhau.
> - Dồn đại diện của từng nhóm về đầu bằng hai con trỏ. Tiền tố đã ghi giữ đúng thứ tự tăng, và độ dài của nó là đáp án.
> - Dịch đuôi sau mỗi lần xóa có thể mất O(n²). Dồn tiến chỉ cần O(n) thời gian và O(1) bộ nhớ phụ.

> [!info] Bối cảnh
> Bài LeetCode 26 thuộc [[posts/2026-11-23-neetcode-two-pointers|ga ARR-04: Hai con trỏ]] trên **tuyến NeetCode: Mảng và chuỗi**. Hình dung một hàng thẻ đã được xếp theo số, cần lấy đúng một thẻ từ mỗi nhóm. Bạn cần biết chỉ số mảng và vòng lặp.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Không giảm** nghĩa là giá trị sau lớn hơn hoặc bằng giá trị trước.
> - **Tiền tố** `nums[0..k)` là đúng `k` ô đầu của mảng.
> - **Dồn tiến** dùng một chỉ số đọc và một chỉ số ghi kết quả vào các ô đã đi qua.

## Hình dung trước: chọn một thẻ mỗi nhóm

Mình đặt các thẻ đã sắp theo số thành một hàng. Khi gặp số mới, mình đưa thẻ đó tới ô trống đầu tiên ở mép trái. Những thẻ cùng số nối tiếp chỉ cần đọc qua. Con trỏ ghi luôn nằm phía sau hoặc trùng với nơi vừa đọc.

| Đời thường | Khái niệm |
|---|---|
| Các thẻ cùng số nằm sát nhau | Nhóm giá trị bằng nhau trong mảng không giảm |
| Nhìn thẻ cuối đã đặt xuống để quyết định giữ thẻ mới | So với `nums[write−1]` |
| Đọc thẻ và đánh dấu ô trống tiếp theo | [[concepts/two-pointers\|Hai con trỏ]] đọc và ghi |
| Giao phần kệ đã điền | Tiền tố có đúng các giá trị phân biệt |

```mermaid
flowchart TB
  A["Thẻ: −8, −8, −5, −5, 6"]
  B["Giữ −8"]
  C["Bỏ bản sao, giữ −5"]
  D["Bỏ bản sao, giữ 6"]
  E["Tiền tố: −8, −5, 6"]
  A --> B --> C --> D --> E
```

## Vấn đề: giữ một đại diện trong mỗi nhóm

Đề cho mảng đã sắp xếp không giảm, dài từ 1 đến 30.000 và mỗi giá trị nằm trong `−100..100`. Ghi mỗi giá trị phân biệt đúng một lần vào đầu mảng, giữ thứ tự tăng, rồi trả số ô đã điền. Ví dụ `[-8,-8,-5,-5,6]` cho `k = 3` và tiền tố `[-8,-5,6]`. Các ô từ chỉ số `k` trở đi có thể chứa giá trị bất kỳ. [Đề gốc LeetCode 26](https://leetcode.com/problems/remove-duplicates-from-sorted-array/)

Mình từng muốn chạy `splice` khi đọc thấy thẻ trùng. Mỗi lần dời các thẻ bên phải đều tốn công, trong khi chỉ tiền tố cuối cùng được kiểm tra.

## Cơ chế

### Dịch các ô phía sau khi gặp bản sao

Bắt đầu so từ ô thứ hai. Nếu ô đang đọc bằng ô ngay trước nó, dịch phần sau sang trái một bước rồi giảm độ dài hiệu lực. Đọc lại tại cùng chỉ số để xử lý phần tử vừa chuyển vào. Nếu khác, tiến sang phải. Với mọi giá trị đều bằng nhau, lượng ghi do dịch là `(n−2) + … + 1 + 0`. Cách này tốn O(n²) thời gian xấu nhất và O(1) bộ nhớ phụ.

### Giữ con trỏ ghi ở cuối tiền tố

Đọc mỗi giá trị đúng một lần. Khi `write == 0` hoặc giá trị vừa đọc khác `nums[write−1]`, ghi nó vào `nums[write]` và tăng `write`. Tính không giảm bảo đảm một nhóm đã kết thúc sẽ không xuất hiện trở lại. [[concepts/loop-invariant|Bất biến]] sau mỗi lần đọc là `nums[0..write)` chứa các đại diện của mọi nhóm đã thấy, đúng thứ tự. Vì `write ≤ read` trước lần ghi, dữ liệu chưa đọc vẫn an toàn. Tổng chi phí là O(n) thời gian và O(1) bộ nhớ phụ.

### Đo số lần ghi

Mình chạy hai hàm JavaScript trên 1.000 số 7, bọc mảng bằng Proxy để đếm phép gán vào chỉ số. Dịch từng lần ghi **498.501** ô. Dồn tiến ghi **1** ô và vẫn đọc đủ 1.000 giá trị. Đây là số lần ghi, chưa tính so sánh hay thời gian chạy.

## Ví dụ chạy được

[TypeScript](../code/neetcode-remove-duplicates-from-sorted-array/solution.ts) · [Python](../code/neetcode-remove-duplicates-from-sorted-array/solution.py) · [Go](../code/neetcode-remove-duplicates-from-sorted-array/solution.go) · [Java](../code/neetcode-remove-duplicates-from-sorted-array/solution.java) · [JavaScript](../code/neetcode-remove-duplicates-from-sorted-array/solution.js) · [PHP](../code/neetcode-remove-duplicates-from-sorted-array/solution.php) · [Rust](../code/neetcode-remove-duplicates-from-sorted-array/solution.rs)

```ts
import assert from "node:assert/strict";

function deduplicateByShift(nums: number[]): number {
  let end = nums.length;
  let read = 1;
  while (read < end) {
    if (nums[read] !== nums[read - 1]) {
      read++;
      continue;
    }
    for (let i = read + 1; i < end; i++) nums[i - 1] = nums[i];
    end--;
  }
  return end;
}

function removeDuplicates(nums: number[]): number {
  let write = 0;
  for (const value of nums) {
    if (write === 0 || value !== nums[write - 1]) nums[write++] = value;
  }
  return write;
}
```
```py
def deduplicate_by_shift(nums):
    read, end = 1, len(nums)
    while read < end:
        if nums[read] != nums[read - 1]:
            read += 1
            continue
        for i in range(read + 1, end):
            nums[i - 1] = nums[i]
        end -= 1
    return end


def remove_duplicates(nums):
    write = 0
    for value in nums:
        if write == 0 or value != nums[write - 1]:
            nums[write] = value
            write += 1
    return write
```
```go
package main

import (
	"fmt"
	"slices"
)

func deduplicateByShift(nums []int) int {
	read, end := 1, len(nums)
	for read < end {
		if nums[read] != nums[read-1] {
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

func removeDuplicates(nums []int) int {
	write := 0
	for _, value := range nums {
		if write == 0 || value != nums[write-1] {
			nums[write] = value
			write++
		}
	}
	return write
}
```
```java
import java.util.Arrays;

class Solution {
  static int deduplicateByShift(int[] nums) {
    int end = nums.length;
    int read = 1;
    while (read < end) {
      if (nums[read] != nums[read - 1]) {
        read++;
        continue;
      }
      for (int i = read + 1; i < end; i++) nums[i - 1] = nums[i];
      end--;
    }
    return end;
  }

  static int removeDuplicates(int[] nums) {
    int write = 0;
    for (int value : nums) {
      if (write == 0 || value != nums[write - 1]) nums[write++] = value;
    }
    return write;
  }
}
```
```js
import assert from "node:assert/strict";

function deduplicateByShift(nums) {
  let end = nums.length;
  let read = 1;
  while (read < end) {
    if (nums[read] !== nums[read - 1]) {
      read++;
      continue;
    }
    for (let i = read + 1; i < end; i++) nums[i - 1] = nums[i];
    end--;
  }
  return end;
}

function removeDuplicates(nums) {
  let write = 0;
  for (const value of nums) {
    if (write === 0 || value !== nums[write - 1]) nums[write++] = value;
  }
  return write;
}
```
```php
<?php

function deduplicateByShift(array &$nums): int {
    $read = 1;
    $end = count($nums);
    while ($read < $end) {
        if ($nums[$read] !== $nums[$read - 1]) {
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

function removeDuplicates(array &$nums): int {
    $write = 0;
    $n = count($nums);
    for ($read = 0; $read < $n; $read++) {
        $value = $nums[$read];
        if ($write === 0 || $value !== $nums[$write - 1]) {
            $nums[$write++] = $value;
        }
    }
    return $write;
}
```
```rs
fn deduplicate_by_shift(nums: &mut [i32]) -> usize {
    let mut read = 1;
    let mut end = nums.len();
    while read < end {
        if nums[read] != nums[read - 1] {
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

fn remove_duplicates(nums: &mut [i32]) -> usize {
    let mut write = 0;
    for read in 0..nums.len() {
        let value = nums[read];
        if write == 0 || value != nums[write - 1] {
            nums[write] = value;
            write += 1;
        }
    }
    write
}
```

Mỗi file chạy hai cách trên sáu ca. Bộ kiểm tra so độ dài và từng phần tử của tiền tố theo đúng thứ tự. Kết quả ở cả bảy ngôn ngữ:

```text
12/12 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Điều kiện mảng không giảm là lý do phép so với giá trị cuối đủ dùng. Với mảng chưa sắp xếp `[2,1,2]`, phép này sẽ giữ lại cả hai số 2.
- Judge yêu cầu tiền tố đã sắp xếp, nên mẹo lấy phần tử cuối để lấp chỗ trống của [[problems/remove-element|Remove Element]] có thể phá thứ tự.
- PHP cần nhận `&$nums`. Java, TypeScript, JavaScript và Python cần ghi phần tử qua mảng được truyền vào. Go và Rust có thể truyền slice ghi được.
- Dùng điều kiện `write == 0` trước khi truy cập `nums[write−1]` lúc chưa giữ giá trị nào. Mã Rust dùng `usize`, nên trừ 1 từ 0 là lỗi.

## Câu hỏi tự kiểm tra

> [!question]- Với `[-3,-3,0,0,2]`, k là bao nhiêu và judge đọc phần nào?
> `k = 3`, judge đọc ba ô đầu và phải thấy `[-3,0,2]`.

> [!question]- Khi đọc bản sao thứ ba của một số, vì sao chỉ cần so với ô đã ghi cuối?
> Các bản sao liền nhau, và ô đã ghi cuối đang giữ đại diện của chính nhóm đó.

## Tham khảo

- [LeetCode 26 – Remove Duplicates from Sorted Array](https://leetcode.com/problems/remove-duplicates-from-sorted-array/)
- [PHP – Passing arguments by reference](https://www.php.net/manual/en/functions.arguments.php#functions.arguments.by-reference)
