---
title: "Capacity To Ship Packages Within D Days"
description: "Tìm tải trọng nhỏ nhất để chở hàng đúng thứ tự bằng một phép thử tham lam và tìm kiếm nhị phân."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search, greedy]
type: problem
level: intermediate
draft: false
lc: 1011
sources:
  - https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/
  - https://www.php.net/manual/en/function.intdiv.php
  - https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-math.floor
---

> [!tldr] Đọc nhanh
> - Tải của tàu phải chở được kiện nặng nhất. Tải bằng tổng khối lượng cho phép chở hết trong một ngày.
> - Với tải đã chọn, xếp cho tới khi kiện tiếp theo làm vượt tải, rồi mới mở ngày mới. Phép thử này dùng ít ngày nhất.
> - Một tải chở kịp hạn thì mọi tải lớn hơn cũng chở kịp. Tìm tải đúng đầu tiên bằng chia đôi.

> [!info] Bối cảnh
> Bài LeetCode 1011 thuộc [[posts/2026-11-23-neetcode-binary-search-answer|ga SRCH-02: Tìm kiếm nhị phân trên đáp án]] trên tuyến NeetCode: Tìm kiếm và heap. Mình chọn con tàu nhỏ nhất vẫn chở hết một dãy kiện hàng trước hạn. Bạn chỉ cần biết mảng và vòng lặp.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Tải trọng** là tổng khối lượng tối đa được chở trong một ngày.
> - **Tham lam** là quyết định dựa trên phần việc trước mắt. Ở đây mình phải chứng minh xếp thêm kiện lúc còn chỗ là an toàn.
> - **Cận dưới** là vị trí đầu tiên mà điều kiện đúng. Xem [[concepts/lower-bound|Lower Bound]].

## Hình dung trước: chở kiện theo hàng

Bốn kiện nặng 8, 2, 5 và 3 đơn vị đang nằm trên băng chuyền. Với tải 10, ngày đầu mình lấy 8 và 2. Kiện 5 phải chờ ngày sau, khi nó đi cùng kiện 3. Với tải 9, kiện 8 chiếm ngày đầu, hai kiện 2 và 5 đi ngày hai, còn kiện 3 phải chờ ngày ba.

| Đời thường | Khái niệm |
|---|---|
| Băng chuyền giữ thứ tự kiện | Chia mảng thành các đoạn liên tiếp |
| Dồn hàng cho tới khi đầy | [[concepts/greedy-choice\|Lựa chọn tham lam]] |
| Tải lớn hơn giữ nguyên lịch cũ | [[concepts/monotonic-predicate\|Vị từ đơn điệu]] |

```mermaid
flowchart TB
  A["Thử tải 10"] --> B["Ngày 1 chở 8 và 2"]
  B --> C["Ngày 2 chở 5 và 3"]
  C --> D["Chở xong trong hai ngày"]
```

## Vấn đề: chọn tải nhỏ nhất để kịp hạn

Mảng `weights` có từ 1 đến 50.000 kiện, mỗi kiện nặng từ 1 đến 500. Số ngày `days` nằm từ 1 đến số kiện. Mỗi ngày xếp một dãy kiện kế tiếp theo thứ tự ban đầu, giữ nguyên từng kiện và không vượt tải. Trả về tải trọng nguyên nhỏ nhất để chở hết trong **không quá** `days` ngày. Ví dụ `[8, 2, 5, 3]` với hạn hai ngày cần tải 10. [Đề gốc](https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/)

## Cơ chế

### Cố định tải rồi đếm số ngày ít nhất

Đặt `M = max(weights)` và `S = sum(weights)`. Chỉ thử tải `c ≥ M`, nên kiện nào cũng vừa khi bắt đầu ngày mới. Bắt đầu ngày 1 với tải đang dùng bằng 0. Khi kiện tiếp theo làm vượt `c`, mở ngày mới và chuyển đúng kiện đó sang ngày mới. Có thể dừng ngay khi mở quá `days` ngày.

Sau mỗi ngày, lịch tham lam đi ít nhất xa bằng mọi lịch hợp lệ khác. Ngày đầu nó lấy tiền tố dài nhất vừa tải. Giả sử hết ngày trước, lịch tham lam đã đi tới `p` còn lịch kia tới `q ≤ p`. Gọi `r` là điểm lịch kia tới trong ngày tiếp. Nếu `r ≤ p`, lịch tham lam đã đi đủ xa. Nếu `r > p`, đoạn từ `p` tới `r` là phần cuối của đoạn hợp lệ từ `q` tới `r`. Khối lượng đều dương nên đoạn ngắn hơn vẫn vừa tải. Lịch tham lam vì thế đi ít nhất tới `r`. Lặp lập luận cho từng ngày cho thấy nó dùng ít ngày nhất.

