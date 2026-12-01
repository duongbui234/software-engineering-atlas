---
title: "Majority Element II"
description: "Giữ hai ứng viên bằng phép triệt từng bộ ba rồi đếm lại những giá trị có thể xuất hiện hơn một phần ba."
date: 2026-12-02
tags: [algorithms, neetcode, hashing]
level: intermediate
draft: false
type: problem
lc: 229
sources:
  - https://leetcode.com/problems/majority-element-ii/
  - https://www.cs.utexas.edu/~misra/scannedPdf.dir/FindRepeatedElements.pdf
---

> [!tldr] Đọc nhanh
> - Nhiều nhất hai giá trị có thể xuất hiện hơn `⌊n/3⌋` lần.
> - Hai chồng phiếu đủ để giữ ứng viên. Khi cả hai chồng có phiếu và gặp giá trị thứ ba, bỏ mỗi chồng một phiếu cùng phiếu mới.
> - Số dư chỉ giữ ứng viên tiềm năng. Sau lượt chọn, đếm lại tần suất thật để loại ứng viên dưới ngưỡng hoặc vừa chạm ngưỡng.

> [!info] Bối cảnh
> Bài LeetCode 229 thuộc [[posts/2026-11-22-neetcode-hash-lookup|ga ARR-01: Tra cứu bằng hash]] trên **tuyến NeetCode: Mảng và chuỗi**. Trong [[problems/majority-element|Majority Element]], một chồng phiếu đủ tìm đội quá bán. Ở đây hạ ngưỡng xuống một phần ba, mình giữ hai chồng.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - `⌊n/3⌋` là thương nguyên khi chia độ dài mảng cho 3.
> - Ứng viên đang hoạt động là giá trị có số dư dương.
> - Lượt xác minh đếm số lần xuất hiện của ứng viên trên mảng ban đầu.
> - [[concepts/frequency-counting|Đếm tần suất]] dùng một bộ đếm cho mỗi giá trị để biết số lần xuất hiện chính xác.

## Hình dung trước: hai chồng phiếu

Mình giữ hai chỗ đặt phiếu. Phiếu có đội đã có chồng sẽ nhập vào chồng đó. Phiếu đội mới có thể mở chồng ở chỗ trống. Nếu cả hai chỗ bận, ba phiếu thuộc ba đội khác nhau đi vào cùng một túi bỏ. Cuối cùng mình đối chiếu nhãn trên các chồng còn lại với sổ phiếu gốc.

| Đời thường | Khái niệm |
|---|---|
| Hai vị trí trên bàn | Hai ứng viên có thể hoạt động |
| Chồng có ít nhất một phiếu | Số dư dương |
| Ba phiếu khác đội đi vào túi | Triệt tiêu bộ ba giá trị khác nhau |
| Đối chiếu sổ phiếu ban đầu | Đếm lại bằng dữ liệu gốc |
| Ghi một dòng mỗi đội | [[concepts/hash-map\|Hash Map]] |

```mermaid
flowchart TB
  A["Đọc một phiếu"] --> B["Có chồng cùng đội?"]
  B -->|"Có"| C["Tăng số dư"]
  B -->|"Không"| D["Còn chỗ trống?"]
  D -->|"Có"| E["Mở chồng mới"]
  D -->|"Không"| F["Bỏ một bộ ba"]
```

## Vấn đề: tìm các giá trị vượt ngưỡng một phần ba

