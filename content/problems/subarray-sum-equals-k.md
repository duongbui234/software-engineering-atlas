---
title: "Subarray Sum Equals K: đếm mốc tiền tố theo tần suất"
description: "Tra tần suất tổng tiền tố cũ để đếm đoạn có tổng bằng k, kể cả khi mảng có số âm."
date: 2026-12-02
tags: [algorithms, neetcode, prefix-sum]
type: problem
lc: 560
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/subarray-sum-equals-k/
---

> [!tldr] Đọc nhanh
> - Nếu tổng chạy hiện tại là `P`, đoạn kết thúc ở đây cần một tổng tiền tố cũ bằng `P-k`.
> - Bảng băm lưu số lần gặp mỗi tổng, vì cùng một tổng có thể ứng với nhiều điểm bắt đầu.
> - Khởi tạo `freq[0] = 1` và tra trước khi ghi tổng hiện tại. Một lượt duyệt tốn O(n) thời gian trung bình.

> [!info] Bối cảnh
> Đây là bài LeetCode 560 thuộc [[posts/2026-11-23-neetcode-prefix-suffix-encoding|ga ARR-03: Tiền tố, hậu tố và mã hóa]] trên **tuyến NeetCode: Mảng và chuỗi**. Mình xem mỗi số như khoản thu hoặc chi, rồi hỏi có bao nhiêu chuỗi giao dịch liên tiếp làm số dư thay đổi đúng k. Bạn chỉ cần vòng lặp, [[concepts/prefix-sum|tổng tiền tố]] và [[concepts/hash-map|bảng băm]].

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Subarray** là một đoạn liền nhau và có ít nhất một phần tử.
> - **Tần suất** là số vị trí trước đây có cùng tổng tiền tố.
> - **Phần bù** ở đây là số dư cũ cần tìm để hiệu với số dư mới đúng bằng k.

## Hình dung trước: so hai mốc trong sổ

Mỗi dòng sổ lưu số dư sau một khoản. Hiệu số dư ở hai mốc bằng tổng các khoản nằm giữa hai mốc. Để đếm chuỗi kết thúc ở dòng hiện tại, mình tra xem số dư thấp hơn đúng k đã xuất hiện bao nhiêu lần trước đó.

| Đời thường | Khái niệm |
|---|---|
| Số dư ghi sau mỗi khoản | [[concepts/prefix-sum\|Tổng tiền tố]] |
| Nhiều mốc sổ có thể mang cùng số dư | Tần suất của một tổng |
| Đếm mốc cũ rồi ghi mốc mới | Tra bảng trước khi tăng bộ đếm |

```mermaid
flowchart TB
  A["Cộng khoản mới<br/>vào tổng P"] --> B["Tra số mốc cũ<br/>bằng P − k"]
  B --> C["Cộng vào đáp án"]
  C --> D["Ghi thêm một mốc P"]
```

## Vấn đề: đếm đoạn có cùng mức thay đổi