### Dò từ tải nhỏ nhất lên

Bắt đầu từ `M` và tăng từng đơn vị tới khi phép thử vừa hạn. Vì tải `S` gom được tất cả trong ngày đầu, cách này luôn dừng. Mỗi phép thử quét tối đa `n` kiện. Cận thời gian là O(n × (S − M + 1)), bộ nhớ phụ O(1).

### Chia đôi trên mức tải

Nếu một lịch chạy được ở tải `c`, chính lịch đó chạy được ở mọi tải lớn hơn. Mình giữ đáp án trong `[M, S]` và tìm giá trị đúng đầu tiên. Khi `mid` chở kịp, giữ `hi = mid` vì đó có thể là tải tối thiểu. Nếu không kịp thì đặt `lo = mid + 1`. Khi `lo = hi`, trả tải còn lại.

Tính hai cận mất O(n). Tổng thời gian O(n × (1 + log(S − M + 1))), bộ nhớ phụ O(1). Đếm số lần gọi phép thử trên bản Python với 100 kiện, mỗi kiện nặng 500 và hạn một ngày, cả hai cách trả 50.000. Dò từng tải gọi 49.501 lần, chia đôi gọi 15 lần.

## Ví dụ chạy được

Bảy file so hai thuật toán trên bảy ca nhỏ. Ca thứ tám chạy chia đôi với 50.000 kiện nặng 500 và một ngày, trả 25.000.000.

[TypeScript](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.ts) · [Python](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.py) · [Go](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.go) · [Java](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.java) · [JavaScript](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.js) · [PHP](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.php) · [Rust](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.rs)

