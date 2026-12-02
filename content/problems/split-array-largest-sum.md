---
title: "Split Array Largest Sum"
description: "Chia mảng thành đúng k đoạn, từ thử điểm cắt và quy hoạch động tới chia đôi giới hạn tổng đoạn."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search, dynamic-programming, greedy]
type: problem
level: advanced
draft: false
lc: 410
sources:
  - https://leetcode.com/problems/split-array-largest-sum/
  - https://docs.python.org/3/library/itertools.html#itertools.accumulate
  - https://www.php.net/manual/en/function.intdiv.php
  - https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-math.floor
---

> [!tldr] Đọc nhanh
> - Vét cạn chọn `k − 1` chỗ cắt. Quy hoạch động lưu giá trị tốt nhất cho từng cặp số đoạn và độ dài tiền tố.
> - Khi cố định trần tổng đoạn, quét tham lam cho số đoạn ít nhất. Nhờ mọi phần tử không âm, có thể tách tiếp đến đúng `k` đoạn.
> - Trần lớn hơn giữ được cách chia cũ. Tìm trần khả thi nhỏ nhất bằng chia đôi.

> [!info] Bối cảnh
> Bài LeetCode 410 thuộc [[posts/2026-11-23-neetcode-binary-search-answer|ga SRCH-02: Tìm kiếm nhị phân trên đáp án]] trên tuyến NeetCode: Tìm kiếm và heap. Mình nối tiếp phép kiểm tra tải của [[problems/capacity-to-ship-packages-within-d-days|Capacity To Ship Packages Within D Days]] và giải thích điều kiện mới là phải có đúng số đoạn.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Đoạn con** lấy các phần tử liền nhau theo thứ tự ban đầu.
> - **Trần** là tổng lớn nhất mình cho phép trong bất kỳ đoạn nào.
> - **Tổng tiền tố** gom tổng của từng tiền tố để tính tổng đoạn bất kỳ bằng hiệu hai giá trị. Xem [[concepts/prefix-sum|Prefix Sum]].
> - **Trạng thái DP** tóm tắt một bài toán nhỏ có thể dùng lại. Xem [[concepts/dp-state|DP State]].

## Hình dung trước: chia việc trên băng chuyền

Năm công đoạn tốn `[7, 0, 4, 5, 2]` phút theo thứ tự và cần giao cho bốn nhóm. Một nhóm chỉ nhận các công đoạn liên tiếp. Trần 7 phút cho phép quét ra ba nhóm `[7, 0]`, `[4]` và `[5, 2]`. Tách công đoạn 0 phút sang nhóm riêng là đủ bốn nhóm. Riêng công đoạn đầu đã tốn 7 phút nên không thể chọn trần nhỏ hơn.

| Đời thường | Khái niệm |
|---|---|
| Một nhóm nhận dãy công đoạn liền nhau | Một đoạn con không rỗng |
| Mốc thời gian nhóm nặng nhất | Tổng lớn nhất trong các đoạn |
| Thêm nhóm bằng cách tách việc đã giao | Từ tối đa `k` đến đúng `k` mà vẫn giữ trần |

```mermaid
flowchart TB
  A["Thử trần 7"] --> B["Quét ra ba đoạn<br/>[7, 0], [4], [5, 2]"]
  B --> C["Tách [7, 0]<br/>thành [7] và [0]"]
  C --> D["Đủ đúng bốn đoạn"]
```

## Vấn đề: giảm tổng đoạn lớn nhất

