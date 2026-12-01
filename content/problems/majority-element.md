---
title: "Majority Element"
description: "Tìm giá trị quá bán bằng bảng đếm và giảm bộ nhớ từ O(n) xuống O(1) bằng bỏ phiếu Boyer–Moore."
date: 2026-12-02
tags: [algorithms, neetcode, hashing]
level: beginner
draft: false
type: problem
lc: 169
sources:
  - https://leetcode.com/problems/majority-element/
  - https://www.cs.utexas.edu/~moore/best-ideas/mjrty/
---

> [!tldr] Đọc nhanh
> - Giá trị chiếm đa số xuất hiện hơn một nửa mảng. Đề bảo đảm có đúng một giá trị như vậy.
> - Đếm trực tiếp bằng hash map cần một lượt qua mảng và bộ nhớ theo số giá trị khác nhau.
> - Boyer–Moore giữ một ứng viên và một số dư. Ghép bỏ từng cặp khác nhau vẫn giữ giá trị đa số, nên chỉ cần O(1) bộ nhớ.

> [!info] Bối cảnh
> Bài LeetCode 169 thuộc [[posts/2026-11-22-neetcode-hash-lookup|ga ARR-01: Tra cứu bằng hash]] trên **tuyến NeetCode: Mảng và chuỗi**. Mình bắt đầu bằng một sổ đếm để thấy cần giữ dữ kiện nào. Sau đó mình thử bỏ sổ đi bằng cách ghép những phiếu khác nhau.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/frequency-counting|Đếm tần suất]] là ghi số lần xuất hiện của từng giá trị.
> - Ứng viên là nhãn của các phần tử còn lại sau khi ghép bỏ cặp.
> - Số dư là số phần tử còn lại của ứng viên trong đoạn đã đọc.

## Hình dung trước: ghép phiếu theo cặp

Máy đếm biết một đội có hơn nửa số phiếu. Mình có thể ghi từng phiếu vào sổ, hoặc đặt phiếu cùng đội thành một chồng và lấy một phiếu khỏi chồng mỗi khi gặp phiếu khác đội. Khi hết chồng, phiếu tiếp theo mở chồng mới.

| Đời thường | Khái niệm |
|---|---|
| Một dòng trong sổ cho mỗi đội | [[concepts/hash-map\|Hash Map]] |
| Nhãn đội trên chồng phiếu | Ứng viên |
| Hai phiếu khác đội được bỏ chung | Ghép cặp để triệt tiêu |
| Số phiếu còn trên chồng | Số dư |

```mermaid
flowchart TB
  A["Đọc phiếu tiếp"] --> B["Chồng rỗng?"]
  B -->|"Có"| C["Mở chồng mới"]
  B -->|"Không"| D["Cùng đội?"]
  D -->|"Có"| E["Thêm một phiếu"]
  D -->|"Không"| F["Bỏ một cặp"]
```

## Vấn đề: tìm số xuất hiện hơn một nửa