```ts
import { strictEqual } from "node:assert";

function fits(weights: number[], days: number, capacity: number): boolean {
  let used = 1;
  let load = 0;
  for (const weight of weights) {
    if (load + weight > capacity) {
      if (++used > days) return false;
      load = 0;
    }
    load += weight;
  }
  return true;
}

function linearShip(weights: number[], days: number): number {
  let capacity = weights.reduce((heaviest, weight) => Math.max(heaviest, weight), 0);
  while (!fits(weights, days, capacity)) capacity++;
  return capacity;
}

function shipWithinDays(weights: number[], days: number): number {
  let lo = 0;
  let hi = 0;
  for (const weight of weights) {
    lo = Math.max(lo, weight);
    hi += weight;
  }
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (fits(weights, days, mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const cases: [number[], number, number][] = [
  [[9], 1, 9], [[8, 2, 5, 3], 2, 10], [[7, 4, 1, 8], 3, 8],
  [[7, 4, 1, 8], 1, 20], [[7, 4, 1, 8], 4, 8],
  [[3, 3, 3, 3, 3], 2, 9], [[1, 1, 1, 40], 2, 40],
];
for (const [weights, days, expected] of cases) {
  strictEqual(linearShip(weights, days), expected);
  strictEqual(shipWithinDays(weights, days), expected);
}
strictEqual(shipWithinDays(Array(50_000).fill(500), 1), 25_000_000);
const count = cases.length + 1;
console.log(count + "/" + count + " ca đúng");
```
```py
def fits(weights, days, capacity):
    used, load = 1, 0
    for weight in weights:
        if load + weight > capacity:
            used += 1
            if used > days:
                return False
            load = 0
        load += weight
    return True


def linear_ship(weights, days):
    capacity = max(weights)
    while not fits(weights, days, capacity):
        capacity += 1
    return capacity


def ship_within_days(weights, days):
    lo, hi = max(weights), sum(weights)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if fits(weights, days, mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


cases = [
    ([9], 1, 9), ([8, 2, 5, 3], 2, 10), ([7, 4, 1, 8], 3, 8),
    ([7, 4, 1, 8], 1, 20), ([7, 4, 1, 8], 4, 8),
    ([3, 3, 3, 3, 3], 2, 9), ([1, 1, 1, 40], 2, 40),
]
for weights, days, expected in cases:
    assert linear_ship(weights, days) == ship_within_days(weights, days) == expected
assert ship_within_days([500] * 50_000, 1) == 25_000_000
count = len(cases) + 1
print(f"{count}/{count} ca đúng")
```
```go
package main

import "fmt"

func fits(weights []int, days, capacity int) bool {
	used, load := 1, 0
	for _, weight := range weights {
		if load+weight > capacity {
			used++
			if used > days {
				return false
			}
			load = 0
		}
		load += weight
	}
	return true
}

func linearShip(weights []int, days int) int {
	capacity := 0
	for _, weight := range weights {
		capacity = max(capacity, weight)
	}
	for !fits(weights, days, capacity) {
		capacity++
	}
	return capacity
}

func shipWithinDays(weights []int, days int) int {
	lo, hi := 0, 0
	for _, weight := range weights {
		lo = max(lo, weight)
		hi += weight
	}
	for lo < hi {
		mid := lo + (hi-lo)/2
		if fits(weights, days, mid) {
			hi = mid
		} else {
			lo = mid + 1
		}
	}
	return lo
}

func main() {
	cases := []struct {
		weights  []int
		days     int
		expected int
	}{
		{[]int{9}, 1, 9}, {[]int{8, 2, 5, 3}, 2, 10}, {[]int{7, 4, 1, 8}, 3, 8},
		{[]int{7, 4, 1, 8}, 1, 20}, {[]int{7, 4, 1, 8}, 4, 8},
		{[]int{3, 3, 3, 3, 3}, 2, 9}, {[]int{1, 1, 1, 40}, 2, 40},
	}
	for _, test := range cases {
		if linearShip(test.weights, test.days) != test.expected ||
			shipWithinDays(test.weights, test.days) != test.expected {
			panic(fmt.Sprintf("%+v", test))
		}
	}
	large := make([]int, 50_000)
	for i := range large {
		large[i] = 500
	}
	if shipWithinDays(large, 1) != 25_000_000 {
		panic("wrong maximum total")
	}
	count := len(cases) + 1
	fmt.Printf("%d/%d ca đúng\n", count, count)
}
```
```java
import java.util.Arrays;

class Main {
    static boolean fits(int[] weights, int days, int capacity) {
        int used = 1;
        int load = 0;
        for (int weight : weights) {
            if (load + weight > capacity) {
                if (++used > days) {
                    return false;
                }
                load = 0;
            }
            load += weight;
        }
        return true;
    }

    static int linearShip(int[] weights, int days) {
        int capacity = 0;
        for (int weight : weights) {
            capacity = Math.max(capacity, weight);
        }
        while (!fits(weights, days, capacity)) {
            capacity++;
        }
        return capacity;
    }

    static int shipWithinDays(int[] weights, int days) {
        int lo = 0;
        int hi = 0;
        for (int weight : weights) {
            lo = Math.max(lo, weight);
            hi += weight;
        }
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (fits(weights, days, mid)) {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        }
        return lo;
    }

    record Case(int[] weights, int days, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{9}, 1, 9),
            new Case(new int[]{8, 2, 5, 3}, 2, 10),
            new Case(new int[]{7, 4, 1, 8}, 3, 8),
            new Case(new int[]{7, 4, 1, 8}, 1, 20),
            new Case(new int[]{7, 4, 1, 8}, 4, 8),
            new Case(new int[]{3, 3, 3, 3, 3}, 2, 9),
            new Case(new int[]{1, 1, 1, 40}, 2, 40),
        };
        for (Case test : cases) {
            if (linearShip(test.weights(), test.days()) != test.expected()
                    || shipWithinDays(test.weights(), test.days()) != test.expected()) {
                throw new AssertionError(Arrays.toString(test.weights()));
            }
        }
        int[] large = new int[50_000];
        Arrays.fill(large, 500);
        if (shipWithinDays(large, 1) != 25_000_000) {
            throw new AssertionError("wrong maximum total");
        }
        int count = cases.length + 1;
        System.out.printf("%d/%d ca đúng%n", count, count);
    }
}
```
```js
import { strictEqual } from "node:assert";

function fits(weights, days, capacity) {
  let used = 1;
  let load = 0;
  for (const weight of weights) {
    if (load + weight > capacity) {
      if (++used > days) return false;
      load = 0;
    }
    load += weight;
  }
  return true;
}

function linearShip(weights, days) {
  let capacity = weights.reduce((heaviest, weight) => Math.max(heaviest, weight), 0);
  while (!fits(weights, days, capacity)) capacity++;
  return capacity;
}

function shipWithinDays(weights, days) {
  let lo = 0;
  let hi = 0;
  for (const weight of weights) {
    lo = Math.max(lo, weight);
    hi += weight;
  }
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (fits(weights, days, mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const cases = [
  [[9], 1, 9], [[8, 2, 5, 3], 2, 10], [[7, 4, 1, 8], 3, 8],
  [[7, 4, 1, 8], 1, 20], [[7, 4, 1, 8], 4, 8],
  [[3, 3, 3, 3, 3], 2, 9], [[1, 1, 1, 40], 2, 40],
];
for (const [weights, days, expected] of cases) {
  strictEqual(linearShip(weights, days), expected);
  strictEqual(shipWithinDays(weights, days), expected);
}
strictEqual(shipWithinDays(Array(50_000).fill(500), 1), 25_000_000);
const count = cases.length + 1;
console.log(count + "/" + count + " ca đúng");
```
```php
<?php

function fits(array $weights, int $days, int $capacity): bool
{
    $used = 1;
    $load = 0;
    foreach ($weights as $weight) {
        if ($load + $weight > $capacity) {
            if (++$used > $days) {
                return false;
            }
            $load = 0;
        }
        $load += $weight;
    }
    return true;
}

function linearShip(array $weights, int $days): int
{
    $capacity = max($weights);
    while (!fits($weights, $days, $capacity)) {
        $capacity++;
    }
    return $capacity;
}

function shipWithinDays(array $weights, int $days): int
{
    $lo = max($weights);
    $hi = array_sum($weights);
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if (fits($weights, $days, $mid)) {
            $hi = $mid;
        } else {
            $lo = $mid + 1;
        }
    }
    return $lo;
}

$cases = [
    [[9], 1, 9], [[8, 2, 5, 3], 2, 10], [[7, 4, 1, 8], 3, 8],
    [[7, 4, 1, 8], 1, 20], [[7, 4, 1, 8], 4, 8],
    [[3, 3, 3, 3, 3], 2, 9], [[1, 1, 1, 40], 2, 40],
];
foreach ($cases as [$weights, $days, $expected]) {
    if (linearShip($weights, $days) !== $expected || shipWithinDays($weights, $days) !== $expected) {
        throw new RuntimeException(json_encode($weights));
    }
}
if (shipWithinDays(array_fill(0, 50_000, 500), 1) !== 25_000_000) {
    throw new RuntimeException("wrong maximum total");
}
$count = count($cases) + 1;
printf("%d/%d ca đúng\n", $count, $count);
```
```rs
fn fits(weights: &[i32], days: usize, capacity: i32) -> bool {
    let (mut used, mut load) = (1, 0);
    for &weight in weights {
        if load + weight > capacity {
            used += 1;
            if used > days {
                return false;
            }
            load = 0;
        }
        load += weight;
    }
    true
}

fn linear_ship(weights: &[i32], days: usize) -> i32 {
    let mut capacity = *weights.iter().max().unwrap();
    while !fits(weights, days, capacity) {
        capacity += 1;
    }
    capacity
}

fn ship_within_days(weights: &[i32], days: usize) -> i32 {
    let mut lo = *weights.iter().max().unwrap();
    let mut hi = weights.iter().sum();
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if fits(weights, days, mid) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    lo
}

fn main() {
    let cases: &[(&[i32], usize, i32)] = &[
        (&[9], 1, 9),
        (&[8, 2, 5, 3], 2, 10),
        (&[7, 4, 1, 8], 3, 8),
        (&[7, 4, 1, 8], 1, 20),
        (&[7, 4, 1, 8], 4, 8),
        (&[3, 3, 3, 3, 3], 2, 9),
        (&[1, 1, 1, 40], 2, 40),
    ];
    for &(weights, days, expected) in cases {
        assert_eq!(linear_ship(weights, days), expected);
        assert_eq!(ship_within_days(weights, days), expected);
    }
    assert_eq!(ship_within_days(&vec![500; 50_000], 1), 25_000_000);
    println!("{0}/{0} ca đúng", cases.len() + 1);
}
```

