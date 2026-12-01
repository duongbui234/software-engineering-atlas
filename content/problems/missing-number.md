---
title: "Missing Number"
description: "Tìm số bị thiếu trong đoạn 0 đến n bằng cách XOR dãy kỳ vọng với mảng đã nhận."
date: 2026-12-01
tags: [algorithms, neetcode, bit-manipulation]
level: beginner
draft: false
type: problem
lc: 268
sources:
  - https://leetcode.com/problems/missing-number/
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-bitwiseXOR
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.1
  - https://www.php.net/manual/en/function.intdiv.php
---

> [!tldr] Đọc nhanh
> - Mảng dài `n` nhưng dãy kỳ vọng `0..n` có `n + 1` giá trị. Ta phải nhớ cả đầu mút `n`.
> - Có thể dùng bảng đánh dấu, lấy tổng kỳ vọng trừ tổng đã nhận, hoặc XOR hai dãy để triệt tiêu các số có mặt.
> - Cách XOR khởi tạo bằng `n` rồi gộp chỉ số và giá trị ở mỗi bước. Nó dùng O(n) thời gian và O(1) bộ nhớ phụ.

> [!info] Bối cảnh
> Đây là bài LeetCode 268 tại [[posts/2026-12-01-neetcode-bit-manipulation|ga MISC-08: Thao tác bit]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình dùng một bộ chìa khóa đánh số và danh sách đầy đủ các chìa để hình dung phần thiếu. Bạn chỉ cần biết duyệt mảng và phép XOR cơ bản.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Dãy kỳ vọng** là tất cả các số nguyên từ 0 đến `n`, tính cả hai đầu.
> - **Bảng đánh dấu** dùng chính giá trị làm chỉ số. Ô có dấu nghĩa là mình đã thấy giá trị đó.
> - [[concepts/xor-cancellation|XOR Cancellation]] là tính chất hai giá trị giống nhau triệt tiêu khi XOR chung, vì `x ^ x = 0`.

## Hình dung trước: đối chiếu bộ chìa khóa

Tủ có các móc đánh số 0 đến 4. Mình nhận bốn chìa theo thứ tự 4, 0, 3, 1. Có thể móc từng chìa lên bảng, đối chiếu tổng mã, hoặc gạch mỗi mã chìa đã nhận khỏi danh sách đủ. Trong cách XOR, mỗi mã hiện ở cả hai bên sẽ tự triệt tiêu.

| Đời thường | Khái niệm |
|---|---|
| Móc chìa vào ô có cùng mã | Bảng đánh dấu |
| Lấy tổng mã trên tủ trừ các mã đã nhận | Hiệu của hai tổng |
| Gạch hai lần xuất hiện của cùng mã | [[concepts/xor-cancellation\|XOR Cancellation]] |
| Móc của chiếc chìa thiếu | Giá trị còn lại |

```mermaid
flowchart TB
  A["Danh sách đủ<br/>0, 1, 2, 3, 4"] --> B["Chìa đã nhận<br/>4, 0, 3, 1"]
  B --> C["Ghép theo cùng mã<br/>0, 1, 3, 4"]
  C --> D["Chỉ thiếu chìa 2"]
```

## Vấn đề: tìm khoảng trống trong dãy 0 đến n

Mảng dài `n`, với `1 ≤ n ≤ 10.000`, chứa các số nguyên khác nhau trong đoạn đóng từ 0 đến `n`. Trả về số duy nhất trong đoạn chưa xuất hiện. Với `[4, 0, 3, 1]`, kết quả là `2`. Phần hỏi thêm yêu cầu O(n) thời gian và O(1) bộ nhớ phụ. [Đề gốc LeetCode 268](https://leetcode.com/problems/missing-number/)

Mình từng muốn nhìn hai số liền nhau để tìm chỗ đứt. Mảng có thể đến theo bất kỳ thứ tự nào, như các chìa vừa được đưa tới, nên làm vậy không cho biết móc nào trống.

## Cơ chế

### Dò từng số, rồi thử dùng bảng

Thử từng ứng viên từ 0 đến `n` và quét mảng để xem nó có mặt hay không. Ứng viên đầu tiên không tìm thấy là đáp án. Ca xấu nhất quét tới `n + 1` lần, mất O(n²) thời gian và O(1) bộ nhớ phụ.

Để giảm số lần đọc mảng, đặt `seen[value]` cho mỗi giá trị mình thấy. Quét bảng từ 0 đến `n` để tìm ô chưa có dấu. Hai lượt quét mất O(n) thời gian, và bảng có `n + 1` ô nên dùng O(n) bộ nhớ phụ.

### Trừ các số đã nhận khỏi tổng kỳ vọng

Tổng của 0 đến `n` là `n × (n + 1) / 2`. Khởi tạo biến bằng tổng đó và trừ từng giá trị trong mảng. Với ví dụ trên, `10 − (4 + 0 + 3 + 1) = 2`. Thời gian là O(n) và bộ nhớ phụ là O(1). Với `n = 10.000`, tích trung gian lớn nhất là `100.010.000`, vừa kiểu số nguyên 32 bit có dấu.

### Triệt tiêu phần chung bằng XOR

Hãy tưởng tượng nối dãy đủ với mảng đầu vào. Mọi giá trị có mặt trong mảng sẽ xuất hiện hai lần ở dãy nối, còn giá trị thiếu xuất hiện một lần. XOR toàn bộ dãy nối trả về đúng giá trị thiếu theo lập luận của [[problems/single-number|Single Number]].

Có thể thực hiện ngay trong một lượt. Các chỉ số mảng cung cấp `0..n-1`, nên khởi tạo `remaining = n` để thêm đầu mút. Sau khi xử lý `k` phần tử, `remaining` là XOR của `n`, các chỉ số đã đọc và các giá trị tại những chỉ số đó. Với `[4, 0, 3, 1]`:

| Bước | Tính biến tích lũy | Kết quả |
|---|---|---:|
| Khởi tạo | `n = 4` | 4 |
| Chỉ số 0 | `4 ^ 0 ^ 4` | 0 |
| Chỉ số 1 | `0 ^ 1 ^ 0` | 1 |
| Chỉ số 2 | `1 ^ 2 ^ 3` | 0 |
| Chỉ số 3 | `0 ^ 3 ^ 1` | 2 |

Mỗi bước dùng hai phép XOR và ghi lại một biến. Tổng thời gian là O(n) và bộ nhớ phụ là O(1).

### Đếm phép toán và ô nhớ

Mình chạy cả bốn cách trên dãy giảm dần từ 1.999 tới 0. Đáp án là 2.000. Bản dò với bộ đếm thực hiện **2.003.000** phép so sánh giá trị. Bảng đánh dấu cấp **2.001** ô. Bản XOR dùng **4.000** phép XOR. Cách tổng cũng đi qua mảng đúng một lượt, với một phép trừ mỗi phần tử sau khi tính tổng kỳ vọng.

## Ví dụ chạy được

Các tab trích bốn hàm từ mỗi file. Bảy ca gồm thiếu 0, thiếu `n`, thiếu một số ở giữa và mảng một phần tử. Tải mã [TypeScript](../code/neetcode-missing-number/missing.ts) · [Python](../code/neetcode-missing-number/missing.py) · [Go](../code/neetcode-missing-number/missing.go) · [Java](../code/neetcode-missing-number/missing.java) · [JavaScript](../code/neetcode-missing-number/missing.js) · [PHP](../code/neetcode-missing-number/missing.php) · [Rust](../code/neetcode-missing-number/missing.rs).

```ts
function missingByScan(nums: number[]): number {
  for (let candidate = 0; candidate <= nums.length; candidate++) {
    if (!nums.includes(candidate)) return candidate;
  }
  throw new Error("Expected one missing value");
}

function missingByMarker(nums: number[]): number {
  const seen = new Uint8Array(nums.length + 1);
  for (const value of nums) seen[value] = 1;
  return seen.indexOf(0);
}

function missingBySum(nums: number[]): number {
  const n = nums.length;
  let remaining = n * (n + 1) / 2;
  for (const value of nums) remaining -= value;
  return remaining;
}

function missingNumber(nums: number[]): number {
  let remaining = nums.length;
  for (let i = 0; i < nums.length; i++) remaining ^= i ^ nums[i];
  return remaining;
}
```
```py
def missing_by_scan(nums):
    for candidate in range(len(nums) + 1):
        if candidate not in nums:
            return candidate
    raise ValueError("Expected one missing value")


def missing_by_marker(nums):
    seen = bytearray(len(nums) + 1)
    for value in nums:
        seen[value] = 1
    return seen.index(0)


def missing_by_sum(nums):
    n = len(nums)
    remaining = n * (n + 1) // 2
    for value in nums:
        remaining -= value
    return remaining


def missing_number(nums):
    remaining = len(nums)
    for i, value in enumerate(nums):
        remaining ^= i ^ value
    return remaining
```
```go
func missingByScan(nums []int) int {
	for candidate := 0; candidate <= len(nums); candidate++ {
		found := false
		for _, value := range nums {
			if candidate == value {
				found = true
				break
			}
		}
		if !found {
			return candidate
		}
	}
	panic("Expected one missing value")
}

func missingByMarker(nums []int) int {
	seen := make([]bool, len(nums)+1)
	for _, value := range nums {
		seen[value] = true
	}
	for candidate, found := range seen {
		if !found {
			return candidate
		}
	}
	panic("Expected one missing value")
}

func missingBySum(nums []int) int {
	n := len(nums)
	remaining := n * (n + 1) / 2
	for _, value := range nums {
		remaining -= value
	}
	return remaining
}

func missingNumber(nums []int) int {
	remaining := len(nums)
	for i, value := range nums {
		remaining ^= i ^ value
	}
	return remaining
}
```
```java
class Missing {
    static int missingByScan(int[] nums) {
        for (int candidate = 0; candidate <= nums.length; candidate++) {
            boolean found = false;
            for (int value : nums) {
                if (candidate == value) {
                    found = true;
                    break;
                }
            }
            if (!found) return candidate;
        }
        throw new IllegalArgumentException("Expected one missing value");
    }

    static int missingByMarker(int[] nums) {
        boolean[] seen = new boolean[nums.length + 1];
        for (int value : nums) seen[value] = true;
        for (int i = 0; i < seen.length; i++) {
            if (!seen[i]) return i;
        }
        throw new IllegalArgumentException("Expected one missing value");
    }

    static int missingBySum(int[] nums) {
        int n = nums.length;
        int remaining = n * (n + 1) / 2;
        for (int value : nums) remaining -= value;
        return remaining;
    }

    static int missingNumber(int[] nums) {
        int remaining = nums.length;
        for (int i = 0; i < nums.length; i++) remaining ^= i ^ nums[i];
        return remaining;
    }
}
```
```js
function missingByScan(nums) {
  for (let candidate = 0; candidate <= nums.length; candidate++) {
    if (!nums.includes(candidate)) return candidate;
  }
  throw new Error("Expected one missing value");
}

function missingByMarker(nums) {
  const seen = new Uint8Array(nums.length + 1);
  for (const value of nums) seen[value] = 1;
  return seen.indexOf(0);
}

function missingBySum(nums) {
  const n = nums.length;
  let remaining = n * (n + 1) / 2;
  for (const value of nums) remaining -= value;
  return remaining;
}

function missingNumber(nums) {
  let remaining = nums.length;
  for (let i = 0; i < nums.length; i++) remaining ^= i ^ nums[i];
  return remaining;
}
```
```php
<?php

function missingByScan(array $nums): int {
    for ($candidate = 0; $candidate <= count($nums); $candidate++) {
        if (!in_array($candidate, $nums, true)) return $candidate;
    }
    throw new InvalidArgumentException("Expected one missing value");
}

function missingByMarker(array $nums): int {
    $seen = array_fill(0, count($nums) + 1, false);
    foreach ($nums as $value) $seen[$value] = true;
    return array_search(false, $seen, true);
}

function missingBySum(array $nums): int {
    $n = count($nums);
    $remaining = intdiv($n * ($n + 1), 2);
    foreach ($nums as $value) $remaining -= $value;
    return $remaining;
}

function missingNumber(array $nums): int {
    $remaining = count($nums);
    foreach ($nums as $i => $value) $remaining ^= $i ^ $value;
    return $remaining;
}
```
```rs
fn missing_by_scan(nums: &[i32]) -> i32 {
    for candidate in 0..=nums.len() as i32 {
        if !nums.contains(&candidate) {
            return candidate;
        }
    }
    panic!("Expected one missing value");
}

fn missing_by_marker(nums: &[i32]) -> i32 {
    let mut seen = vec![false; nums.len() + 1];
    for &value in nums {
        seen[value as usize] = true;
    }
    seen.iter()
        .position(|&found| !found)
        .expect("Expected one missing value") as i32
}

fn missing_by_sum(nums: &[i32]) -> i32 {
    let n = nums.len() as i32;
    let mut remaining = n * (n + 1) / 2;
    for &value in nums {
        remaining -= value;
    }
    remaining
}

fn missing_number(nums: &[i32]) -> i32 {
    let mut remaining = nums.len() as i32;
    for (i, &value) in nums.iter().enumerate() {
        remaining ^= i as i32 ^ value;
    }
    remaining
}
```

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Duyệt `0..n-1` cho phía kỳ vọng sẽ bỏ mất `n`. Chẳng hạn với `[0]`, phép gộp chỉ số 0 với giá trị 0 cho 0, trong khi đáp án là 1.
- Nếu áp dụng công thức tổng cho dữ liệu lớn hơn đề, kiểm giới hạn của phép nhân trước khi chia. Chẳng hạn ở `n = 46.341`, tích `n * (n + 1)` đã vượt biên số nguyên 32 bit có dấu dù tổng sau phép chia còn vừa. Trong Java có thể tính với toán hạng `long` ngay từ phép nhân. Bản PHP dùng `intdiv` để giữ phép chia nguyên, và chỉ số trong `foreach` dựa trên mảng dạng danh sách chuẩn của đề.
- XOR trên `number` ở JavaScript và TypeScript lấy số nguyên có dấu 32 bit. Miền `0..10.000` của đề nằm gọn trong đó. Nếu miền đầu vào rộng hơn, xét lại độ rộng trước khi bê công thức sang.
- Giá trị trùng làm hỏng lập luận đối chiếu. Ví dụ ngoài đề `[0, 0]` cho XOR là 3, dù còn thiếu cả 1 và 2.

## Câu hỏi tự kiểm tra

> [!question]- Khi thiếu đúng n thì mã XOR vẫn trả đúng bằng cách nào?
> `n` được đưa vào bằng giá trị khởi tạo. Tất cả giá trị nhỏ hơn `n` đều ghép được với chỉ số, nên chỉ `n` còn lại.

> [!question]- Bảng đánh dấu cần bao nhiêu ô?
> `n + 1` ô, vì giá trị có thể bằng `n` và chỉ số nhỏ nhất là 0.

> [!question]- Nếu mình tráo hai phần tử đầu vào, kết quả XOR có đổi không?
> Thứ tự trong dãy nối thay đổi còn tập giá trị và số lần xuất hiện giữ nguyên. XOR có tính giao hoán và kết hợp, nên vẫn cho cùng đáp án.

## Tham khảo

- [LeetCode 268: Missing Number](https://leetcode.com/problems/missing-number/)
- [ECMAScript: Number::bitwiseXOR](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-bitwiseXOR)
- [Java Language Specification: phép nhân và tràn số nguyên](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.1)
- [PHP Manual: intdiv](https://www.php.net/manual/en/function.intdiv.php)