Cho `n` số nguyên, với `1 ≤ n ≤ 50.000` và mỗi số trong `[-10⁹, 10⁹]`. Trả về giá trị có tần suất lớn hơn `⌊n/2⌋`. Ví dụ `[4,9,4,4,6]` trả về `4` vì tần suất của nó là 3. Bài yêu cầu thêm một cách chạy tuyến tính với bộ nhớ phụ hằng số. [Đề gốc LeetCode 169](https://leetcode.com/problems/majority-element/)

Mình từng giữ biến số đếm cho mọi giá trị ngay cả khi chỉ cần biết đội thắng. Giả thiết luôn có đội quá bán cho phép bỏ những cặp phiếu đối nghịch.

## Cơ chế

### Từ quét lại đến bảng đếm

Chọn từng phần tử làm ứng viên rồi quét mảng để đếm nó. Dừng khi `2 × count > n`. Cách này tốn O(n²) thời gian xấu nhất và O(1) bộ nhớ phụ. Với bảng đếm hash, mỗi lượt chỉ cập nhật bộ đếm của giá trị hiện tại. Cuối lượt, đọc các khóa để tìm số vượt ngưỡng. Thời gian kỳ vọng O(n), bộ nhớ O(d) với d giá trị khác nhau.

### Boyer–Moore và bất biến ghép cặp

Sau mỗi tiền tố đã đọc, mình có thể chia các phần tử thành những cặp khác giá trị đã bỏ và một số bản sao còn dư của ứng viên. Khi số dư bằng 0, lấy phần tử hiện tại làm ứng viên mới. Cùng ứng viên thì tăng số dư. Khác ứng viên thì ghép phần tử hiện tại với một bản sao còn dư và giảm số dư.

| Phiếu vừa đọc | Ứng viên đang còn dư | Số dư |
|---|---|---:|
| 4 | 4 | 1 |
| 9 | — | 0 |
| 4 | 4 | 1 |
| 4 | 4 | 2 |
| 6 | 4 | 1 |

Mỗi cặp bỏ đi chứa nhiều nhất một phiếu của đội thắng. Nếu trước đó phiếu đội thắng nhiều hơn tất cả phiếu khác gộp lại, bỏ một cặp như vậy vẫn giữ bất đẳng thức đó. Hết mảng chỉ còn một đội đang có phiếu, nên đó là đội thắng. Cách bỏ phiếu dùng O(n) thời gian và O(1) bộ nhớ phụ.

### Đo lượt so sánh

Mình gắn bộ đếm vào vòng đếm vét cạn của bản JavaScript. Với 500 số khác nhau từ 0 đến 499, tiếp theo là 501 lần `-7`, vét cạn so 501.501 lần. Bảng đếm giữ 501 khóa. Cách bỏ phiếu đọc 1.001 phần tử và giữ hai biến trạng thái. Cả ba trả về `-7`.

## Ví dụ chạy được

Mỗi chương trình kiểm cùng một bộ ca trên tất cả cách giải.

[TypeScript](../code/neetcode-majority-element/solution.ts) · [Python](../code/neetcode-majority-element/solution.py) · [Go](../code/neetcode-majority-element/solution.go) · [Java](../code/neetcode-majority-element/solution.java) · [JavaScript](../code/neetcode-majority-element/solution.js) · [PHP](../code/neetcode-majority-element/solution.php) · [Rust](../code/neetcode-majority-element/solution.rs)

```ts
import assert from "node:assert/strict"

function brute(nums: number[]): number {
  for (const candidate of nums) {
    let count = 0
    for (const value of nums) if (value === candidate) count++
    if (count * 2 > nums.length) return candidate
  }
  throw new Error("missing majority")
}

function frequency(nums: number[]): number {
  const counts = new Map<number, number>()
  for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1)
  for (const [value, count] of counts) {
    if (count * 2 > nums.length) return value
  }
  throw new Error("missing majority")
}

function vote(nums: number[]): number {
  let candidate = 0
  let balance = 0
  for (const value of nums) {
    if (balance === 0) candidate = value
    balance += value === candidate ? 1 : -1
  }
  return candidate
}

const cases: [number[], number][] = [[[7], 7], [[0, -1, 0, -1, -1], -1], [[9, 8, 7, 9, 9], 9], [[2, 1, 1, 2, 2, 2], 2], [[1000000000, -1000000000, 1000000000], 1000000000]]
for (const solve of [brute, frequency, vote]) {
  for (const [nums, expected] of cases) assert.equal(solve(nums), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```py
def brute(nums):
    for candidate in nums:
        if nums.count(candidate) * 2 > len(nums):
            return candidate
    raise ValueError("missing majority")


def frequency(nums):
    counts = {}
    for value in nums:
        counts[value] = counts.get(value, 0) + 1
    return next(value for value, count in counts.items() if count * 2 > len(nums))


def vote(nums):
    candidate = balance = 0
    for value in nums:
        if balance == 0:
            candidate = value
        balance += 1 if value == candidate else -1
    return candidate

cases = [([7], 7), ([0, -1, 0, -1, -1], -1), ([9, 8, 7, 9, 9], 9), ([2, 1, 1, 2, 2, 2], 2), ([1000000000, -1000000000, 1000000000], 1000000000)]
for solve in (brute, frequency, vote):
    for value, expected in cases:
        assert solve(value) == expected, (solve.__name__, value)
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import "fmt"

func brute(nums []int) int {
	for _, candidate := range nums {
		count := 0
		for _, value := range nums {
			if value == candidate {
				count++
			}
		}
		if count*2 > len(nums) {
			return candidate
		}
	}
	panic("missing majority")
}

func frequency(nums []int) int {
	counts := make(map[int]int)
	for _, value := range nums {
		counts[value]++
	}
	for value, count := range counts {
		if count*2 > len(nums) {
			return value
		}
	}
	panic("missing majority")
}

func vote(nums []int) int {
	candidate, balance := 0, 0
	for _, value := range nums {
		if balance == 0 {
			candidate = value
		}
		if value == candidate {
			balance++
		} else {
			balance--
		}
	}
	return candidate
}

func main() {
	cases := []struct {
		value    []int
		expected int
	}{
		{[]int{7}, 7},
		{[]int{0, -1, 0, -1, -1}, -1},
		{[]int{9, 8, 7, 9, 9}, 9},
		{[]int{2, 1, 1, 2, 2, 2}, 2},
		{[]int{1000000000, -1000000000, 1000000000}, 1000000000},
	}
	for _, solve := range []func([]int) int{brute, frequency, vote} {
		for _, c := range cases {
			got := solve(c.value)
			if got != c.expected {
				panic(fmt.Sprint(c.value, got))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.HashMap;

class MajorityCheck {
    static int brute(int[] nums) {
        for (int candidate : nums) {
            int count = 0;
            for (int value : nums) if (value == candidate) count++;
            if (count * 2 > nums.length) return candidate;
        }
        throw new IllegalArgumentException("missing majority");
    }

    static int frequency(int[] nums) {
        var counts = new HashMap<Integer, Integer>();
        for (int value : nums) counts.merge(value, 1, Integer::sum);
        for (var entry : counts.entrySet()) {
            if (entry.getValue() * 2 > nums.length) return entry.getKey();
        }
        throw new IllegalArgumentException("missing majority");
    }

    static int vote(int[] nums) {
        int candidate = 0, balance = 0;
        for (int value : nums) {
            if (balance == 0) candidate = value;
            balance += value == candidate ? 1 : -1;
        }
        return candidate;
    }

record Case(int[] value, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{7}, 7),
            new Case(new int[]{0, -1, 0, -1, -1}, -1),
            new Case(new int[]{9, 8, 7, 9, 9}, 9),
            new Case(new int[]{2, 1, 1, 2, 2, 2}, 2),
            new Case(new int[]{1000000000, -1000000000, 1000000000}, 1000000000),
        };
        for (Case c : cases) {
            if (brute(c.value()) != c.expected() ||
                    frequency(c.value()) != c.expected() ||
                    vote(c.value()) != c.expected()) {
                throw new AssertionError(c);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import assert from "node:assert/strict"

function brute(nums) {
  for (const candidate of nums) {
    let count = 0
    for (const value of nums) if (value === candidate) count++
    if (count * 2 > nums.length) return candidate
  }
  throw new Error("missing majority")
}

function frequency(nums) {
  const counts = new Map()
  for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1)
  for (const [value, count] of counts) {
    if (count * 2 > nums.length) return value
  }
  throw new Error("missing majority")
}

function vote(nums) {
  let candidate = 0
  let balance = 0
  for (const value of nums) {
    if (balance === 0) candidate = value
    balance += value === candidate ? 1 : -1
  }
  return candidate
}

const cases = [[[7], 7], [[0, -1, 0, -1, -1], -1], [[9, 8, 7, 9, 9], 9], [[2, 1, 1, 2, 2, 2], 2], [[1000000000, -1000000000, 1000000000], 1000000000]]
for (const solve of [brute, frequency, vote]) {
  for (const [nums, expected] of cases) assert.equal(solve(nums), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```php
<?php

function brute(array $nums): int {
    foreach ($nums as $candidate) {
        $count = 0;
        foreach ($nums as $value) {
            if ($value === $candidate) $count++;
        }
        if ($count * 2 > count($nums)) return $candidate;
    }
    throw new LogicException('missing majority');
}

function frequency(array $nums): int {
    foreach (array_count_values($nums) as $value => $count) {
        if ($count * 2 > count($nums)) return $value;
    }
    throw new LogicException('missing majority');
}

function vote(array $nums): int {
    $candidate = $balance = 0;
    foreach ($nums as $value) {
        if ($balance === 0) $candidate = $value;
        $balance += $value === $candidate ? 1 : -1;
    }
    return $candidate;
}

$cases = [
    [[7], 7],
    [[0, -1, 0, -1, -1], -1],
    [[9, 8, 7, 9, 9], 9],
    [[2, 1, 1, 2, 2, 2], 2],
    [[1000000000, -1000000000, 1000000000], 1000000000],
];
foreach (['brute', 'frequency', 'vote'] as $solve) {
    foreach ($cases as [$value, $expected]) {
        $result = $solve($value);
        if ($result !== $expected) throw new RuntimeException($solve);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
use std::collections::HashMap;

fn brute(nums: &[i32]) -> i32 {
    for &candidate in nums {
        if nums.iter().filter(|&&value| value == candidate).count() * 2 > nums.len() {
            return candidate;
        }
    }
    panic!("missing majority");
}

fn frequency(nums: &[i32]) -> i32 {
    let mut counts = HashMap::new();
    for &value in nums {
        *counts.entry(value).or_insert(0) += 1;
    }
    counts
        .into_iter()
        .find_map(|(value, count)| (count * 2 > nums.len()).then_some(value))
        .expect("missing majority")
}

fn vote(nums: &[i32]) -> i32 {
    let (mut candidate, mut balance) = (0, 0);
    for &value in nums {
        if balance == 0 {
            candidate = value;
        }
        balance += if value == candidate { 1 } else { -1 };
    }
    candidate
}

fn main() {
    let cases: &[(&[i32], i32)] = &[
        (&[7], 7),
        (&[0, -1, 0, -1, -1], -1),
        (&[9, 8, 7, 9, 9], 9),
        (&[2, 1, 1, 2, 2, 2], 2),
        (&[1000000000, -1000000000, 1000000000], 1000000000),
    ];
    let solvers: [fn(&[i32]) -> i32; 3] = [brute, frequency, vote];
    for solve in solvers {
        for &(value, expected) in cases {
            assert_eq!(solve(value), expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
5/5 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Số dư cuối là lượng phiếu còn lại sau khi bỏ cặp. Nó có thể nhỏ hơn số lần xuất hiện thật.
- Giá trị 0 và số âm đều có thể thắng. Dùng `balance === 0` để nhận diện chồng rỗng.
- Hai đội xuất hiện đúng bằng nửa mảng sẽ không có đội nào vượt ngưỡng. Nếu dữ liệu thực tế bỏ bảo đảm của đề, cần lượt đếm lại ứng viên.
- Khi dùng `Map` trong JavaScript và TypeScript, chọn khóa số và cập nhật bằng `get`/ `set`. Java và Rust để hash map tự tạo mục đếm trước khi tăng.

## Câu hỏi tự kiểm tra

> [!question]- Qua một lượt, số dư bằng 1 có cho biết ứng viên chỉ xuất hiện một lần không?
> Không. Trong ví dụ bảng trên, số 4 xuất hiện ba lần. Hai bản sao đã bị ghép đi và một bản sao còn lại.

> [!question]- Nếu bỏ một cặp có cả phiếu của đội thắng thì tính quá bán có mất không?
> Hai phía cùng mất một phiếu. Hiệu giữa số phiếu thắng và số phiếu còn lại được giữ nguyên.

## Tham khảo

- [LeetCode 169 · Majority Element](https://leetcode.com/problems/majority-element/) — đề, ràng buộc và yêu cầu bộ nhớ.
- [J Strother Moore · A Linear-Time Majority Vote Algorithm](https://www.cs.utexas.edu/~moore/best-ideas/mjrty/) — thuật toán và bài báo gốc của Boyer–Moore.
