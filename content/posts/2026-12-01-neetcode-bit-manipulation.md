---
title: "Thao tác bit"
description: "Chín bài NeetCode dùng từng cột bit để triệt cặp, đếm bit 1, đảo thứ tự, truyền số nhớ, giữ tiền tố chung và rải bit vào chỗ trống."
date: 2026-12-01T23:48:00+07:00
tags: [algorithms, neetcode, bits]
type: learn
level: intermediate
series: neetcode-misc
part: 8
draft: false
sources:
  - https://leetcode.com/problems/single-number/
  - https://leetcode.com/problems/number-of-1-bits/
  - https://leetcode.com/problems/counting-bits/
  - https://leetcode.com/problems/reverse-bits/
  - https://leetcode.com/problems/missing-number/
  - https://leetcode.com/problems/sum-of-two-integers/
  - https://leetcode.com/problems/add-binary/
  - https://leetcode.com/problems/bitwise-and-of-numbers-range/
  - https://leetcode.com/problems/minimum-array-end/
  - https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-bitwiseXOR
---

> [!tldr] Đọc nhanh
> - XOR với chính mình ra 0. Single Number dùng nó để triệt các cặp bằng nhau; Missing Number ghép những gì có với dãy số lẽ ra phải có.
> - `x & (x - 1)` xóa bit 1 thấp nhất. Number of 1 Bits đếm số lượt xóa; Counting Bits dùng lại kết quả của số thu được sau một lượt.
> - Reverse Bits chuyển đủ 32 cột, kể cả cột có bit 0 đầu. Mẫu bit giữ nguyên khi đổi cách đọc có dấu hoặc không dấu.
> - Sum of Two Integers tách phép cộng thành hai phần: XOR cho tổng tạm, AND rồi dịch trái cho số nhớ. Mỗi lượt đẩy số nhớ về bit cao hơn.
> - Ba bài thêm của NeetCode 250 dùng lại các cột đó theo cách khác. Add Binary đặt tính cột trên chuỗi dài hơn mọi từ máy. Bitwise AND of Numbers Range chỉ giữ phần tiền tố chung của hai đầu đoạn. Minimum Array End giữ nguyên các bit 1 của `x` và rải `n - 1` vào các bit 0.

> [!info] Bối cảnh
> Đây là ga cuối của [[series/neetcode-misc|tuyến NeetCode: Kỹ thuật tổng hợp]], sau [[posts/2026-12-01-neetcode-arithmetic|ga MISC-07: Số học]]. Mình dùng lại tờ giấy ô ly của ga trước, lần này mỗi ô chỉ chứa 0 hoặc 1. Bạn chỉ cần biết vòng lặp, mảng và cách đọc lũy thừa của 2.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Bit thấp nhất** là bit ngoài cùng bên phải, có trọng số 1. Bit thứ `k`, tính từ 0, có trọng số `2^k` khi đọc không dấu.
> - **AND** (`&`) bật bit khi cả hai bit đầu vào đều là 1. **OR** bật khi ít nhất một bit là 1. **XOR** (`^` trong các bản mã) bật khi đúng một bit là 1.
> - [[concepts/xor-cancellation|XOR Cancellation]] dùng tính chất `x ^ x = 0` để triệt các giá trị đi theo cặp.
> - [[concepts/clear-lowest-set-bit|Clear Lowest Set Bit]] là phép biến đổi `x & (x - 1)` trên số dương.
> - [[concepts/bit-count-recurrence|Bit Count Recurrence]] lấy kết quả đã tính của mẫu bit nhỏ hơn để đếm mẫu hiện tại.
> - [[concepts/fixed-width-bits|Fixed-Width Bits]] giữ đúng số cột, với quy ước đọc bit cao nhất tùy kiểu số.
> - [[concepts/bitwise-carry|Bitwise Carry]] tìm số nhớ bằng AND và đưa nó sang cột cao hơn bằng phép dịch trái.