Cho mảng có `1 ≤ n ≤ 50.000` số nguyên trong `[-10⁹, 10⁹]`. Trả về tất cả các giá trị xuất hiện nhiều hơn `⌊n/3⌋` lần, theo thứ tự bất kỳ. Mảng `[2,0,7,0,2,0,2,9]` trả về `[0,2]`. Mỗi số này có 3 lần và ngưỡng là 2. Có thể không có số nào vượt ngưỡng. [Đề gốc LeetCode 229](https://leetcode.com/problems/majority-element-ii/)

Nếu có ba giá trị đạt ngưỡng, mỗi giá trị phải có ít nhất `⌊n/3⌋ + 1` bản sao. Tổng khi đó lớn hơn n. Do vậy, đáp án luôn dài nhiều nhất hai.

## Cơ chế

### Quét lại và dùng bảng đếm

Thử từng ứng viên và quét lại mảng để đếm, bỏ qua ứng viên đã có trong kết quả. Vì kết quả có tối đa hai giá trị, bước kiểm trùng dùng hằng số bộ nhớ. Toàn bộ vét cạn tốn O(n²) thời gian xấu nhất. Bảng hash cập nhật đúng một khóa mỗi lần đọc. Quét các bộ đếm để giữ mục thỏa `3 × count > n`. Cách này tốn O(n) thời gian kỳ vọng và O(d) bộ nhớ với d giá trị khác nhau.

### Triệt tiêu từng bộ ba rồi xác minh

Ở lượt đầu, mình kiểm tra cả hai ứng viên đang hoạt động trước khi lấp chỗ trống. Thứ tự này giữ cho hai ứng viên sống luôn có giá trị khác nhau. Khi gặp giá trị khác cả hai chồng đang hoạt động, giảm cả hai số dư và bỏ phiếu mới. Ví dụ đọc lần lượt `2,0,7` mở hai chồng rồi triệt cả ba.

Mỗi lần bỏ bộ ba làm mất nhiều nhất một bản sao của một giá trị cụ thể. Nếu đã bỏ t bộ ba, một giá trị từng có `f > n/3` lần vẫn còn ít nhất `f − t > (n − 3t)/3` lần. Nó còn dương và giữ một chỗ. Chiều ngược lại không đúng: sau khi xử lý `[5,6,7,8]`, số 8 còn một phiếu, vừa bằng ngưỡng. Vì vậy mình đếm lại ứng viên còn sống và dùng bất đẳng thức ngặt.

Mỗi phần tử được đọc một số lần cố định. Mã JavaScript đếm lại hai ứng viên trong một lượt. Python và Rust có thể quét riêng cho mỗi ứng viên. Cả hai biến thể dùng O(n) thời gian và O(1) bộ nhớ phụ.

### Đo lượng công việc

Mình đếm lượt so trong vòng vét cạn JavaScript trên mảng gồm 300 số khác nhau từ 0 đến 299, 301 lần `-1` và 301 lần `-2`. Vét cạn so 272.404 lần. Hash map giữ 302 khóa. Cách bỏ phiếu giữ hai chỗ và đọc mảng 902 phần tử hai lượt, tổng 1.804 lượt đọc phần tử. Cả ba cho hai số `-1` và `-2`.

## Ví dụ chạy được

Mỗi chương trình kiểm cùng một bộ ca trên tất cả cách giải.

[TypeScript](../code/neetcode-majority-element-ii/solution.ts) · [Python](../code/neetcode-majority-element-ii/solution.py) · [Go](../code/neetcode-majority-element-ii/solution.go) · [Java](../code/neetcode-majority-element-ii/solution.java) · [JavaScript](../code/neetcode-majority-element-ii/solution.js) · [PHP](../code/neetcode-majority-element-ii/solution.php) · [Rust](../code/neetcode-majority-element-ii/solution.rs)

```ts
import assert from "node:assert/strict"

function brute(nums: number[]): number[] {
  const result: number[] = []
  for (const candidate of nums) {
    if (result.includes(candidate)) continue
    let count = 0
    for (const value of nums) if (value === candidate) count++
    if (count * 3 > nums.length) result.push(candidate)
  }
  return result
}

function frequency(nums: number[]): number[] {
  const counts = new Map<number, number>()
  for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1)
  const result: number[] = []
  for (const [value, count] of counts) {
    if (count * 3 > nums.length) result.push(value)
  }
  return result
}

function vote(nums: number[]): number[] {
  let first = 0, second = 0, a = 0, b = 0
  for (const value of nums) {
    if (a > 0 && value === first) a++
    else if (b > 0 && value === second) b++
    else if (a === 0) { first = value; a = 1 }
    else if (b === 0) { second = value; b = 1 }
    else { a--; b-- }
  }

  let firstCount = 0, secondCount = 0
  for (const value of nums) {
    if (a > 0 && value === first) firstCount++
    else if (b > 0 && value === second) secondCount++
  }
  const result: number[] = []
  if (firstCount * 3 > nums.length) result.push(first)
  if (secondCount * 3 > nums.length) result.push(second)
  return result
}

const cases: [number[], number[]][] = [[[0], [0]], [[0, -4], [-4, 0]], [[5, 6, 7], []], [[1, 2, 3, 4, 5, 6, 7], []], [[2, 2, 1, 7, 8, 9], []], [[0, 1, 3, 0, 1, 0, 1], [0, 1]], [[-6, -6, 8, 3, 4, 1, 2, -6], [-6]], [[5, 5, 6, 7, 6, 8], []]]
for (const solve of [brute, frequency, vote]) {
  for (const [nums, expected] of cases) {
    assert.deepEqual(solve(nums).sort((a, b) => a - b), expected)
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```py
def brute(nums):
    result = []
    for candidate in nums:
        if candidate not in result and nums.count(candidate) * 3 > len(nums):
            result.append(candidate)
    return result


def frequency(nums):
    counts = {}
    for value in nums:
        counts[value] = counts.get(value, 0) + 1
    return [value for value, count in counts.items() if count * 3 > len(nums)]


def vote(nums):
    first = second = a = b = 0
    for value in nums:
        if a and value == first:
            a += 1
        elif b and value == second:
            b += 1
        elif not a:
            first, a = value, 1
        elif not b:
            second, b = value, 1
        else:
            a -= 1
            b -= 1
    result = []
    if a and nums.count(first) * 3 > len(nums):
        result.append(first)
    if b and nums.count(second) * 3 > len(nums):
        result.append(second)
    return result

cases = [([0], [0]), ([0, -4], [-4, 0]), ([5, 6, 7], []), ([1, 2, 3, 4, 5, 6, 7], []), ([2, 2, 1, 7, 8, 9], []), ([0, 1, 3, 0, 1, 0, 1], [0, 1]), ([-6, -6, 8, 3, 4, 1, 2, -6], [-6]), ([5, 5, 6, 7, 6, 8], [])]
for solve in (brute, frequency, vote):
    for value, expected in cases:
        assert sorted(solve(value)) == expected, (solve.__name__, value)
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"fmt"
	"slices"
)

