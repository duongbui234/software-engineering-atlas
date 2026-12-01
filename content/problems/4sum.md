---
title: "4Sum: cố định hai neo và cộng bằng kiểu đủ rộng"
description: "Tìm bộ bốn phân biệt bằng hai con trỏ, bỏ trùng theo thứ tự và tránh tràn số."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
type: problem
lc: 18
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/4sum/
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2
  - https://www.php.net/manual/en/language.types.integer.php
---

> [!tldr] Đọc nhanh
> - Sắp xếp, cố định hai vị trí `i < j` rồi dùng hai con trỏ cho phần còn lại.
> - Khi tổng quá nhỏ, tăng con trỏ trái. Khi tổng quá lớn, giảm con trỏ phải. Thứ tự tăng dần cho phép bỏ cả một hàng ứng viên trong mỗi bước.
> - Bỏ qua giá trị neo trùng trong phạm vi vòng lặp tương ứng. Sau khi ghi một kết quả, tiến cả hai con trỏ qua các bản sao.
> - Bốn số có thể cộng thành 4 tỉ. Java, Go và Rust mở rộng sang 64 bit trước phép cộng đầu tiên.

> [!info] Bối cảnh
> Đây là bài LeetCode 18 thuộc [[posts/2026-11-23-neetcode-two-pointers|ga ARR-04: Hai con trỏ]] trên **tuyến NeetCode: Mảng và chuỗi**. Mình dùng lại [[concepts/k-sum-reduction|cách giảm k-Sum]] từ [[problems/3sum|3Sum]]. Bạn chỉ cần biết mảng đã sắp xếp và tổng của vài số nguyên.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Bộ bốn** có bốn chỉ số riêng biệt. Giá trị của chúng có thể bằng nhau nếu mảng chứa đủ bản sao.
> - **Neo** là phần tử tạm cố định để thu hẹp số phần tử còn phải tìm.
> - **Tràn số** xảy ra khi kết quả không nằm trong miền biểu diễn của kiểu đang tính.

## Hình dung trước: chọn bốn phiếu

Mình xếp các phiếu có số tiền từ thấp đến cao. Sau khi cố định hai phiếu, mình lấy hai đầu hàng còn lại để thử. Tổng quá thấp thì thay phiếu thấp nhất bằng phiếu kế bên. Sau khi đạt đích, đổi cả hai phiếu và bỏ các bản sao cùng mức tiền.

| Đời thường | Khái niệm |
|---|---|
| Giữ sẵn hai phiếu | [[concepts/k-sum-reduction\|Giảm 4Sum về 2Sum]] |
| Đổi phiếu ở một đầu hàng | Hai con trỏ |
| Đi qua các bản sao sau khi ghi | [[concepts/duplicate-skipping\|Bỏ trùng]] |

```mermaid
flowchart TB
  A["Sắp xếp các giá trị"] --> B["Cố định hai neo"]
  B --> C["So tổng với đích"]
  C --> D["Lệch<br/>Dịch một đầu"]
  C --> E["Khớp<br/>Ghi và bỏ trùng"]
```

## Vấn đề: tìm mọi bộ bốn phân biệt