## Hình dung trước: xếp thẻ đen trắng vào hàng

Mình xếp hai hàng thẻ trên giấy, thẻ đen là 1 và thẻ trắng là 0. Đặt chồng hai hàng, cột có đúng một thẻ đen giữ màu đen khi lấy XOR. Cột có hai thẻ đen gửi một thẻ đen sang trái vì hai đơn vị ở cột đó bằng một đơn vị ở cột kế. Cùng một tờ giấy có thể dùng để đếm thẻ đen, lấy kết quả từ một hàng đã đếm, hoặc bê từng thẻ sang một hàng mới theo thứ tự ngược.

| Đời thường | Khái niệm |
|---|---|
| Hai hàng giống hệt chồng lên nhau, mọi cột đều triệt | [[concepts/xor-cancellation\|XOR Cancellation]] |
| Nhấc thẻ đen ngoài cùng bên phải | [[concepts/clear-lowest-set-bit\|Clear Lowest Set Bit]] |
| Đếm thêm một thẻ từ hàng đã biết số thẻ đen | [[concepts/bit-count-recurrence\|Bit Count Recurrence]] |
| Đảo thẻ trên hàng đủ 32 ô | [[concepts/fixed-width-bits\|Fixed-Width Bits]] |
| Hai thẻ đen cùng ô gửi một thẻ sang trái | [[concepts/bitwise-carry\|Bitwise Carry]] |

```mermaid
flowchart TB
  A["Xếp các hàng<br/>theo cùng cột"]
  B["Đọc, đổi hoặc<br/>ghép từng cột"]
  C["Giữ phần kết quả<br/>cần cho bước sau"]
  A --> B --> C
```

## Vấn đề: đổi biểu diễn thì giữ gì?

Mình từng nghĩ chuyển số sang chuỗi nhị phân là đã giải xong phần khó. Chuỗi `"110"` giúp nhìn thấy các bit của 6, nhưng Reverse Bits cần biết cả 29 bit 0 đứng trước. Single Number lại cần biết tính chẵn lẻ của số lần xuất hiện, và Sum of Two Integers cần biết cột nào còn số nhớ. Khi chỉ lưu đúng thông tin bước tiếp theo dùng, mình có thể giữ trạng thái trong một vài từ máy.

## Cơ chế

### Bài neo Sum of Two Integers: tính tổng tạm rồi chuyển số nhớ

Với hai bit cùng cột, XOR cho chữ số ghi lại và AND cho biết có phải nhớ 1 sang trái. Quy tắc đúng vì `0 + 0`, `1 + 0` và `0 + 1` vừa một bit, còn `1 + 1 = 10₂`. Cho cả từ 32 bit, mỗi lượt chuyển cặp `(a, b)` thành `(a XOR b, (a & b) << 1)`, tính hai vế từ cặp cũ. Tổng của hai thành phần luôn giữ nguyên theo modulo `2^32`. Nếu số nhớ mới còn bit 1, bit 1 thấp nhất của nó ở bên trái bit 1 thấp nhất của số nhớ cũ. Do đó sau tối đa 32 lượt thì số nhớ hết.

| Lượt | Tổng tạm | Số nhớ còn phải cộng |
|---|---|---|
| Đặt 7 và 1 | `0111` | `0001` |
| Chuyển số nhớ từ bit 0 | `0110` | `0010` |
| Chuyển số nhớ từ bit 1 | `0100` | `0100` |
| Chuyển số nhớ từ bit 2 | `0000` | `1000` |
| Nhập bit cuối | `1000` | `0000` |

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../diagrams/neetcode-bit-manipulation/carry-chain.html" title="Theo dõi số nhớ khi cộng 7 và 1" loading="lazy"></iframe></div>
<figcaption><span><b>Hình 1.</b> Phần cần cộng tiếp đi từ bit 0 sang bit 3 rồi nhập vào tổng.</span><a href="../diagrams/neetcode-bit-manipulation/carry-chain.html" target="_blank" rel="noopener">Mở toàn màn hình</a></figcaption>
</figure>