func brute(nums []int) []int {
	result := []int{}
	for _, candidate := range nums {
		if slices.Contains(result, candidate) {
			continue
		}
		count := 0
		for _, value := range nums {
			if value == candidate {
				count++
			}
		}
		if count*3 > len(nums) {
			result = append(result, candidate)
		}
	}
	return result
}

func frequency(nums []int) []int {
	counts := make(map[int]int)
	for _, value := range nums {
		counts[value]++
	}
	result := []int{}
	for value, count := range counts {
		if count*3 > len(nums) {
			result = append(result, value)
		}
	}
	return result
}

func vote(nums []int) []int {
	first, second, a, b := 0, 0, 0, 0
	for _, value := range nums {
		switch {
		case a > 0 && value == first:
			a++
		case b > 0 && value == second:
			b++
		case a == 0:
			first, a = value, 1
		case b == 0:
			second, b = value, 1
		default:
			a--
			b--
		}
	}
	firstCount, secondCount := 0, 0
	for _, value := range nums {
		if a > 0 && value == first {
			firstCount++
		} else if b > 0 && value == second {
			secondCount++
		}
	}
	result := []int{}
	if firstCount*3 > len(nums) {
		result = append(result, first)
	}
	if secondCount*3 > len(nums) {
		result = append(result, second)
	}
	return result
}