Cho `1 ≤ n ≤ 20.000`, mỗi giá trị trong `−1000..1000` và `k` trong `−10⁷..10⁷`. Trả số đoạn có tổng đúng k. Hai đoạn nằm ở vị trí khác nhau được tính riêng. Với `[2,-2,2]` và `k=2`, kết quả là 3 gồm hai đoạn một phần tử và cả mảng. [Đề gốc LeetCode 560](https://leetcode.com/problems/subarray-sum-equals-k/)

## Cơ chế

### Cố định đầu trái và mở rộng đầu phải

Ở mỗi đầu trái, giữ tổng chạy khi mở rộng đầu phải rồi so với k. Mỗi cặp đầu mút được thử đúng một lần, nên cách này tốn O(n²) thời gian và O(1) bộ nhớ phụ. Tổng có thể giảm khi gặp số âm. Ví dụ `[4,-3,1]` với `k=2` cần giữ cả đoạn bắt đầu bằng 4 dù tổng ban đầu đã vượt 2.

### Đảo câu hỏi thành tra tần suất

Gọi `P[i]` là tổng i phần tử đầu. Đoạn `[l,r)` có tổng `P[r]-P[l]`. Với `r` đang duyệt, mỗi mốc `l<r` có `P[l]=P[r]-k` cho một đáp án. Bảng tần suất trước lượt truy vấn chứa đúng các mốc cũ. Sau lượt này mình thêm `P[r]` để dành cho các đoạn kết thúc về sau.

| Phần tử vừa đi qua | Tổng hiện tại | Tần suất số cần tìm ở mốc cũ | Tổng số đoạn |
|---|---:|---:|---:|
| `2` | 2 | 1 | 1 |
| `-2` | 0 | 0 | 1 |
| `2` | 2 | 2 | 3 |

Khởi tạo một mốc 0 trước mảng để đếm đoạn bắt đầu ở chỉ số 0. Mỗi phần tử tốn một lượt tra phần bù và một lượt cập nhật bảng, cho O(n) thời gian trung bình và O(n) bộ nhớ phụ.

Mình chạy hai bản với 2.000 số 0 và `k=0`. Bản quét thử 2.001.000 cặp đầu mút, bản bảng băm tra 2.000 phần bù và còn cập nhật bảng ở mỗi vòng. Hai bản cùng trả 2.001.000 đoạn. Phép đếm này đo số bước tìm ứng viên, không đo thời gian chạy.

## Ví dụ chạy được

Cả sáu ca gồm số âm, nhiều tiền tố bằng nhau, một phần tử khớp, một phần tử không khớp và đoạn bắt đầu ở chỉ số 0.

```typescript
import assert from "node:assert/strict";

function scan(nums: number[], k: number): number {
  let count = 0;
  for (let lo = 0; lo < nums.length; lo++) {
    let sum = 0;
    for (let hi = lo; hi < nums.length; hi++) {
      sum += nums[hi];
      if (sum === k) count++;
    }
  }
  return count;
}

function subarraySum(nums: number[], k: number): number {
  const freq = new Map<number, number>([[0, 1]]);
  let prefix = 0;
  let count = 0;
  for (const value of nums) {
    prefix += value;
    count += freq.get(prefix - k) ?? 0;
    freq.set(prefix, (freq.get(prefix) ?? 0) + 1);
  }
  return count;
}

const tests: [number[], number, number][] = [
  [[2, -2, 2], 2, 3], [[0, 0, 0], 0, 6], [[7], 0, 0], [[-2, 0, -2], -2, 4],
  [[7], 7, 1], [[0, 1, 0, 1], 1, 6],
];
for (const [nums, k, expected] of tests) {
  assert.equal(scan(nums, k), expected);
  assert.equal(subarraySum(nums, k), expected);
}
console.log(`${tests.length}/${tests.length} ca đúng`);
```
```python
def scan(nums, k):
    count = 0
    for lo in range(len(nums)):
        total = 0
        for hi in range(lo, len(nums)):
            total += nums[hi]
            if total == k:
                count += 1
    return count


def subarray_sum(nums, k):
    freq = {0: 1}
    prefix = count = 0
    for value in nums:
        prefix += value
        count += freq.get(prefix - k, 0)
        freq[prefix] = freq.get(prefix, 0) + 1
    return count


if __name__ == "__main__":
    tests = [([2, -2, 2], 2, 3), ([0, 0, 0], 0, 6), ([7], 0, 0),
             ([-2, 0, -2], -2, 4), ([7], 7, 1), ([0, 1, 0, 1], 1, 6)]
    for nums, k, expected in tests:
        assert scan(nums, k) == expected
        assert subarray_sum(nums, k) == expected
    print(f"{len(tests)}/{len(tests)} ca đúng")
```
```go
package main

import "fmt"

func scan(nums []int, k int) int {
	count := 0
	for lo := range nums {
		sum := 0
		for hi := lo; hi < len(nums); hi++ {
			sum += nums[hi]
			if sum == k {
				count++
			}
		}
	}
	return count
}

func subarraySum(nums []int, k int) int {
	freq := map[int]int{0: 1}
	prefix, count := 0, 0
	for _, value := range nums {
		prefix += value
		count += freq[prefix-k]
		freq[prefix]++
	}
	return count
}

func main() {
	tests := []struct {
		nums        []int
		k, expected int
	}{
		{[]int{2, -2, 2}, 2, 3}, {[]int{0, 0, 0}, 0, 6}, {[]int{7}, 0, 0},
		{[]int{-2, 0, -2}, -2, 4}, {[]int{7}, 7, 1}, {[]int{0, 1, 0, 1}, 1, 6},
	}
	for _, t := range tests {
		if scan(t.nums, t.k) != t.expected || subarraySum(t.nums, t.k) != t.expected {
			panic(fmt.Sprintf("failed: %v", t))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(tests), len(tests))
}
```
```java
import java.util.HashMap;

class Subarrays {
    static int scan(int[] nums, int k) {
        int count = 0;
        for (int lo = 0; lo < nums.length; lo++) {
            int sum = 0;
            for (int hi = lo; hi < nums.length; hi++) {
                sum += nums[hi];
                if (sum == k) count++;
            }
        }
        return count;
    }

    static int subarraySum(int[] nums, int k) {
        var freq = new HashMap<Integer, Integer>();
        freq.put(0, 1);
        int prefix = 0, count = 0;
        for (int value : nums) {
            prefix += value;
            count += freq.getOrDefault(prefix - k, 0);
            freq.merge(prefix, 1, Integer::sum);
        }
        return count;
    }

    record Test(int[] nums, int k, int expected) {}

    public static void main(String[] args) {
        Test[] tests = {
            new Test(new int[]{2,-2,2},2,3), new Test(new int[]{0,0,0},0,6), new Test(new int[]{7},0,0),
            new Test(new int[]{-2,0,-2},-2,4), new Test(new int[]{7},7,1), new Test(new int[]{0,1,0,1},1,6),
        };
        for (Test t : tests) {
            if (scan(t.nums(), t.k()) != t.expected() || subarraySum(t.nums(), t.k()) != t.expected())
                throw new AssertionError();
        }
        System.out.printf("%d/%d ca đúng%n", tests.length, tests.length);
    }
}
```
```javascript
import assert from "node:assert/strict";

function scan(nums, k) {
  let count = 0;
  for (let lo = 0; lo < nums.length; lo++) {
    let sum = 0;
    for (let hi = lo; hi < nums.length; hi++) {
      sum += nums[hi];
      if (sum === k) count++;
    }
  }
  return count;
}

function subarraySum(nums, k) {
  const freq = new Map([[0, 1]]);
  let prefix = 0;
  let count = 0;
  for (const value of nums) {
    prefix += value;
    count += freq.get(prefix - k) ?? 0;
    freq.set(prefix, (freq.get(prefix) ?? 0) + 1);
  }
  return count;
}

const tests = [
  [[2, -2, 2], 2, 3], [[0, 0, 0], 0, 6], [[7], 0, 0], [[-2, 0, -2], -2, 4],
  [[7], 7, 1], [[0, 1, 0, 1], 1, 6],
];
for (const [nums, k, expected] of tests) {
  assert.equal(scan(nums, k), expected);
  assert.equal(subarraySum(nums, k), expected);
}
console.log(`${tests.length}/${tests.length} ca đúng`);
```
```php
<?php

function scan(array $nums, int $k): int {
    $count = 0;
    for ($lo = 0; $lo < count($nums); $lo++) {
        $sum = 0;
        for ($hi = $lo; $hi < count($nums); $hi++) {
            $sum += $nums[$hi];
            if ($sum === $k) $count++;
        }
    }
    return $count;
}

function subarraySum(array $nums, int $k): int {
    $freq = [0 => 1];
    $prefix = $count = 0;
    foreach ($nums as $value) {
        $prefix += $value;
        $count += $freq[$prefix - $k] ?? 0;
        $freq[$prefix] = ($freq[$prefix] ?? 0) + 1;
    }
    return $count;
}

$tests = [[[2,-2,2],2,3], [[0,0,0],0,6], [[7],0,0],
          [[-2,0,-2],-2,4], [[7],7,1], [[0,1,0,1],1,6]];
foreach ($tests as [$nums, $k, $expected]) {
    if (scan($nums, $k) !== $expected || subarraySum($nums, $k) !== $expected) throw new RuntimeException("failed");
}
printf("%d/%d ca đúng\n", count($tests), count($tests));
```
```rust
use std::collections::HashMap;

fn scan(nums: &[i32], k: i32) -> i32 {
    let mut count = 0;
    for lo in 0..nums.len() {
        let mut sum = 0;
        for &value in &nums[lo..] {
            sum += value;
            if sum == k {
                count += 1;
            }
        }
    }
    count
}

fn subarray_sum(nums: &[i32], k: i32) -> i32 {
    let mut freq = HashMap::from([(0, 1)]);
    let (mut prefix, mut count) = (0, 0);
    for &value in nums {
        prefix += value;
        count += freq.get(&(prefix - k)).copied().unwrap_or(0);
        *freq.entry(prefix).or_insert(0) += 1;
    }
    count
}

fn main() {
    let tests: [(&[i32], i32, i32); 6] = [
        (&[2, -2, 2], 2, 3),
        (&[0, 0, 0], 0, 6),
        (&[7], 0, 0),
        (&[-2, 0, -2], -2, 4),
        (&[7], 7, 1),
        (&[0, 1, 0, 1], 1, 6),
    ];
    for (nums, k, expected) in tests {
        assert_eq!(scan(nums, k), expected);
        assert_eq!(subarray_sum(nums, k), expected);
    }
    println!("{0}/{0} ca đúng", tests.len());
}
```

[TypeScript](../code/neetcode-subarray-sum-equals-k/subarrays.ts) · [Python](../code/neetcode-subarray-sum-equals-k/subarrays.py) · [Go](../code/neetcode-subarray-sum-equals-k/subarrays.go) · [Java](../code/neetcode-subarray-sum-equals-k/subarrays.java) · [JavaScript](../code/neetcode-subarray-sum-equals-k/subarrays.js) · [PHP](../code/neetcode-subarray-sum-equals-k/subarrays.php) · [Rust](../code/neetcode-subarray-sum-equals-k/subarrays.rs)

```text
6/6 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Set chỉ cho biết có hay không. Với ba số 0 và `k=0`, cùng một khóa tiền tố cần đóng góp nhiều hơn một lượt.
- Ghi tổng mới trước khi tra phần bù khiến `k=0` tự ghép một mốc với chính nó. Ca `[7], k=0` phải trả 0.
- Java cần tra tần suất vắng mặt bằng `getOrDefault`, JavaScript dùng `?? 0`. Go đọc giá trị 0 từ map cho khóa chưa có.
- Tổng tiền tố có trị tuyệt đối tối đa 20.000.000 và số đoạn tối đa 200.010.000. Các file dùng số nguyên 32 bit vẫn đủ theo giới hạn đề.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao phải lưu tổng 0 trước khi duyệt?
> Đoạn bắt đầu ở phần tử đầu có tổng bằng tổng tiền tố hiện tại trừ tổng của 0 phần tử.

> [!question]- Khi `k=0`, phép tra tìm tổng nào?
> Nó tìm chính tổng đang có ở các mốc cũ. Mỗi lần tổng cũ lặp lại là một đầu trái khác nhau.

## Tham khảo

- Yêu cầu đếm đoạn liên tiếp và giới hạn đầu vào. [LeetCode 560](https://leetcode.com/problems/subarray-sum-equals-k/)