Hình dùng bốn cột để nhìn được đường đi của số nhớ và đọc `1000` thành 8 theo kiểu không dấu. Trong đề thực tế, kết quả của hai số trong `[-1000, 1000]` vừa kiểu 32 bit có dấu. Bản Python và PHP 64-bit ép miền bằng mặt nạ `0xFFFFFFFF`. Nếu bit 31 bật, mẫu `v` đại diện cho `v - 2^32`. Biểu thức `~(v ^ mask)` cho giá trị đó bằng phép trên bit.

### Chín bài dùng lại thông tin nào?

| Bài | Thông tin đủ cho lượt kế |
|---|---|
| [[problems/single-number\|Single Number]] | Một giá trị XOR chạy. Các phần tử xuất hiện hai lần tự triệt. |
| [[problems/number-of-1-bits\|Number of 1 Bits]] | Mẫu còn lại sau khi xóa bit 1 thấp nhất và số lượt xóa đã làm. |
| [[problems/counting-bits\|Counting Bits]] | Bảng kết quả đã điền đến số trước đó. Bản của ga lấy số bit của `i & (i - 1)` rồi cộng 1. |
| [[problems/reverse-bits\|Reverse Bits]] | Mẫu kết quả đang ghép và số cột chưa chuyển. |
| [[problems/missing-number\|Missing Number]] | XOR của dãy `0..n` và XOR của các số có mặt, ghép thành một biến. |
| [[problems/sum-of-two-integers\|Sum of Two Integers]] | Tổng tạm và số nhớ còn phải cộng. |
| [[problems/add-binary\|Add Binary]] | Hai chỉ số đang lùi từ cuối hai chuỗi và một số nhớ 0 hoặc 1. Ghi `sum & 1`, mang `sum >> 1`. |
| [[problems/bitwise-and-of-numbers-range\|Bitwise AND of Numbers Range]] | Số lần đã dịch phải. Dịch cả hai đầu đoạn tới khi bằng nhau, phần còn lại là tiền tố chung, rồi dịch ngược về. |
| [[problems/minimum-array-end\|Minimum Array End]] | Kết quả đang ghép và phần của `n - 1` chưa rải. Mỗi bit 0 của `x`, từ thấp lên, nhận bit kế tiếp của `n - 1`. |

**Triệt cặp.** Vì XOR giao hoán, kết hợp và có phần tử trung hòa 0, ta có thể nhóm mọi bản sao thành cặp mà không cần sắp. Với Missing Number, `[4,1,0,3]` cần đối chiếu với `0..4`. Khởi tạo bằng 4 rồi mỗi lượt XOR cả chỉ số và giá trị. Các số có mặt triệt nhau, để lại 2. Cả hai bài tốn O(n) thời gian và O(1) bộ nhớ phụ.

**Xóa một bit 1.** Khi trừ 1 khỏi `101100₂`, bit 1 thấp nhất đổi thành 0, hai bit 0 bên phải nó đổi thành 1, phần bên trái giữ nguyên. AND với số cũ cho `101000₂`. Vòng lặp đếm đi đúng `k` lượt với `k` bit 1. Với cả dãy từ 0 đến n, số `j = i & (i - 1)` nhỏ hơn `i`, nên `counts[j]` đã có khi cần. Ta điền mỗi ô một lần trong O(n) thời gian với O(n) cho mảng kết quả.

**Đảo đúng bề rộng.** Sau mỗi lượt, ghép bit phải của đầu vào vào bên phải của kết quả đã dịch trái. Sau đúng `W` lượt, bit ở vị trí `k` sang vị trí `W-1-k`. Số 6 có hai bit 1 ở vị trí 2 và 1, nên mẫu đảo 32 bit có bit 29 và 30 bật, tức 1.610.612.736. Thuật toán tốn O(W) thời gian và O(1) bộ nhớ phụ, với `W = 32` ở bài này.