func main() {
	cases := []struct {
		value    []int
		expected []int
	}{
		{[]int{0}, []int{0}},
		{[]int{0, -4}, []int{-4, 0}},
		{[]int{5, 6, 7}, []int{}},
		{[]int{1, 2, 3, 4, 5, 6, 7}, []int{}},
		{[]int{2, 2, 1, 7, 8, 9}, []int{}},
		{[]int{0, 1, 3, 0, 1, 0, 1}, []int{0, 1}},
		{[]int{-6, -6, 8, 3, 4, 1, 2, -6}, []int{-6}},
		{[]int{5, 5, 6, 7, 6, 8}, []int{}},
	}
	for _, solve := range []func([]int) []int{brute, frequency, vote} {
		for _, c := range cases {
			got := solve(c.value)
			slices.Sort(got)
			if !slices.Equal(got, c.expected) {
				panic(fmt.Sprint(c.value, got))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

class MajorityCheck {
    static List<Integer> brute(int[] nums) {
        List<Integer> result = new ArrayList<>();
        for (int candidate : nums) {
            if (result.contains(candidate)) continue;
            int count = 0;
            for (int value : nums) if (value == candidate) count++;
            if (count * 3 > nums.length) result.add(candidate);
        }
        return result;
    }

    static List<Integer> frequency(int[] nums) {
        var counts = new HashMap<Integer, Integer>();
        for (int value : nums) counts.merge(value, 1, Integer::sum);
        List<Integer> result = new ArrayList<>();
        for (var entry : counts.entrySet()) {
            if (entry.getValue() * 3 > nums.length) result.add(entry.getKey());
        }
        return result;
    }

    static List<Integer> vote(int[] nums) {
        int first = 0, second = 0, a = 0, b = 0;
        for (int value : nums) {
            if (a > 0 && value == first) {
                a++;
            } else if (b > 0 && value == second) {
                b++;
            } else if (a == 0) {
                first = value;
                a = 1;
            } else if (b == 0) {
                second = value;
                b = 1;
            } else {
                a--;
                b--;
            }
        }

        int firstCount = 0, secondCount = 0;
        for (int value : nums) {
            if (a > 0 && value == first) firstCount++;
            else if (b > 0 && value == second) secondCount++;
        }
        List<Integer> result = new ArrayList<>();
        if (firstCount * 3 > nums.length) result.add(first);
        if (secondCount * 3 > nums.length) result.add(second);
        return result;
    }

record Case(int[] value, List<Integer> expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{0}, List.of(0)),
            new Case(new int[]{0, -4}, List.of(-4, 0)),
            new Case(new int[]{5, 6, 7}, List.of()),
            new Case(new int[]{1, 2, 3, 4, 5, 6, 7}, List.of()),
            new Case(new int[]{2, 2, 1, 7, 8, 9}, List.of()),
            new Case(new int[]{0, 1, 3, 0, 1, 0, 1}, List.of(0, 1)),
            new Case(new int[]{-6, -6, 8, 3, 4, 1, 2, -6}, List.of(-6)),
            new Case(new int[]{5, 5, 6, 7, 6, 8}, List.of()),
        };
        for (Case c : cases) {
            for (var result : List.of(brute(c.value()), frequency(c.value()), vote(c.value()))) {
                result.sort(null);
                if (!result.equals(c.expected())) throw new AssertionError(result);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import assert from "node:assert/strict"

function brute(nums) {
  const result = []
  for (const candidate of nums) {
    if (result.includes(candidate)) continue
    let count = 0
    for (const value of nums) if (value === candidate) count++
    if (count * 3 > nums.length) result.push(candidate)
  }
  return result
}

function frequency(nums) {
  const counts = new Map()
  for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1)
  const result = []
  for (const [value, count] of counts) {
    if (count * 3 > nums.length) result.push(value)
  }
  return result
}

function vote(nums) {
  let first = 0, second = 0, a = 0, b = 0
  for (const value of nums) {
    if (a > 0 && value === first) a++
    else if (b > 0 && value === second) b++
    else if (a === 0) { first = value; a = 1 }
    else if (b === 0) { second = value; b = 1 }
    else { a--; b-- }
  }

  let firstCount = 0, secondCount = 0
  for (const value of nums) {
    if (a > 0 && value === first) firstCount++
    else if (b > 0 && value === second) secondCount++
  }
  const result = []
  if (firstCount * 3 > nums.length) result.push(first)
  if (secondCount * 3 > nums.length) result.push(second)
  return result
}

const cases = [[[0], [0]], [[0, -4], [-4, 0]], [[5, 6, 7], []], [[1, 2, 3, 4, 5, 6, 7], []], [[2, 2, 1, 7, 8, 9], []], [[0, 1, 3, 0, 1, 0, 1], [0, 1]], [[-6, -6, 8, 3, 4, 1, 2, -6], [-6]], [[5, 5, 6, 7, 6, 8], []]]
for (const solve of [brute, frequency, vote]) {
  for (const [nums, expected] of cases) {
    assert.deepEqual(solve(nums).sort((a, b) => a - b), expected)
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```php
<?php

function brute(array $nums): array {
    $result = [];
    foreach ($nums as $candidate) {
        if (in_array($candidate, $result, true)) continue;
        $count = 0;
        foreach ($nums as $value) {
            if ($value === $candidate) $count++;
        }
        if ($count * 3 > count($nums)) $result[] = $candidate;
    }
    return $result;
}

function frequency(array $nums): array {
    $result = [];
    foreach (array_count_values($nums) as $value => $count) {
        if ($count * 3 > count($nums)) $result[] = $value;
    }
    return $result;
}

function vote(array $nums): array {
    $first = $second = $a = $b = 0;
    foreach ($nums as $value) {
        if ($a > 0 && $value === $first) {
            $a++;
        } elseif ($b > 0 && $value === $second) {
            $b++;
        } elseif ($a === 0) {
            $first = $value;
            $a = 1;
        } elseif ($b === 0) {
            $second = $value;
            $b = 1;
        } else {
            $a--;
            $b--;
        }
    }

    $firstCount = $secondCount = 0;
    foreach ($nums as $value) {
        if ($a > 0 && $value === $first) $firstCount++;
        elseif ($b > 0 && $value === $second) $secondCount++;
    }
    $result = [];
    if ($firstCount * 3 > count($nums)) $result[] = $first;
    if ($secondCount * 3 > count($nums)) $result[] = $second;
    return $result;
}

$cases = [
    [[0], [0]],
    [[0, -4], [-4, 0]],
    [[5, 6, 7], []],
    [[1, 2, 3, 4, 5, 6, 7], []],
    [[2, 2, 1, 7, 8, 9], []],
    [[0, 1, 3, 0, 1, 0, 1], [0, 1]],
    [[-6, -6, 8, 3, 4, 1, 2, -6], [-6]],
    [[5, 5, 6, 7, 6, 8], []],
];
foreach (['brute', 'frequency', 'vote'] as $solve) {
    foreach ($cases as [$value, $expected]) {
        $result = $solve($value);
        sort($result, SORT_NUMERIC);
        if ($result !== $expected) throw new RuntimeException($solve);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
use std::collections::HashMap;

fn brute(nums: &[i32]) -> Vec<i32> {
    let mut result = Vec::new();
    for &candidate in nums {
        if !result.contains(&candidate)
            && nums.iter().filter(|&&value| value == candidate).count() * 3 > nums.len()
        {
            result.push(candidate);
        }
    }
    result
}

fn frequency(nums: &[i32]) -> Vec<i32> {
    let mut counts = HashMap::new();
    for &value in nums {
        *counts.entry(value).or_insert(0) += 1;
    }
    counts
        .into_iter()
        .filter_map(|(value, count)| (count * 3 > nums.len()).then_some(value))
        .collect()
}

fn vote(nums: &[i32]) -> Vec<i32> {
    let (mut first, mut second, mut a, mut b) = (0, 0, 0, 0);
    for &value in nums {
        if a > 0 && value == first {
            a += 1;
        } else if b > 0 && value == second {
            b += 1;
        } else if a == 0 {
            first = value;
            a = 1;
        } else if b == 0 {
            second = value;
            b = 1;
        } else {
            a -= 1;
            b -= 1;
        }
    }

    let mut result = Vec::new();
    for (candidate, balance) in [(first, a), (second, b)] {
        if balance > 0 && nums.iter().filter(|&&value| value == candidate).count() * 3 > nums.len()
        {
            result.push(candidate);
        }
    }
    result
}

fn main() {
    let cases: &[(&[i32], &[i32])] = &[
        (&[0], &[0]),
        (&[0, -4], &[-4, 0]),
        (&[5, 6, 7], &[]),
        (&[1, 2, 3, 4, 5, 6, 7], &[]),
        (&[2, 2, 1, 7, 8, 9], &[]),
        (&[0, 1, 3, 0, 1, 0, 1], &[0, 1]),
        (&[-6, -6, 8, 3, 4, 1, 2, -6], &[-6]),
        (&[5, 5, 6, 7, 6, 8], &[]),
    ];
    let solvers: [fn(&[i32]) -> Vec<i32>; 3] = [brute, frequency, vote];
    for solve in solvers {
        for &(value, expected) in cases {
            let mut result = solve(value);
            result.sort_unstable();
            assert_eq!(result, expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Lấp chỗ trống trước khi đối chiếu cả hai ứng viên có thể đặt cùng một giá trị vào hai chỗ. Luôn đối chiếu hai chồng còn phiếu trước.
- Đề hỏi **lớn hơn** ngưỡng. Ví dụ `[5,5,6,7,6,8]` cho mảng rỗng.
- Ứng viên có thể là 0 hoặc giá trị âm. Số dư cho biết chỗ trống. Giá trị đang lưu trong biến ứng viên có thể là nhãn cũ.
- Hash map có thể trả kết quả theo thứ tự khác nhau. Bộ kiểm thử sắp xếp kết quả để so tập giá trị. Trong JavaScript, dùng `sort((a, b) => a - b)` để so số.

## Câu hỏi tự kiểm tra

> [!question]- Với `n = 2` và hai số khác nhau, vì sao trả về cả hai?
> Ngưỡng `⌊2/3⌋` bằng 0. Mỗi số xuất hiện một lần nên cả hai vượt ngưỡng.

> [!question]- Vì sao không trả thẳng các ứng viên còn sống?
> Lượt đầu bảo đảm giữ các giá trị thật sự vượt ngưỡng, nhưng có thể giữ thêm ứng viên dưới ngưỡng. Lượt xác minh phân biệt hai trường hợp đó bằng số đếm gốc.

## Tham khảo

- Đề và ràng buộc. [LeetCode 229 · Majority Element II](https://leetcode.com/problems/majority-element-ii/)
- Bài báo khái quát ngưỡng `n/k` từ trường hợp đa số. [Misra và Gries · Finding Repeated Elements](https://www.cs.utexas.edu/~misra/scannedPdf.dir/FindRepeatedElements.pdf)