Mảng `nums` có `n` phần tử với `1 ≤ n ≤ 1.000` và `0 ≤ nums[i] ≤ 10⁶`. Chia mảng thành đúng `k` đoạn liên tiếp, không rỗng, với `1 ≤ k ≤ min(50, n)`. Tính tổng từng đoạn rồi lấy tổng lớn nhất. Trả về giá trị nhỏ nhất của đại lượng đó qua tất cả cách chia. Ví dụ `[1, 2, 6, 1]` với `k = 2` có đáp án 7 nhờ cách chia `[1, 2]` và `[6, 1]`. Hai chỗ cắt còn lại cho đoạn lớn nhất lần lượt là 9 và 9. [Đề gốc](https://leetcode.com/problems/split-array-largest-sum/)

## Cơ chế

### Vét cạn các vị trí cắt

Với `g` đoạn còn lại và vị trí đầu `start`, thử điểm kết thúc `end` của đoạn đầu từ `start + 1` tới `n − g + 1`. Phép thử để lại ít nhất `g − 1` phần tử cho các đoạn sau. Chi phí của lựa chọn này là giá trị lớn hơn giữa tổng đoạn đầu và lời giải tốt nhất của phần đuôi. Khi chỉ còn một đoạn, trả tổng phần còn lại. Dùng bảng tiền tố để lấy mỗi tổng đoạn trong O(1).

Có `C(n − 1, k − 1)` cách chọn đủ các chỗ cắt. Ở độ sâu `j`, đã chọn `j` chỗ cắt từ `n − k + j` vị trí mà vẫn để đủ phần tử, nên toàn cây gọi có `C(n, k − 1)` nút. Tính cả tiền tố, thời gian O(n + C(n, k − 1)) và bộ nhớ phụ O(n) cho tiền tố và ngăn xếp tối đa `k` khung.

### Quy hoạch động trên tiền tố

`dp[g][end]` là tổng đoạn lớn nhất nhỏ nhất khi chia `end` phần tử đầu thành đúng `g` đoạn. Hàng `g = 1` chính là mảng tổng tiền tố. Với `g ≥ 2`, thử điểm `cut` sau `g − 1` đoạn đầu, từ `g − 1` đến `end − 1`.

```text
dp[g][end] = min over cut of max(dp[g-1][cut], prefix[end] - prefix[cut])
```

Nếu chỗ cắt đã cố định, dùng lời giải tốt nhất của tiền tố chỉ có thể giảm hoặc giữ nguyên kết quả sau phép `max`. Lấy giá trị nhỏ nhất qua mọi chỗ cắt cho lời giải của trạng thái. Mỗi trạng thái đọc hàng trước, nên chỉ cần hai hàng ngoài mảng tiền tố. Thời gian O(k n²), bộ nhớ phụ O(n). Nếu cần trả cả chỗ cắt, phải giữ thêm thông tin truy vết.

### Chia đôi trần và quét tham lam

Đặt `M = max(nums)` và `S = sum(nums)`. Cả hai cận đều hợp lệ cho khoảng đáp án `[M, S]` vì tổng của đoạn chứa phần tử lớn nhất ít nhất là `M`. Trần `S` dùng được với mọi cách cắt.

Với trần `T ≥ M`, thêm phần tử vào đoạn hiện tại tới khi phần tử tiếp theo làm tổng vượt `T`. Mở đoạn mới ở phần tử đó. Sau cùng số đoạn, cách lấy dài nhất đi ít nhất xa bằng mọi cách chia hợp lệ khác. Nếu cách khác bắt đầu đoạn kế tiếp sớm hơn, phần đuôi của đoạn đó từ vị trí tham lam trở đi có tổng không lớn hơn cả đoạn vì các phần tử đều không âm. Cách tham lam vì thế đi ít nhất tới cùng điểm. Xem [[concepts/greedy-choice|lựa chọn tham lam]].

Nếu quét cần quá `k` đoạn, trần không đủ. Nếu nó chỉ cần `g ≤ k` đoạn, còn `n − g` chỗ cắt bên trong. Có thể thêm `k − g` chỗ cắt vì `k ≤ n`. Mỗi đoạn con có tổng không lớn hơn đoạn trước khi tách, nên vẫn giữ trần. Phép thử `g ≤ k` vì thế tương đương có cách chia thành **đúng** `k` đoạn.

Cách chia hợp lệ ở `T` cũng hợp lệ ở mọi trần lớn hơn. Chia đôi lấy giá trị đúng đầu tiên. Nếu `mid` hợp lệ, gán `hi = mid`. Nếu không, gán `lo = mid + 1`. Tính cả lượt quét tìm cận, thời gian O(n × (1 + log(S − M + 1))) và bộ nhớ phụ O(1).

Với 120 phần tử đều bằng 1.000.000 và `k = 10`, bản Python cho đáp án 12.000.000. Bản DP xét 60.060 điểm cắt trong các trạng thái. Bản chia đôi thử 27 trần và đọc tổng cộng 3.065 phần tử trong các lượt kiểm tra. Hai bộ đếm đo lượng việc của hai phép thử, chưa tính lượt dựng tiền tố hoặc tìm cận.

## Ví dụ chạy được

Bảy file đối chiếu cả ba cách trên tám ca nhỏ, gồm mảng toàn 0 và ca phải tách thêm đoạn để đạt đúng `k`. Ca thứ chín chạy riêng chia đôi với 1.000 phần tử bằng 1.000.000 và `k = 50`, trả 20.000.000.

[TypeScript](../code/neetcode-split-array-largest-sum/solution.ts) · [Python](../code/neetcode-split-array-largest-sum/solution.py) · [Go](../code/neetcode-split-array-largest-sum/solution.go) · [Java](../code/neetcode-split-array-largest-sum/solution.java) · [JavaScript](../code/neetcode-split-array-largest-sum/solution.js) · [PHP](../code/neetcode-split-array-largest-sum/solution.php) · [Rust](../code/neetcode-split-array-largest-sum/solution.rs)

```ts
import { strictEqual } from "node:assert";

function prefixSums(nums: number[]): number[] {
  const prefix = [0];
  for (const value of nums) prefix.push(prefix[prefix.length - 1] + value);
  return prefix;
}

function splitBrute(nums: number[], k: number): number {
  const n = nums.length;
  const prefix = prefixSums(nums);
  function solve(start: number, groups: number): number {
    if (groups === 1) return prefix[n] - prefix[start];
    let best = Infinity;
    for (let end = start + 1; end <= n - groups + 1; end++) {
      const head = prefix[end] - prefix[start];
      best = Math.min(best, Math.max(head, solve(end, groups - 1)));
    }
    return best;
  }
  return solve(0, k);
}

function splitDp(nums: number[], k: number): number {
  const n = nums.length;
  const prefix = prefixSums(nums);
  let previous = prefix;
  for (let groups = 2; groups <= k; groups++) {
    const current = Array(n + 1).fill(Infinity);
    for (let end = groups; end <= n; end++) {
      for (let cut = groups - 1; cut < end; cut++) {
        const last = prefix[end] - prefix[cut];
        current[end] = Math.min(current[end], Math.max(previous[cut], last));
      }
    }
    previous = current;
  }
  return previous[n];
}

function fits(nums: number[], k: number, limit: number): boolean {
  let groups = 1;
  let sum = 0;
  for (const value of nums) {
    if (sum + value > limit) {
      if (++groups > k) return false;
      sum = 0;
    }
    sum += value;
  }
  return true;
}

function splitArray(nums: number[], k: number): number {
  let lo = 0;
  let hi = 0;
  for (const value of nums) {
    lo = Math.max(lo, value);
    hi += value;
  }
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (fits(nums, k, mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const cases: [number[], number, number][] = [
  [[7, 0, 4, 5, 2], 4, 7], [[8, 2, 5, 3], 2, 10], [[0, 0, 0], 3, 0],
  [[7], 1, 7], [[1, 2, 6, 1], 2, 7], [[5, 1, 0, 4, 2], 1, 12],
  [[5, 1, 0, 4, 2], 5, 5], [[2, 2, 2, 2, 2], 2, 6],
];
for (const [nums, k, expected] of cases) {
  strictEqual(splitBrute(nums, k), expected);
  strictEqual(splitDp(nums, k), expected);
  strictEqual(splitArray(nums, k), expected);
}
strictEqual(splitArray(Array(1000).fill(1_000_000), 50), 20_000_000);
const count = cases.length + 1;
console.log(count + "/" + count + " ca đúng");
```
```py
from itertools import accumulate


def split_brute(nums, k):
    n = len(nums)
    prefix = list(accumulate(nums, initial=0))

    def solve(start, groups):
        if groups == 1:
            return prefix[n] - prefix[start]
        best = float("inf")
        for end in range(start + 1, n - groups + 2):
            head = prefix[end] - prefix[start]
            best = min(best, max(head, solve(end, groups - 1)))
        return best

    return solve(0, k)


def split_dp(nums, k):
    n = len(nums)
    prefix = list(accumulate(nums, initial=0))
    previous = prefix
    for groups in range(2, k + 1):
        current = [float("inf")] * (n + 1)
        for end in range(groups, n + 1):
            for cut in range(groups - 1, end):
                last = prefix[end] - prefix[cut]
                current[end] = min(current[end], max(previous[cut], last))
        previous = current
    return previous[n]


def fits(nums, k, limit):
    groups, total = 1, 0
    for value in nums:
        if total + value > limit:
            groups += 1
            if groups > k:
                return False
            total = 0
        total += value
    return True


def split_array(nums, k):
    lo, hi = max(nums), sum(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if fits(nums, k, mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


cases = [
    ([7, 0, 4, 5, 2], 4, 7), ([8, 2, 5, 3], 2, 10), ([0, 0, 0], 3, 0),
    ([7], 1, 7), ([1, 2, 6, 1], 2, 7), ([5, 1, 0, 4, 2], 1, 12),
    ([5, 1, 0, 4, 2], 5, 5), ([2, 2, 2, 2, 2], 2, 6),
]
for nums, k, expected in cases:
    assert split_brute(nums, k) == split_dp(nums, k) == split_array(nums, k) == expected
assert split_array([1_000_000] * 1000, 50) == 20_000_000
count = len(cases) + 1
print(f"{count}/{count} ca đúng")
```
```go
package main

import (
	"fmt"
	"math"
)

func prefixSums(nums []int) []int {
	prefix := make([]int, len(nums)+1)
	for i, value := range nums {
		prefix[i+1] = prefix[i] + value
	}
	return prefix
}

func splitBrute(nums []int, k int) int {
	n := len(nums)
	prefix := prefixSums(nums)
	var solve func(start, groups int) int
	solve = func(start, groups int) int {
		if groups == 1 {
			return prefix[n] - prefix[start]
		}
		best := math.MaxInt
		for end := start + 1; end <= n-groups+1; end++ {
			head := prefix[end] - prefix[start]
			best = min(best, max(head, solve(end, groups-1)))
		}
		return best
	}
	return solve(0, k)
}

func splitDp(nums []int, k int) int {
	n := len(nums)
	prefix := prefixSums(nums)
	previous := prefix
	for groups := 2; groups <= k; groups++ {
		current := make([]int, n+1)
		for end := groups; end <= n; end++ {
			current[end] = math.MaxInt
			for cut := groups - 1; cut < end; cut++ {
				last := prefix[end] - prefix[cut]
				current[end] = min(current[end], max(previous[cut], last))
			}
		}
		previous = current
	}
	return previous[n]
}

func fits(nums []int, k, limit int) bool {
	groups, sum := 1, 0
	for _, value := range nums {
		if sum+value > limit {
			groups++
			if groups > k {
				return false
			}
			sum = 0
		}
		sum += value
	}
	return true
}

func splitArray(nums []int, k int) int {
	lo, hi := 0, 0
	for _, value := range nums {
		lo = max(lo, value)
		hi += value
	}
	for lo < hi {
		mid := lo + (hi-lo)/2
		if fits(nums, k, mid) {
			hi = mid
		} else {
			lo = mid + 1
		}
	}
	return lo
}

func main() {
	cases := []struct {
		nums     []int
		k        int
		expected int
	}{
		{[]int{7, 0, 4, 5, 2}, 4, 7}, {[]int{8, 2, 5, 3}, 2, 10}, {[]int{0, 0, 0}, 3, 0},
		{[]int{7}, 1, 7}, {[]int{1, 2, 6, 1}, 2, 7}, {[]int{5, 1, 0, 4, 2}, 1, 12},
		{[]int{5, 1, 0, 4, 2}, 5, 5}, {[]int{2, 2, 2, 2, 2}, 2, 6},
	}
	for _, test := range cases {
		if splitBrute(test.nums, test.k) != test.expected ||
			splitDp(test.nums, test.k) != test.expected ||
			splitArray(test.nums, test.k) != test.expected {
			panic(fmt.Sprintf("%+v", test))
		}
	}
	large := make([]int, 1000)
	for i := range large {
		large[i] = 1_000_000
	}
	if splitArray(large, 50) != 20_000_000 {
		panic("wrong maximum-length split")
	}
	count := len(cases) + 1
	fmt.Printf("%d/%d ca đúng\n", count, count)
}
```
```java
import java.util.Arrays;

class Main {
    static int[] prefixSums(int[] nums) {
        int[] prefix = new int[nums.length + 1];
        for (int i = 0; i < nums.length; i++) {
            prefix[i + 1] = prefix[i] + nums[i];
        }
        return prefix;
    }

    static int splitBrute(int[] nums, int k) {
        return firstCut(prefixSums(nums), 0, k);
    }

    static int firstCut(int[] prefix, int start, int groups) {
        int n = prefix.length - 1;
        if (groups == 1) {
            return prefix[n] - prefix[start];
        }
        int best = Integer.MAX_VALUE;
        for (int end = start + 1; end <= n - groups + 1; end++) {
            int head = prefix[end] - prefix[start];
            best = Math.min(best, Math.max(head, firstCut(prefix, end, groups - 1)));
        }
        return best;
    }

    static int splitDp(int[] nums, int k) {
        int n = nums.length;
        int[] prefix = prefixSums(nums);
        int[] previous = prefix;
        for (int groups = 2; groups <= k; groups++) {
            int[] current = new int[n + 1];
            for (int end = groups; end <= n; end++) {
                current[end] = Integer.MAX_VALUE;
                for (int cut = groups - 1; cut < end; cut++) {
                    int last = prefix[end] - prefix[cut];
                    current[end] = Math.min(current[end], Math.max(previous[cut], last));
                }
            }
            previous = current;
        }
        return previous[n];
    }

    static boolean fits(int[] nums, int k, int limit) {
        int groups = 1;
        int sum = 0;
        for (int value : nums) {
            if (sum + value > limit) {
                if (++groups > k) {
                    return false;
                }
                sum = 0;
            }
            sum += value;
        }
        return true;
    }

    static int splitArray(int[] nums, int k) {
        int lo = 0;
        int hi = 0;
        for (int value : nums) {
            lo = Math.max(lo, value);
            hi += value;
        }
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (fits(nums, k, mid)) {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        }
        return lo;
    }

    record Case(int[] nums, int k, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{7, 0, 4, 5, 2}, 4, 7),
            new Case(new int[]{8, 2, 5, 3}, 2, 10),
            new Case(new int[]{0, 0, 0}, 3, 0),
            new Case(new int[]{7}, 1, 7),
            new Case(new int[]{1, 2, 6, 1}, 2, 7),
            new Case(new int[]{5, 1, 0, 4, 2}, 1, 12),
            new Case(new int[]{5, 1, 0, 4, 2}, 5, 5),
            new Case(new int[]{2, 2, 2, 2, 2}, 2, 6),
        };
        for (Case test : cases) {
            if (splitBrute(test.nums(), test.k()) != test.expected()
                    || splitDp(test.nums(), test.k()) != test.expected()
                    || splitArray(test.nums(), test.k()) != test.expected()) {
                throw new AssertionError(Arrays.toString(test.nums()));
            }
        }
        int[] large = new int[1000];
        Arrays.fill(large, 1_000_000);
        if (splitArray(large, 50) != 20_000_000) {
            throw new AssertionError("wrong maximum-length split");
        }
        int count = cases.length + 1;
        System.out.printf("%d/%d ca đúng%n", count, count);
    }
}
```
```js
import { strictEqual } from "node:assert";

function prefixSums(nums) {
  const prefix = [0];
  for (const value of nums) prefix.push(prefix[prefix.length - 1] + value);
  return prefix;
}

function splitBrute(nums, k) {
  const n = nums.length;
  const prefix = prefixSums(nums);
  function solve(start, groups) {
    if (groups === 1) return prefix[n] - prefix[start];
    let best = Infinity;
    for (let end = start + 1; end <= n - groups + 1; end++) {
      const head = prefix[end] - prefix[start];
      best = Math.min(best, Math.max(head, solve(end, groups - 1)));
    }
    return best;
  }
  return solve(0, k);
}

function splitDp(nums, k) {
  const n = nums.length;
  const prefix = prefixSums(nums);
  let previous = prefix;
  for (let groups = 2; groups <= k; groups++) {
    const current = Array(n + 1).fill(Infinity);
    for (let end = groups; end <= n; end++) {
      for (let cut = groups - 1; cut < end; cut++) {
        const last = prefix[end] - prefix[cut];
        current[end] = Math.min(current[end], Math.max(previous[cut], last));
      }
    }
    previous = current;
  }
  return previous[n];
}

function fits(nums, k, limit) {
  let groups = 1;
  let sum = 0;
  for (const value of nums) {
    if (sum + value > limit) {
      if (++groups > k) return false;
      sum = 0;
    }
    sum += value;
  }
  return true;
}

function splitArray(nums, k) {
  let lo = 0;
  let hi = 0;
  for (const value of nums) {
    lo = Math.max(lo, value);
    hi += value;
  }
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (fits(nums, k, mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const cases = [
  [[7, 0, 4, 5, 2], 4, 7], [[8, 2, 5, 3], 2, 10], [[0, 0, 0], 3, 0],
  [[7], 1, 7], [[1, 2, 6, 1], 2, 7], [[5, 1, 0, 4, 2], 1, 12],
  [[5, 1, 0, 4, 2], 5, 5], [[2, 2, 2, 2, 2], 2, 6],
];
for (const [nums, k, expected] of cases) {
  strictEqual(splitBrute(nums, k), expected);
  strictEqual(splitDp(nums, k), expected);
  strictEqual(splitArray(nums, k), expected);
}
strictEqual(splitArray(Array(1000).fill(1_000_000), 50), 20_000_000);
const count = cases.length + 1;
console.log(count + "/" + count + " ca đúng");
```
```php
<?php

function prefixSums(array $nums): array
{
    $prefix = [0];
    foreach ($nums as $i => $value) {
        $prefix[] = $prefix[$i] + $value;
    }
    return $prefix;
}

function splitBrute(array $nums, int $k): int
{
    return firstCut(prefixSums($nums), 0, $k);
}

function firstCut(array $prefix, int $start, int $groups): int
{
    $n = count($prefix) - 1;
    if ($groups === 1) {
        return $prefix[$n] - $prefix[$start];
    }
    $best = PHP_INT_MAX;
    for ($end = $start + 1; $end <= $n - $groups + 1; $end++) {
        $head = $prefix[$end] - $prefix[$start];
        $best = min($best, max($head, firstCut($prefix, $end, $groups - 1)));
    }
    return $best;
}

function splitDp(array $nums, int $k): int
{
    $n = count($nums);
    $prefix = prefixSums($nums);
    $previous = $prefix;
    for ($groups = 2; $groups <= $k; $groups++) {
        $current = array_fill(0, $n + 1, PHP_INT_MAX);
        for ($end = $groups; $end <= $n; $end++) {
            for ($cut = $groups - 1; $cut < $end; $cut++) {
                $last = $prefix[$end] - $prefix[$cut];
                $current[$end] = min($current[$end], max($previous[$cut], $last));
            }
        }
        $previous = $current;
    }
    return $previous[$n];
}

function fits(array $nums, int $k, int $limit): bool
{
    $groups = 1;
    $sum = 0;
    foreach ($nums as $value) {
        if ($sum + $value > $limit) {
            if (++$groups > $k) {
                return false;
            }
            $sum = 0;
        }
        $sum += $value;
    }
    return true;
}

function splitArray(array $nums, int $k): int
{
    $lo = max($nums);
    $hi = array_sum($nums);
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if (fits($nums, $k, $mid)) {
            $hi = $mid;
        } else {
            $lo = $mid + 1;
        }
    }
    return $lo;
}

$cases = [
    [[7, 0, 4, 5, 2], 4, 7], [[8, 2, 5, 3], 2, 10], [[0, 0, 0], 3, 0],
    [[7], 1, 7], [[1, 2, 6, 1], 2, 7], [[5, 1, 0, 4, 2], 1, 12],
    [[5, 1, 0, 4, 2], 5, 5], [[2, 2, 2, 2, 2], 2, 6],
];
foreach ($cases as [$nums, $k, $expected]) {
    if (splitBrute($nums, $k) !== $expected || splitDp($nums, $k) !== $expected
        || splitArray($nums, $k) !== $expected) {
        throw new RuntimeException(json_encode($nums));
    }
}
if (splitArray(array_fill(0, 1000, 1_000_000), 50) !== 20_000_000) {
    throw new RuntimeException("wrong maximum-length split");
}
$count = count($cases) + 1;
printf("%d/%d ca đúng\n", $count, $count);
```
```rs
fn prefix_sums(nums: &[i32]) -> Vec<i32> {
    let mut prefix = Vec::with_capacity(nums.len() + 1);
    prefix.push(0);
    for &value in nums {
        prefix.push(prefix.last().unwrap() + value);
    }
    prefix
}

fn split_brute(nums: &[i32], k: usize) -> i32 {
    fn first_cut(prefix: &[i32], start: usize, groups: usize) -> i32 {
        let n = prefix.len() - 1;
        if groups == 1 {
            return prefix[n] - prefix[start];
        }
        let mut best = i32::MAX;
        for end in start + 1..=n - groups + 1 {
            let head = prefix[end] - prefix[start];
            best = best.min(head.max(first_cut(prefix, end, groups - 1)));
        }
        best
    }
    first_cut(&prefix_sums(nums), 0, k)
}

fn split_dp(nums: &[i32], k: usize) -> i32 {
    let n = nums.len();
    let prefix = prefix_sums(nums);
    let mut previous = prefix.clone();
    for groups in 2..=k {
        let mut current = vec![i32::MAX; n + 1];
        for end in groups..=n {
            for cut in groups - 1..end {
                let last = prefix[end] - prefix[cut];
                current[end] = current[end].min(previous[cut].max(last));
            }
        }
        previous = current;
    }
    previous[n]
}

fn fits(nums: &[i32], k: usize, limit: i32) -> bool {
    let (mut groups, mut sum) = (1, 0);
    for &value in nums {
        if sum + value > limit {
            groups += 1;
            if groups > k {
                return false;
            }
            sum = 0;
        }
        sum += value;
    }
    true
}

fn split_array(nums: &[i32], k: usize) -> i32 {
    let mut lo = *nums.iter().max().unwrap();
    let mut hi = nums.iter().sum();
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if fits(nums, k, mid) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    lo
}

fn main() {
    let cases: &[(&[i32], usize, i32)] = &[
        (&[7, 0, 4, 5, 2], 4, 7),
        (&[8, 2, 5, 3], 2, 10),
        (&[0, 0, 0], 3, 0),
        (&[7], 1, 7),
        (&[1, 2, 6, 1], 2, 7),
        (&[5, 1, 0, 4, 2], 1, 12),
        (&[5, 1, 0, 4, 2], 5, 5),
        (&[2, 2, 2, 2, 2], 2, 6),
    ];
    for &(nums, k, expected) in cases {
        assert_eq!(split_brute(nums, k), expected);
        assert_eq!(split_dp(nums, k), expected);
        assert_eq!(split_array(nums, k), expected);
    }
    assert_eq!(split_array(&vec![1_000_000; 1000], 50), 20_000_000);
    println!("{0}/{0} ca đúng", cases.len() + 1);
}
```

```text
9/9 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Kiểm `groups == k` có thể loại nhầm trần đúng. Với `[7, 0, 4, 5, 2]` và `k = 4`, trần 7 cho ba đoạn tham lam rồi tách được thành bốn.
- Số âm phá phần chứng minh tham lam và cận `M`. Với `[4, −3, 2]` và hai đoạn, `[4, −3]` và `[2]` cho trần 2 dù phần tử 4 lớn hơn trần.
- Bản DP tách hàng hiện tại khỏi hàng trước. Duyệt điểm cắt chỉ tới `end − 1` để đoạn cuối có ít nhất một phần tử.
- Tổng lớn nhất là 10⁹, vừa trong số nguyên có dấu 32 bit của Java, Go và Rust. Rust dùng `usize` cho chỉ số và chỉ trừ `n − groups` sau khi đảm bảo còn đủ phần tử. Python dùng `itertools.accumulate(..., initial=0)` để tiền tố có ô 0, TypeScript và JavaScript dùng `Math.floor` cho điểm giữa, còn PHP dùng `intdiv`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao với k = n, đáp án bằng phần tử lớn nhất?
> Mỗi đoạn phải có đúng một phần tử. Tổng lớn nhất của các đoạn là `M`.

> [!question]- Cho toàn số 0 và k = 3, vì sao `lo = hi = 0` vẫn là đáp án dù chưa gọi hàm quét?
> Các đoạn không rỗng đều có tổng 0. `k ≤ n` bảo đảm luôn có đủ ba đoạn, nên cận trên đã hợp lệ.

## Tham khảo

- [LeetCode 410, Split Array Largest Sum](https://leetcode.com/problems/split-array-largest-sum/)
- [itertools.accumulate trong Python](https://docs.python.org/3/library/itertools.html#itertools.accumulate)
- [Hàm intdiv trong PHP](https://www.php.net/manual/en/function.intdiv.php)
- [Math.floor trong chuẩn ECMAScript](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-math.floor)