**Ba bài thêm.** Add Binary là phép cộng của bài neo khi số dài tới 10.000 bit, quá rộng cho một từ máy. Nó quay về [[concepts/carry-propagation|mang số nhớ]] từng cột trên chuỗi. Vòng XOR và AND vẫn chạy được trên mảng bit, nhưng chuỗi nhớ dài làm nó tốn O(n²). Ở Bitwise AND of Numbers Range, bit nào nằm sau tiền tố chung của `left` và `right` đều đổi ít nhất một lần trong đoạn, nên thành 0 trong phép AND. Ngoài cách dịch, bài còn giải được bằng phép xóa bit 1 thấp nhất: xóa dần bit thấp của `right` tới khi nó không còn lớn hơn `left`. Minimum Array End đi ngược lại: các bit 1 của `x` phải có mặt ở mọi phần tử, nên chỉ còn các bit 0 của `x` để đếm từ 0 tới `n - 1`. Ba trang bài có bộ mã riêng.

## Ví dụ chạy được

Mỗi bản chạy 16 ca của sáu bài đầu trong bảng, gồm số âm còn lẻ sau khi triệt cặp, số thiếu ở hai đầu miền, bảng đếm chỉ có 0, đảo mẫu chỉ bật bit thấp nhất và số nhớ lan khi cộng `-1` với `1`. Ca đảo số 1 minh họa mẫu 32 bit đầy đủ ngoài miền đầu vào chẵn của đề Reverse Bits. Bản Java so mẫu kết quả dưới dạng không dấu trong riêng ca đó.

Tải [TypeScript](../code/neetcode-bit-manipulation/station.ts), [Python](../code/neetcode-bit-manipulation/station.py), [Go](../code/neetcode-bit-manipulation/station.go), [Java](../code/neetcode-bit-manipulation/station.java), [JavaScript](../code/neetcode-bit-manipulation/station.js), [PHP](../code/neetcode-bit-manipulation/station.php) hoặc [Rust](../code/neetcode-bit-manipulation/station.rs).