Đề cho từ 1 đến 200 phần tử, mỗi giá trị và `target` trong khoảng `−10⁹..10⁹`. Trả tất cả bộ bốn giá trị có tổng bằng đích và dùng bốn chỉ số khác nhau. Hai cách chọn cho cùng một bộ giá trị chỉ ghi một lần. Với `[3,0,1,-1,2,-2]` và đích 2, ba bộ là `[-2,-1,2,3]`, `[-2,0,1,3]` và `[-1,0,1,2]`. [Đề gốc LeetCode 18](https://leetcode.com/problems/4sum/)

## Cơ chế

### Vét cạn làm mốc đối chiếu

Chọn bốn chỉ số tăng dần và kiểm tra từng tổng. Sau khi sắp xếp đầu vào, mỗi bộ xuất hiện theo thứ tự không giảm nên có thể dùng khóa theo giá trị để gộp trùng. Cách này tốn O(n⁴) thời gian, với O(n + u) bộ nhớ cho bản sao đã sắp xếp và u bộ đã ghi trong tập hoặc bảng.

### Cố định hai neo rồi tìm cặp

Tại mỗi cặp neo, đặt `lo = j + 1` và `hi = n - 1`. Nếu tổng thấp hơn đích, với `lo` hiện tại, mọi vị trí ở bên trái `hi` cũng quá thấp. Có thể bỏ ứng viên `lo` và tiến sang phải. Nếu tổng cao hơn đích, với `hi` hiện tại, mọi vị trí từ `lo` trở sang phải cũng quá cao. Khi đó giảm `hi`.

Khi tổng khớp, cặp giá trị đã xác định ở cả hai đầu. Một giá trị trái giữ nguyên đòi đúng giá trị phải vừa thấy, nên các bản sao chỉ tạo lại cùng một bộ. Dịch cả hai đầu vào trong rồi bỏ các bản sao. Bỏ trùng cho `i` trong vòng ngoài. Với `j`, chỉ so với phần tử trước khi `j > i+1`, vì ngay bên phải neo thứ nhất vẫn có thể là bản sao cần thiết.

Sau khi sắp xếp, có O(n²) cặp neo và O(n) bước con trỏ trên mỗi cặp, tức O(n³) thời gian. Hai con trỏ và chỉ số neo dùng O(1) trạng thái. Các bản ở đây còn giữ bản sao O(n) để đầu vào của người gọi giữ nguyên, cùng bộ nhớ sắp xếp tùy thư viện và vùng trả kết quả.

Mình đếm số lần so tổng trên dãy từ −50 đến 49, với đích 47. Vét cạn xét 3.921.225 bộ chỉ số, hai con trỏ xét 138.653 tổng, và hai bản trả cùng 19.136 bộ giá trị. Các số đo chỉ tính lần so tổng trong vòng lặp, chưa tính sắp xếp hoặc cấp phát.

## Ví dụ chạy được

Bảy ca kiểm bộ trùng, mảng thiếu phần tử, các giá trị biên triệt tiêu hợp lệ và hai phía tràn 32 bit. Với bốn số `1.000.000.000`, đáp án cho đích `−294.967.296` là rỗng. Cộng bằng `int` của Java sẽ quấn 4.000.000.000 về đúng giá trị sai đó.

```typescript
import assert from "node:assert/strict";

type Quad = [number, number, number, number];

function brute(nums: number[], target: number): Quad[] {
  const a = [...nums].sort((x, y) => x - y);
  const distinct = new Map<string, Quad>();
  for (let i = 0; i < a.length - 3; i++) {
    for (let j = i + 1; j < a.length - 2; j++) {
      for (let lo = j + 1; lo < a.length - 1; lo++) {
        for (let hi = lo + 1; hi < a.length; hi++) {
          const q: Quad = [a[i], a[j], a[lo], a[hi]];
          if (q[0] + q[1] + q[2] + q[3] === target) distinct.set(q.join(","), q);
        }
      }
    }
  }
  return [...distinct.values()];
}

function fourSum(nums: number[], target: number): Quad[] {
  const a = [...nums].sort((x, y) => x - y);
  const out: Quad[] = [];
  for (let i = 0; i < a.length - 3; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue;
    for (let j = i + 1; j < a.length - 2; j++) {
      if (j > i + 1 && a[j] === a[j - 1]) continue;
      let lo = j + 1;
      let hi = a.length - 1;
      while (lo < hi) {
        const sum = a[i] + a[j] + a[lo] + a[hi];
        if (sum < target) lo++;
        else if (sum > target) hi--;
        else {
          out.push([a[i], a[j], a[lo], a[hi]]);
          lo++;
          hi--;
          while (lo < hi && a[lo] === a[lo - 1]) lo++;
          while (lo < hi && a[hi] === a[hi + 1]) hi--;
        }
      }
    }
  }
  return out;
}

const tests: [number[], number, Quad[]][] = [
        [[3, 0, 1, -1, 2, -2], 2, [[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]]],
        [[1, 1, 1, 1, 1], 4, [[1, 1, 1, 1]]],
        [[1, 2, 3], 6, []],
        [[1000000000, 1000000000, 1000000000, 1000000000], -294967296, []],
        [[-1000000000, -1000000000, -1000000000, -1000000000], 294967296, []],
        [[-1000000000, 1000000000, -1000000000, 1000000000], 0, [[-1000000000, -1000000000, 1000000000, 1000000000]]],
        [[1, 1, 2, 2, 3, 3], 8, [[1, 1, 3, 3], [1, 2, 2, 3]]],
    ];
const canonical = (rows: Quad[]) => rows.map(q => q.join(",")).sort();
for (const [nums, target, expected] of tests) {
  assert.deepEqual(canonical(brute(nums, target)), canonical(expected));
  assert.deepEqual(canonical(fourSum(nums, target)), canonical(expected));
}
console.log(`${tests.length}/${tests.length} ca đúng`);
```
```python
from itertools import combinations


def brute(nums, target):
    return {q for q in combinations(sorted(nums), 4) if sum(q) == target}


def four_sum(nums, target):
    a = sorted(nums)
    out = []
    for i in range(len(a) - 3):
        if i > 0 and a[i] == a[i - 1]:
            continue
        for j in range(i + 1, len(a) - 2):
            if j > i + 1 and a[j] == a[j - 1]:
                continue
            lo, hi = j + 1, len(a) - 1
            while lo < hi:
                total = a[i] + a[j] + a[lo] + a[hi]
                if total < target:
                    lo += 1
                elif total > target:
                    hi -= 1
                else:
                    out.append((a[i], a[j], a[lo], a[hi]))
                    lo += 1
                    hi -= 1
                    while lo < hi and a[lo] == a[lo - 1]:
                        lo += 1
                    while lo < hi and a[hi] == a[hi + 1]:
                        hi -= 1
    return out


if __name__ == "__main__":
    tests = [
        [[3, 0, 1, -1, 2, -2], 2, [[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]]],
        [[1, 1, 1, 1, 1], 4, [[1, 1, 1, 1]]],
        [[1, 2, 3], 6, []],
        [[1000000000, 1000000000, 1000000000, 1000000000], -294967296, []],
        [[-1000000000, -1000000000, -1000000000, -1000000000], 294967296, []],
        [[-1000000000, 1000000000, -1000000000, 1000000000], 0, [[-1000000000, -1000000000, 1000000000, 1000000000]]],
        [[1, 1, 2, 2, 3, 3], 8, [[1, 1, 3, 3], [1, 2, 2, 3]]],
    ]
    for nums, target, expected in tests:
        expected = sorted(map(tuple, expected))
        assert sorted(brute(nums, target)) == expected
        assert sorted(four_sum(nums, target)) == expected
    print(f"{len(tests)}/{len(tests)} ca đúng")
```
```go
package main

import (
	"fmt"
	"slices"
)

func brute(nums []int, target int) [][4]int {
	a := slices.Clone(nums)
	slices.Sort(a)
	distinct := make(map[[4]int]struct{})
	for i := 0; i < len(a)-3; i++ {
		for j := i + 1; j < len(a)-2; j++ {
			for lo := j + 1; lo < len(a)-1; lo++ {
				for hi := lo + 1; hi < len(a); hi++ {
					sum := int64(a[i]) + int64(a[j]) + int64(a[lo]) + int64(a[hi])
					if sum == int64(target) {
						distinct[[4]int{a[i], a[j], a[lo], a[hi]}] = struct{}{}
					}
				}
			}
		}
	}
	out := make([][4]int, 0, len(distinct))
	for q := range distinct {
		out = append(out, q)
	}
	return out
}

func fourSum(nums []int, target int) [][4]int {
	a := slices.Clone(nums)
	slices.Sort(a)
	out := make([][4]int, 0)
	for i := 0; i < len(a)-3; i++ {
		if i > 0 && a[i] == a[i-1] {
			continue
		}
		for j := i + 1; j < len(a)-2; j++ {
			if j > i+1 && a[j] == a[j-1] {
				continue
			}
			lo, hi := j+1, len(a)-1
			for lo < hi {
				sum := int64(a[i]) + int64(a[j]) + int64(a[lo]) + int64(a[hi])
				if sum < int64(target) {
					lo++
				} else if sum > int64(target) {
					hi--
				} else {
					out = append(out, [4]int{a[i], a[j], a[lo], a[hi]})
					lo++
					hi--
					for lo < hi && a[lo] == a[lo-1] {
						lo++
					}
					for lo < hi && a[hi] == a[hi+1] {
						hi--
					}
				}
			}
		}
	}
	return out
}

func same(got, expected [][4]int) bool {
	if len(got) != len(expected) {
		return false
	}
	seen := make(map[[4]int]bool, len(got))
	for _, q := range got {
		seen[q] = true
	}
	for _, q := range expected {
		if !seen[q] {
			return false
		}
	}
	return true
}

func main() {
	tests := []struct {
		nums     []int
		target   int
		expected [][4]int
	}{
		{[]int{3, 0, 1, -1, 2, -2}, 2, [][4]int{{-2, -1, 2, 3}, {-2, 0, 1, 3}, {-1, 0, 1, 2}}},
		{[]int{1, 1, 1, 1, 1}, 4, [][4]int{{1, 1, 1, 1}}},
		{[]int{1, 2, 3}, 6, [][4]int{}},
		{[]int{1000000000, 1000000000, 1000000000, 1000000000}, -294967296, [][4]int{}},
		{[]int{-1000000000, -1000000000, -1000000000, -1000000000}, 294967296, [][4]int{}},
		{[]int{-1000000000, 1000000000, -1000000000, 1000000000}, 0, [][4]int{{-1000000000, -1000000000, 1000000000, 1000000000}}},
		{[]int{1, 1, 2, 2, 3, 3}, 8, [][4]int{{1, 1, 3, 3}, {1, 2, 2, 3}}},
	}
	for _, t := range tests {
		if !same(brute(t.nums, t.target), t.expected) || !same(fourSum(t.nums, t.target), t.expected) {
			panic(fmt.Sprintf("failed: %v", t))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(tests), len(tests))
}
```
```java
import java.util.*;

class Quadruplets {
    static List<List<Integer>> brute(int[] nums, int target) {
        int[] a = nums.clone();
        Arrays.sort(a);
        var distinct = new HashSet<List<Integer>>();
        for (int i = 0; i < a.length - 3; i++)
            for (int j = i + 1; j < a.length - 2; j++)
                for (int lo = j + 1; lo < a.length - 1; lo++)
                    for (int hi = lo + 1; hi < a.length; hi++)
                        if ((long) a[i] + a[j] + a[lo] + a[hi] == target)
                            distinct.add(List.of(a[i], a[j], a[lo], a[hi]));
        return new ArrayList<>(distinct);
    }

    static List<List<Integer>> fourSum(int[] nums, int target) {
        int[] a = nums.clone();
        Arrays.sort(a);
        var out = new ArrayList<List<Integer>>();
        for (int i = 0; i < a.length - 3; i++) {
            if (i > 0 && a[i] == a[i - 1]) continue;
            for (int j = i + 1; j < a.length - 2; j++) {
                if (j > i + 1 && a[j] == a[j - 1]) continue;
                int lo = j + 1, hi = a.length - 1;
                while (lo < hi) {
                    long sum = (long) a[i] + a[j] + a[lo] + a[hi];
                    if (sum < target) lo++;
                    else if (sum > target) hi--;
                    else {
                        out.add(List.of(a[i], a[j], a[lo], a[hi]));
                        lo++;
                        hi--;
                        while (lo < hi && a[lo] == a[lo - 1]) lo++;
                        while (lo < hi && a[hi] == a[hi + 1]) hi--;
                    }
                }
            }
        }
        return out;
    }

    record Test(int[] nums, int target, List<List<Integer>> expected) {}

    static boolean same(List<List<Integer>> got, List<List<Integer>> expected) {
        return got.size() == expected.size() && new HashSet<>(got).containsAll(expected);
    }

    public static void main(String[] args) {
        Test[] tests = {
            new Test(new int[]{3, 0, 1, -1, 2, -2}, 2, List.of(List.of(-2, -1, 2, 3), List.of(-2, 0, 1, 3), List.of(-1, 0, 1, 2))),
            new Test(new int[]{1, 1, 1, 1, 1}, 4, List.of(List.of(1, 1, 1, 1))),
            new Test(new int[]{1, 2, 3}, 6, List.of()),
            new Test(new int[]{1000000000, 1000000000, 1000000000, 1000000000}, -294967296, List.of()),
            new Test(new int[]{-1000000000, -1000000000, -1000000000, -1000000000}, 294967296, List.of()),
            new Test(new int[]{-1000000000, 1000000000, -1000000000, 1000000000}, 0, List.of(List.of(-1000000000, -1000000000, 1000000000, 1000000000))),
            new Test(new int[]{1, 1, 2, 2, 3, 3}, 8, List.of(List.of(1, 1, 3, 3), List.of(1, 2, 2, 3))),
        };
        for (Test t : tests) {
            if (!same(brute(t.nums(), t.target()), t.expected()) ||
                !same(fourSum(t.nums(), t.target()), t.expected())) throw new AssertionError();
        }
        System.out.printf("%d/%d ca đúng%n", tests.length, tests.length);
    }
}
```
```javascript
import assert from "node:assert/strict";


function brute(nums, target) {
  const a = [...nums].sort((x, y) => x - y);
  const distinct = new Map();
  for (let i = 0; i < a.length - 3; i++) {
    for (let j = i + 1; j < a.length - 2; j++) {
      for (let lo = j + 1; lo < a.length - 1; lo++) {
        for (let hi = lo + 1; hi < a.length; hi++) {
          const q = [a[i], a[j], a[lo], a[hi]];
          if (q[0] + q[1] + q[2] + q[3] === target) distinct.set(q.join(","), q);
        }
      }
    }
  }
  return [...distinct.values()];
}

function fourSum(nums, target) {
  const a = [...nums].sort((x, y) => x - y);
  const out = [];
  for (let i = 0; i < a.length - 3; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue;
    for (let j = i + 1; j < a.length - 2; j++) {
      if (j > i + 1 && a[j] === a[j - 1]) continue;
      let lo = j + 1;
      let hi = a.length - 1;
      while (lo < hi) {
        const sum = a[i] + a[j] + a[lo] + a[hi];
        if (sum < target) lo++;
        else if (sum > target) hi--;
        else {
          out.push([a[i], a[j], a[lo], a[hi]]);
          lo++;
          hi--;
          while (lo < hi && a[lo] === a[lo - 1]) lo++;
          while (lo < hi && a[hi] === a[hi + 1]) hi--;
        }
      }
    }
  }
  return out;
}

const tests = [
        [[3, 0, 1, -1, 2, -2], 2, [[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]]],
        [[1, 1, 1, 1, 1], 4, [[1, 1, 1, 1]]],
        [[1, 2, 3], 6, []],
        [[1000000000, 1000000000, 1000000000, 1000000000], -294967296, []],
        [[-1000000000, -1000000000, -1000000000, -1000000000], 294967296, []],
        [[-1000000000, 1000000000, -1000000000, 1000000000], 0, [[-1000000000, -1000000000, 1000000000, 1000000000]]],
        [[1, 1, 2, 2, 3, 3], 8, [[1, 1, 3, 3], [1, 2, 2, 3]]],
    ];
const canonical = (rows) => rows.map(q => q.join(",")).sort();
for (const [nums, target, expected] of tests) {
  assert.deepEqual(canonical(brute(nums, target)), canonical(expected));
  assert.deepEqual(canonical(fourSum(nums, target)), canonical(expected));
}
console.log(`${tests.length}/${tests.length} ca đúng`);
```
```php
<?php

function brute(array $a, int $target): array {
    sort($a, SORT_NUMERIC);
    $n = count($a);
    $distinct = [];
    for ($i = 0; $i < $n - 3; $i++) {
        for ($j = $i + 1; $j < $n - 2; $j++) {
            for ($lo = $j + 1; $lo < $n - 1; $lo++) {
                for ($hi = $lo + 1; $hi < $n; $hi++) {
                    $q = [$a[$i], $a[$j], $a[$lo], $a[$hi]];
                    if (array_sum($q) === $target) $distinct[implode(',', $q)] = $q;
                }
            }
        }
    }
    return array_values($distinct);
}

function fourSum(array $a, int $target): array {
    sort($a, SORT_NUMERIC);
    $n = count($a);
    $out = [];
    for ($i = 0; $i < $n - 3; $i++) {
        if ($i > 0 && $a[$i] === $a[$i - 1]) continue;
        for ($j = $i + 1; $j < $n - 2; $j++) {
            if ($j > $i + 1 && $a[$j] === $a[$j - 1]) continue;
            $lo = $j + 1;
            $hi = $n - 1;
            while ($lo < $hi) {
                $sum = $a[$i] + $a[$j] + $a[$lo] + $a[$hi];
                if ($sum < $target) $lo++;
                elseif ($sum > $target) $hi--;
                else {
                    $out[] = [$a[$i], $a[$j], $a[$lo], $a[$hi]];
                    $lo++;
                    $hi--;
                    while ($lo < $hi && $a[$lo] === $a[$lo - 1]) $lo++;
                    while ($lo < $hi && $a[$hi] === $a[$hi + 1]) $hi--;
                }
            }
        }
    }
    return $out;
}

if (PHP_INT_SIZE < 8) throw new RuntimeException("Run this example with 64-bit PHP.");
$tests = [
        [[3, 0, 1, -1, 2, -2], 2, [[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]]],
        [[1, 1, 1, 1, 1], 4, [[1, 1, 1, 1]]],
        [[1, 2, 3], 6, []],
        [[1000000000, 1000000000, 1000000000, 1000000000], -294967296, []],
        [[-1000000000, -1000000000, -1000000000, -1000000000], 294967296, []],
        [[-1000000000, 1000000000, -1000000000, 1000000000], 0, [[-1000000000, -1000000000, 1000000000, 1000000000]]],
        [[1, 1, 2, 2, 3, 3], 8, [[1, 1, 3, 3], [1, 2, 2, 3]]],
    ];
foreach ($tests as [$nums, $target, $expected]) {
    $first = brute($nums, $target);
    $second = fourSum($nums, $target);
    sort($first);
    sort($second);
    sort($expected);
    if ($first !== $expected || $second !== $expected) throw new RuntimeException("failed");
}
printf("%d/%d ca đúng\n", count($tests), count($tests));
```
```rust
use std::collections::HashSet;

fn sum(a: &[i32], i: usize, j: usize, lo: usize, hi: usize) -> i64 {
    i64::from(a[i]) + i64::from(a[j]) + i64::from(a[lo]) + i64::from(a[hi])
}

fn brute(nums: &[i32], target: i32) -> Vec<[i32; 4]> {
    let mut a = nums.to_vec();
    a.sort_unstable();
    let mut distinct = HashSet::new();
    for i in 0..a.len() {
        for j in i + 1..a.len() {
            for lo in j + 1..a.len() {
                for hi in lo + 1..a.len() {
                    if sum(&a, i, j, lo, hi) == i64::from(target) {
                        distinct.insert([a[i], a[j], a[lo], a[hi]]);
                    }
                }
            }
        }
    }
    distinct.into_iter().collect()
}

fn four_sum(nums: &[i32], target: i32) -> Vec<[i32; 4]> {
    let mut a = nums.to_vec();
    a.sort_unstable();
    let mut out = Vec::new();
    for i in 0..a.len().saturating_sub(3) {
        if i > 0 && a[i] == a[i - 1] {
            continue;
        }
        for j in i + 1..a.len().saturating_sub(2) {
            if j > i + 1 && a[j] == a[j - 1] {
                continue;
            }
            let (mut lo, mut hi) = (j + 1, a.len() - 1);
            while lo < hi {
                let total = sum(&a, i, j, lo, hi);
                if total < i64::from(target) {
                    lo += 1;
                } else if total > i64::from(target) {
                    hi -= 1;
                } else {
                    out.push([a[i], a[j], a[lo], a[hi]]);
                    lo += 1;
                    hi -= 1;
                    while lo < hi && a[lo] == a[lo - 1] {
                        lo += 1;
                    }
                    while lo < hi && a[hi] == a[hi + 1] {
                        hi -= 1;
                    }
                }
            }
        }
    }
    out
}

fn main() {
    let tests: [(&[i32], i32, &[[i32; 4]]); 7] = [
        (
            &[3, 0, 1, -1, 2, -2],
            2,
            &[[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]],
        ),
        (&[1, 1, 1, 1, 1], 4, &[[1, 1, 1, 1]]),
        (&[1, 2, 3], 6, &[]),
        (
            &[1000000000, 1000000000, 1000000000, 1000000000],
            -294967296,
            &[],
        ),
        (
            &[-1000000000, -1000000000, -1000000000, -1000000000],
            294967296,
            &[],
        ),
        (
            &[-1000000000, 1000000000, -1000000000, 1000000000],
            0,
            &[[-1000000000, -1000000000, 1000000000, 1000000000]],
        ),
        (&[1, 1, 2, 2, 3, 3], 8, &[[1, 1, 3, 3], [1, 2, 2, 3]]),
    ];
    for (nums, target, expected) in tests {
        let mut first = brute(nums, target);
        let mut second = four_sum(nums, target);
        let mut expected = expected.to_vec();
        first.sort_unstable();
        second.sort_unstable();
        expected.sort_unstable();
        assert_eq!(first, expected);
        assert_eq!(second, expected);
    }
    println!("{0}/{0} ca đúng", tests.len());
}
```

[TypeScript](../code/neetcode-4sum/quadruplets.ts) · [Python](../code/neetcode-4sum/quadruplets.py) · [Go](../code/neetcode-4sum/quadruplets.go) · [Java](../code/neetcode-4sum/quadruplets.java) · [JavaScript](../code/neetcode-4sum/quadruplets.js) · [PHP](../code/neetcode-4sum/quadruplets.php) · [Rust](../code/neetcode-4sum/quadruplets.rs)

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Java cần `(long) a[i] + a[j] + a[lo] + a[hi]`. Gán một biểu thức cộng toàn `int` vào biến `long` vẫn mở rộng sau khi tổng đã bị tràn.
- Go dùng `int64`, Rust dùng `i64`. Bản PHP kiểm tra môi trường 64 bit vì miền của `int` phụ thuộc nền tảng. JavaScript và TypeScript dùng Number đủ chính xác trong miền tổng này, với hàm so sánh số khi sắp xếp.
- Bỏ lặp `j` từ `j=i+1` sẽ loại nhầm hai neo có giá trị bằng nhau. Ca năm số 1, đích 4 phải trả đúng một bộ.
- Dấu của `target` và của các neo đều có thể âm hoặc dương. Một điều kiện dừng chỉ dựa vào neo dương của 3Sum tổng 0 không áp dụng trực tiếp.

## Câu hỏi tự kiểm tra

> [!question]- Tại sao khi tổng quá nhỏ có thể bỏ lo?
> Với lo cố định, hi đang chọn giá trị lớn nhất còn lại. Mọi hi nhỏ hơn chỉ làm tổng giảm hoặc giữ nguyên.

> [!question]- Vì sao cần mở rộng kiểu trước phép cộng?
> Kiểu toán hạng quyết định phép cộng. Kiểu biến nhận không khôi phục phần giá trị đã bị tràn.

## Tham khảo

- Ràng buộc của bộ bốn. [LeetCode 18](https://leetcode.com/problems/4sum/)
- Quy tắc cộng số nguyên. [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2) · [PHP Integer Types](https://www.php.net/manual/en/language.types.integer.php)