```text
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Xếp lại thay đổi đề. Với `[6, 4, 6, 4]`, hai ngày chỉ cần tải 10. Sau khi sắp tăng thành `[4, 4, 6, 6]`, tải tối thiểu thành 12.
- Tách ngày khi `load + weight > capacity`. Dùng `>=` sẽ mở ngày giả ngay cả khi kiện vừa khít.
- Phép thử nhận **không quá** số ngày. Với tải lớn, lịch tham lam có thể kết thúc sớm.
- Các biến tải vừa trong số nguyên có dấu 32 bit vì tổng chỉ tới 25.000.000. Java, Go và Rust dùng điểm giữa `lo + (hi − lo) / 2` với chia nguyên. Python dùng `//`, PHP dùng `intdiv`, TypeScript và JavaScript dùng `Math.floor`. Trường hợp TypeScript và JavaScript tìm cực đại bằng vòng lặp còn tránh phải bung mảng thành một danh sách đối số.

## Câu hỏi tự kiểm tra

> [!question]- Cận nào thành đáp án khi chỉ có một ngày?
> Tổng `S`. Mọi kiện phải nằm trong cùng ngày.

> [!question]- Vì sao phép thử trả sai ngay khi mở ngày thứ days + 1?
> Xếp đầy từng ngày đã đưa lịch đi xa nhất với số ngày đó. Nếu lịch này vẫn cần ngày mới, mọi lịch hợp lệ khác cũng vượt hạn.

## Tham khảo

- [LeetCode 1011, Capacity To Ship Packages Within D Days](https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/)
- [Hàm intdiv trong PHP](https://www.php.net/manual/en/function.intdiv.php)
- [Math.floor trong chuẩn ECMAScript](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-math.floor)