```ts
import { deepStrictEqual, strictEqual } from "node:assert";

function singleNumber(nums: number[]): number {
  let result = 0;
  for (const n of nums) result ^= n;
  return result;
}

function missingNumber(nums: number[]): number {
  let result = nums.length;
  for (let i = 0; i < nums.length; i++) result ^= i ^ nums[i];
  return result;
}

function hammingWeight(n: number): number {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}

function countBits(n: number): number[] {
  const counts = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) counts[i] = 1 + counts[i & (i - 1)];
  return counts;
}

function reverseBits(n: number): number {
  let result = 0;
  for (let i = 0; i < 32; i++) {
    result = (result << 1) | (n & 1);
    n >>>= 1;
  }
  return result >>> 0;
}

function getSum(a: number, b: number): number {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a ^= b;
    b = carry;
  }
  return a;
}

strictEqual(singleNumber([4, -7, 8, 4, 8]), -7);
strictEqual(singleNumber([0, 6, 6]), 0);
strictEqual(missingNumber([4, 1, 0, 3]), 2);
strictEqual(missingNumber([1]), 0);
strictEqual(missingNumber([0]), 1);
strictEqual(hammingWeight(44), 3);
strictEqual(hammingWeight(2147483647), 31);
strictEqual(hammingWeight(0), 0);
deepStrictEqual(countBits(5), [0, 1, 1, 2, 1, 2]);
deepStrictEqual(countBits(0), [0]);
strictEqual(reverseBits(6), 1610612736);
strictEqual(reverseBits(1), 2147483648);
strictEqual(reverseBits(0), 0);
strictEqual(getSum(7, 1), 8);
strictEqual(getSum(-1, 1), 0);
strictEqual(getSum(-28, -3), -31);
console.log("16/16 ca đúng");
```
```py
MASK = 0xFFFFFFFF
SIGN = 0x80000000


def single_number(nums):
    result = 0
    for n in nums:
        result ^= n
    return result


def missing_number(nums):
    result = len(nums)
    for i, n in enumerate(nums):
        result ^= i ^ n
    return result


def hamming_weight(n):
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count


def count_bits(n):
    counts = [0] * (n + 1)
    for i in range(1, n + 1):
        counts[i] = 1 + counts[i & (i - 1)]
    return counts


def reverse_bits(n):
    result = 0
    for _ in range(32):
        result = (result << 1) | (n & 1)
        n >>= 1
    return result


def get_sum(a, b):
    a &= MASK
    b &= MASK
    while b:
        carry = ((a & b) << 1) & MASK
        a ^= b
        b = carry
    return ~(a ^ MASK) if a & SIGN else a


assert single_number([4, -7, 8, 4, 8]) == -7
assert single_number([0, 6, 6]) == 0
assert missing_number([4, 1, 0, 3]) == 2
assert missing_number([1]) == 0
assert missing_number([0]) == 1
assert hamming_weight(44) == 3
assert hamming_weight(2147483647) == 31
assert hamming_weight(0) == 0
assert count_bits(5) == [0, 1, 1, 2, 1, 2]
assert count_bits(0) == [0]
assert reverse_bits(6) == 1610612736
assert reverse_bits(1) == 2147483648
assert reverse_bits(0) == 0
assert get_sum(7, 1) == 8
assert get_sum(-1, 1) == 0
assert get_sum(-28, -3) == -31
print("16/16 ca đúng")
```
```go
package main

import (
	"fmt"
	"slices"
)

func singleNumber(nums []int32) int32 {
	var result int32
	for _, n := range nums {
		result ^= n
	}
	return result
}

func missingNumber(nums []int) int {
	result := len(nums)
	for i, n := range nums {
		result ^= i ^ n
	}
	return result
}

func hammingWeight(n uint32) int {
	count := 0
	for n != 0 {
		n &= n - 1
		count++
	}
	return count
}

func countBits(n int) []int {
	counts := make([]int, n+1)
	for i := 1; i <= n; i++ {
		counts[i] = 1 + counts[i&(i-1)]
	}
	return counts
}

func reverseBits(n uint32) uint32 {
	var result uint32
	for i := 0; i < 32; i++ {
		result = (result << 1) | (n & 1)
		n >>= 1
	}
	return result
}

func getSum(a, b int32) int32 {
	for b != 0 {
		carry := (a & b) << 1
		a ^= b
		b = carry
	}
	return a
}

func main() {
	cases := []bool{
		singleNumber([]int32{4, -7, 8, 4, 8}) == -7,
		singleNumber([]int32{0, 6, 6}) == 0,
		missingNumber([]int{4, 1, 0, 3}) == 2,
		missingNumber([]int{1}) == 0,
		missingNumber([]int{0}) == 1,
		hammingWeight(44) == 3,
		hammingWeight(2147483647) == 31,
		hammingWeight(0) == 0,
		slices.Equal(countBits(5), []int{0, 1, 1, 2, 1, 2}),
		slices.Equal(countBits(0), []int{0}),
		reverseBits(6) == 1610612736,
		reverseBits(1) == 2147483648,
		reverseBits(0) == 0,
		getSum(7, 1) == 8,
		getSum(-1, 1) == 0,
		getSum(-28, -3) == -31,
	}
	for i, passed := range cases {
		if !passed {
			panic(fmt.Sprintf("case %d", i+1))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.Arrays;

class Station {
    static int singleNumber(int[] nums) {
        int result = 0;
        for (int n : nums) result ^= n;
        return result;
    }

    static int missingNumber(int[] nums) {
        int result = nums.length;
        for (int i = 0; i < nums.length; i++) result ^= i ^ nums[i];
        return result;
    }

    static int hammingWeight(int n) {
        int count = 0;
        while (n != 0) {
            n &= n - 1;
            count++;
        }
        return count;
    }

    static int[] countBits(int n) {
        int[] counts = new int[n + 1];
        for (int i = 1; i <= n; i++) counts[i] = 1 + counts[i & (i - 1)];
        return counts;
    }

    static int reverseBits(int n) {
        int result = 0;
        for (int i = 0; i < 32; i++) {
            result = (result << 1) | (n & 1);
            n >>>= 1;
        }
        return result;
    }

    static int getSum(int a, int b) {
        while (b != 0) {
            int carry = (a & b) << 1;
            a ^= b;
            b = carry;
        }
        return a;
    }

    public static void main(String[] args) {
        boolean[] cases = {
            singleNumber(new int[]{4, -7, 8, 4, 8}) == -7,
            singleNumber(new int[]{0, 6, 6}) == 0,
            missingNumber(new int[]{4, 1, 0, 3}) == 2,
            missingNumber(new int[]{1}) == 0,
            missingNumber(new int[]{0}) == 1,
            hammingWeight(44) == 3,
            hammingWeight(2147483647) == 31,
            hammingWeight(0) == 0,
            Arrays.equals(countBits(5), new int[]{0, 1, 1, 2, 1, 2}),
            Arrays.equals(countBits(0), new int[]{0}),
            reverseBits(6) == 1610612736,
            Integer.toUnsignedLong(reverseBits(1)) == 2147483648L,
            reverseBits(0) == 0,
            getSum(7, 1) == 8,
            getSum(-1, 1) == 0,
            getSum(-28, -3) == -31
        };
        for (int i = 0; i < cases.length; i++) {
            if (!cases[i]) throw new AssertionError("case " + (i + 1));
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import { deepStrictEqual, strictEqual } from "node:assert";

function singleNumber(nums) {
  let result = 0;
  for (const n of nums) result ^= n;
  return result;
}

function missingNumber(nums) {
  let result = nums.length;
  for (let i = 0; i < nums.length; i++) result ^= i ^ nums[i];
  return result;
}

function hammingWeight(n) {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}

function countBits(n) {
  const counts = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) counts[i] = 1 + counts[i & (i - 1)];
  return counts;
}

function reverseBits(n) {
  let result = 0;
  for (let i = 0; i < 32; i++) {
    result = (result << 1) | (n & 1);
    n >>>= 1;
  }
  return result >>> 0;
}

function getSum(a, b) {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a ^= b;
    b = carry;
  }
  return a;
}

strictEqual(singleNumber([4, -7, 8, 4, 8]), -7);
strictEqual(singleNumber([0, 6, 6]), 0);
strictEqual(missingNumber([4, 1, 0, 3]), 2);
strictEqual(missingNumber([1]), 0);
strictEqual(missingNumber([0]), 1);
strictEqual(hammingWeight(44), 3);
strictEqual(hammingWeight(2147483647), 31);
strictEqual(hammingWeight(0), 0);
deepStrictEqual(countBits(5), [0, 1, 1, 2, 1, 2]);
deepStrictEqual(countBits(0), [0]);
strictEqual(reverseBits(6), 1610612736);
strictEqual(reverseBits(1), 2147483648);
strictEqual(reverseBits(0), 0);
strictEqual(getSum(7, 1), 8);
strictEqual(getSum(-1, 1), 0);
strictEqual(getSum(-28, -3), -31);
console.log("16/16 ca đúng");
```
```php
<?php

const MASK = 0xFFFFFFFF;
const SIGN = 0x80000000;

function singleNumber(array $nums): int {
    $result = 0;
    foreach ($nums as $n) $result ^= $n;
    return $result;
}

function missingNumber(array $nums): int {
    $result = count($nums);
    foreach ($nums as $i => $n) $result ^= $i ^ $n;
    return $result;
}

function hammingWeight(int $n): int {
    $count = 0;
    while ($n !== 0) {
        $n &= $n - 1;
        $count++;
    }
    return $count;
}

function countBits(int $n): array {
    $counts = array_fill(0, $n + 1, 0);
    for ($i = 1; $i <= $n; $i++) $counts[$i] = 1 + $counts[$i & ($i - 1)];
    return $counts;
}

function reverseBits(int $n): int {
    $result = 0;
    for ($i = 0; $i < 32; $i++) {
        $result = ($result << 1) | ($n & 1);
        $n >>= 1;
    }
    return $result;
}

function getSum(int $a, int $b): int {
    $a &= MASK;
    $b &= MASK;
    while ($b !== 0) {
        $carry = (($a & $b) << 1) & MASK;
        $a ^= $b;
        $b = $carry;
    }
    return ($a & SIGN) !== 0 ? ~($a ^ MASK) : $a;
}

$cases = [
    singleNumber([4, -7, 8, 4, 8]) === -7,
    singleNumber([0, 6, 6]) === 0,
    missingNumber([4, 1, 0, 3]) === 2,
    missingNumber([1]) === 0,
    missingNumber([0]) === 1,
    hammingWeight(44) === 3,
    hammingWeight(2147483647) === 31,
    hammingWeight(0) === 0,
    countBits(5) === [0, 1, 1, 2, 1, 2],
    countBits(0) === [0],
    reverseBits(6) === 1610612736,
    reverseBits(1) === 2147483648,
    reverseBits(0) === 0,
    getSum(7, 1) === 8,
    getSum(-1, 1) === 0,
    getSum(-28, -3) === -31,
];
foreach ($cases as $i => $passed) {
    if (!$passed) throw new RuntimeException('case ' . ($i + 1));
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn single_number(nums: &[i32]) -> i32 {
    nums.iter().fold(0, |result, &n| result ^ n)
}

fn missing_number(nums: &[usize]) -> usize {
    let mut result = nums.len();
    for (i, &n) in nums.iter().enumerate() {
        result ^= i ^ n;
    }
    result
}

fn hamming_weight(mut n: u32) -> u32 {
    let mut count = 0;
    while n != 0 {
        n &= n - 1;
        count += 1;
    }
    count
}

fn count_bits(n: usize) -> Vec<u32> {
    let mut counts = vec![0; n + 1];
    for i in 1..=n {
        counts[i] = 1 + counts[i & (i - 1)];
    }
    counts
}

fn reverse_bits(mut n: u32) -> u32 {
    let mut result = 0;
    for _ in 0..32 {
        result = (result << 1) | (n & 1);
        n >>= 1;
    }
    result
}

fn get_sum(a: i32, b: i32) -> i32 {
    let (mut a, mut b) = (a as u32, b as u32);
    while b != 0 {
        let carry = (a & b) << 1;
        a ^= b;
        b = carry;
    }
    a as i32
}

fn main() {
    assert_eq!(single_number(&[4, -7, 8, 4, 8]), -7);
    assert_eq!(single_number(&[0, 6, 6]), 0);
    assert_eq!(missing_number(&[4, 1, 0, 3]), 2);
    assert_eq!(missing_number(&[1]), 0);
    assert_eq!(missing_number(&[0]), 1);
    assert_eq!(hamming_weight(44), 3);
    assert_eq!(hamming_weight(2147483647), 31);
    assert_eq!(hamming_weight(0), 0);
    assert_eq!(count_bits(5), vec![0, 1, 1, 2, 1, 2]);
    assert_eq!(count_bits(0), vec![0]);
    assert_eq!(reverse_bits(6), 1610612736);
    assert_eq!(reverse_bits(1), 2147483648);
    assert_eq!(reverse_bits(0), 0);
    assert_eq!(get_sum(7, 1), 8);
    assert_eq!(get_sum(-1, 1), 0);
    assert_eq!(get_sum(-28, -3), -31);
    println!("16/16 ca đúng");
}
```

```text
16/16 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- XOR cho biết số lần xuất hiện chẵn hay lẻ. Nếu một giá trị xuất hiện ba lần thì nó đóng góp đúng như xuất hiện một lần. Lập luận Single Number dùng chính giả thiết của đề.
- Xóa bit thấp nhất là `x & (x - 1)`. Dùng XOR ở chỗ AND sẽ bật cả đoạn bit từng thay đổi khi trừ 1.
- Khi đảo bit, dừng lúc phần đầu vào chưa đọc bằng 0 sẽ bỏ số lượt dịch cần để dời các bit đã ghép lên cột cao. Ví dụ `110₂` có thể đảo thành `011₂` trên ba bit, nhưng bài dùng 32 bit.
- Toán tử bit trên `Number` của JavaScript và TypeScript làm việc ở độ rộng 32. Khi cần biểu diễn mẫu kết quả dưới dạng không dấu, dùng `>>> 0`. Python giữ số nguyên có độ rộng tùy ý nên phải ép mặt nạ cho vòng truyền nhớ. Bản PHP dùng số nguyên 64 bit, đủ chỗ cho mặt nạ và phần số nhớ dịch ra ngoài trước khi cắt.
- Công thức cộng bit ở đây tính theo độ rộng cố định. Dữ liệu ngoài miền đề bài có thể tràn khi đọc kết quả có dấu. Khi cần báo lỗi tràn, phải thêm chính sách riêng như [[concepts/overflow-guard|kiểm biên trước phép tính]] ở ga trước.

## Câu hỏi tự kiểm tra

> [!question]- Với Missing Number, vì sao phải khởi tạo XOR bằng n?
> Vòng lặp chỉ đi qua chỉ số từ 0 đến n−1, còn dãy đối chiếu có cả n. Khởi tạo bằng n để n cũng xuất hiện đúng một lần ở phía đối chiếu.

> [!question]- Vì sao `counts[i & (i - 1)]` đã sẵn sàng?
> Phép AND xóa một bit 1, khiến chỉ số mới nhỏ hơn i. Các ô nhỏ hơn đã được điền vì ta đi từ trái sang phải.

> [!question]- Vì sao phải tính số nhớ trước khi cập nhật tổng?
> AND dùng các cột có hai bit 1 trong hai toán hạng cũ. Cập nhật bằng XOR xóa các cột đó khỏi tổng tạm.

> [!question]- Đổi cách đọc `0x80000000` sang không dấu có đổi các bit không?
> Các bit giữ nguyên. Kiểu có dấu đọc mẫu đó thành −2³¹, kiểu không dấu đọc thành 2³¹.

## Tham khảo

- Đề gốc và ràng buộc của [Single Number](https://leetcode.com/problems/single-number/), [Number of 1 Bits](https://leetcode.com/problems/number-of-1-bits/), [Counting Bits](https://leetcode.com/problems/counting-bits/), [Reverse Bits](https://leetcode.com/problems/reverse-bits/), [Missing Number](https://leetcode.com/problems/missing-number/), [Sum of Two Integers](https://leetcode.com/problems/sum-of-two-integers/), [Add Binary](https://leetcode.com/problems/add-binary/), [Bitwise AND of Numbers Range](https://leetcode.com/problems/bitwise-and-of-numbers-range/) và [Minimum Array End](https://leetcode.com/problems/minimum-array-end/).
- Cách xóa bit 1 thấp nhất để đếm bit. [Sean Eron Anderson, Bit Twiddling Hacks](https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan).
- Quy tắc về độ rộng, dịch bit và kiểu có dấu. [ECMAScript](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-bitwiseXOR), [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19), [Go Specification](https://go.dev/ref/spec#Integer_operators), [Python Built-in Types](https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types), [PHP Bitwise Operators](https://www.php.net/manual/en/language.operators.bitwise.php), [Rust u32](https://doc.rust-lang.org/std/primitive.u32.html).
