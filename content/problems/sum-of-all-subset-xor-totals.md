---
title: "Sum of All Subset XOR Totals"
description: "Cộng XOR của mọi tập con: đi hết cây lựa chọn trong 2ⁿ bước, hoặc đếm theo bit để ra ngay OR của mảng nhân 2ⁿ⁻¹."
date: 2026-12-08
tags: [algorithms, neetcode, backtracking, bit-manipulation]
type: problem
lc: 1863
level: beginner
draft: false
sources:
  - https://leetcode.com/problems/sum-of-all-subset-xor-totals/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence
---

> [!tldr] Đọc nhanh
> - Đề cần đi qua **mọi tập con**, nên khuôn quay lui của ga này dùng nguyên: ghi ở mọi nút, nhánh con bắt đầu từ `i + 1`. Ở mỗi nút, thay vì chép `path`, mình chỉ mang theo một số: XOR của tập đang giữ.
> - Vì XOR mang theo là một số truyền theo giá trị, bước "gỡ lựa chọn" tự xảy ra khi hàm trả về. Cây có đúng 2ⁿ nút, nên thời gian O(2ⁿ).
> - Mẹo đếm theo bit: nếu bit b bật ở ít nhất một phần tử thì nó bật trong XOR của **đúng một nửa** số tập con. Cộng lại, đáp án là `(OR của mảng) · 2ⁿ⁻¹`, tính trong O(n).
> - Với `[5, 1, 6]`: OR là 7, nhân 4 ra 28, đúng bằng tổng tám tập con cộng tay.

> [!info] Bối cảnh
> Bài LeetCode 1863, thuộc [[posts/2026-11-28-neetcode-subsets-combinations|ga MISC-01: Quay lui: tập con và tổ hợp]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Đây là bài dễ nhất của ga: cây lựa chọn giống hệt Subsets, chỉ thay việc ghi danh sách bằng cộng một con số. Bạn chỉ cần biết vòng lặp, hàm đệ quy và phép XOR trên số nguyên.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **XOR** (`^`) so từng cặp bit: khác nhau ra 1, giống nhau ra 0. XOR của một tập là XOR lần lượt mọi phần tử; tập rỗng có XOR bằng 0.
> - **OR** (`|`) so từng cặp bit: chỉ cần một bên là 1 thì ra 1.
> - [[concepts/backtracking|Backtracking]] (quay lui) là thử một lựa chọn, đi tiếp, rồi gỡ nó ra để thử lựa chọn khác.
> - [[concepts/choice-tree|Choice Tree]] (cây lựa chọn) là cây mà mỗi nút là một lời giải dở dang, ở đây là một tập con.
> - [[concepts/start-index|Start Index]] là chỉ số đầu tiên vòng lặp ở một nút được xét, để mỗi tập con chỉ sinh một lần.
> - [[concepts/bitmask|Bitmask]] dùng bit j của một số nguyên để nói "có lấy phần tử j hay không".
> - [[concepts/bit-contribution|Bit Contribution]] là cách đếm riêng từng bit: hỏi bit b góp vào tổng bao nhiêu lần, rồi cộng các bit lại.
> - **`1 << k`** là 2ᵏ: số 1 dịch trái k bit.

## Hình dung trước: bảng đèn và những tấm thẻ đảo công tắc

Một bảng có vài bóng đèn, bóng thứ b tốn 2ᵇ đồng tiền điện mỗi giờ. Mỗi phần tử của mảng là một tấm thẻ; quẹt thẻ thì đảo trạng thái một số bóng nhất định (bit bật của số đó). Mình thử mọi cách chọn một nhóm thẻ, quẹt hết nhóm đó lên bảng đang tắt, rồi ghi lại tiền điện của các bóng còn sáng. Đề hỏi tổng tiền ghi được qua mọi cách chọn.

| Đời thường | Khái niệm |
|---|---|
| Tấm thẻ | Một phần tử `nums[i]` |
| Bóng b có thẻ đảo được | Bit b bật trong ít nhất một phần tử, tức bật trong OR của mảng |
| Quẹt một nhóm thẻ lên bảng đang tắt | XOR của một tập con |
| Tiền điện của các bóng còn sáng | Giá trị XOR của tập con |
| Thử mọi nhóm thẻ | Đi qua mọi nút của cây lựa chọn |
| Hỏi riêng một bóng: sáng ở bao nhiêu nhóm? | [[concepts/bit-contribution\|Bit Contribution]] |
| Bóng nào có thẻ đảo được thì sáng ở đúng nửa số nhóm | Bit đó góp 2ᵇ · 2ⁿ⁻¹ vào tổng |

```mermaid
flowchart TB
  A["Một bóng b"]
  B["Có thẻ nào đảo được bóng b?"]
  C["không: bóng tắt ở mọi nhóm,<br/>góp 0"]
  D["có: bóng sáng ở đúng<br/>2ⁿ⁻¹ trong 2ⁿ nhóm"]
  E["góp 2ᵇ · 2ⁿ⁻¹"]
  A --> B
  B -- "không" --> C
  B -- "có" --> D --> E
```

Bóng sáng hay tắt chỉ phụ thuộc vào việc nó bị đảo **chẵn hay lẻ** lần. Câu hỏi "tổng tiền qua mọi nhóm" vì vậy tách được thành từng bóng một.

## Vấn đề: cộng XOR của mọi tập con

Cho mảng `nums` dài từ 1 đến 12, mỗi phần tử từ 1 đến 20. Với mỗi tập con (kể cả tập rỗng, và hai phần tử bằng giá trị ở hai vị trí khác nhau vẫn tính là hai lựa chọn khác nhau), tính XOR của các phần tử trong tập, rồi trả về tổng các XOR đó. Chẳng hạn `[1, 3]` có bốn tập con với XOR 0, 1, 3 và 2, tổng 6. [Đề gốc LeetCode 1863](https://leetcode.com/problems/sum-of-all-subset-xor-totals/)

Mảng dài nhất có 2¹² = 4096 tập con. Đáp án lớn nhất là 31 · 2¹¹ = 63.488, vừa mọi kiểu số nguyên.

Mình từng nghĩ có thể XOR cả mảng một lần rồi nhân với gì đó. Nhưng XOR của cả mảng `[5, 1, 6]` là 2, còn đáp án là 28 = 7 · 4, và 7 là **OR** chứ không phải XOR. Chỗ khác nhau nằm ở việc mỗi tập con được chọn độc lập, mục dưới giải thích.

## Cơ chế

### Cách 1: quay lui theo khuôn tập con

Khuôn của ga dùng nguyên: hàm `walk(start, cur)` cộng `cur` vào tổng ở **mọi nút**, rồi thử từng `i` từ `start` và gọi `walk(i + 1, cur ^ nums[i])`. Cây lựa chọn của `[5, 1, 6]`, mỗi nút ghi tập và XOR của nó:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  R["{ }: 0"]
  A["{5}: 5"]
  B["{1}: 1"]
  C["{6}: 6"]
  D["{5,1}: 4"]
  E["{5,6}: 3"]
  F["{1,6}: 7"]
  G["{5,1,6}: 2"]
  R --> A
  R --> B
  R --> C
  A --> D
  A --> E
  B --> F
  D --> G
```

Cộng tám nút: 0 + 5 + 1 + 6 + 4 + 3 + 7 + 2 = 28.

Khác Subsets, không có `path` để chép hay gỡ. Lời giải dở dang chỉ là **một số**, truyền theo giá trị, nên mỗi lời gọi có bản `cur` riêng. Khi hàm trả về, nút cha vẫn giữ `cur` cũ. Bước "gỡ lựa chọn" có sẵn, không cần viết. Muốn viết tường minh thì XOR thêm lần nữa: `cur ^= nums[i]` hai lần trả về giá trị ban đầu, vì `x ^ x = 0`.

Cây có 2ⁿ nút, mỗi nút tốn O(1) ngoài vòng lặp, nên thời gian O(2ⁿ) và ngăn xếp sâu O(n).

### Cách 2: mặt nạ bit

Mỗi tập con của n phần tử ứng với một số `mask` từ 0 đến 2ⁿ − 1: bit j bật nghĩa là lấy `nums[j]`. Duyệt mọi `mask`, XOR các phần tử được chọn rồi cộng. Cách này không cần đệ quy nhưng tốn O(n · 2ⁿ), vì mỗi mask phải đọc lại n bit. Với n ≤ 12 thì cả hai cách đều tức thì.

### Cách 3: đếm theo bit

Đổi câu hỏi: thay vì hỏi "mỗi tập con có XOR bao nhiêu", hỏi "bit b bật trong XOR của bao nhiêu tập con". Đây là [[concepts/bit-contribution|Bit Contribution]].

Xét một bit b. Gọi m là số phần tử có bit b bật.
- Nếu m = 0, không tập nào có bit b trong XOR. Bit b góp 0.
- Nếu m ≥ 1, XOR của một tập có bit b khi và chỉ khi tập đó lấy **lẻ** phần tử trong nhóm m phần tử kia. Trong 2ᵐ cách chọn từ nhóm này, đúng một nửa là lẻ: cố định một phần tử của nhóm, mỗi cách chọn các phần tử còn lại cho đúng một trong hai lựa chọn "lấy" hoặc "bỏ" phần tử đó ra số lẻ. Vậy có 2ᵐ⁻¹ cách lẻ. Các n − m phần tử không có bit b chọn tùy ý, thêm 2ⁿ⁻ᵐ cách. Tổng cộng 2ᵐ⁻¹ · 2ⁿ⁻ᵐ = **2ⁿ⁻¹** tập, không phụ thuộc m.

Bit b có mặt trong ít nhất một phần tử khi và chỉ khi nó bật trong OR của cả mảng. Nên:

```text
đáp án = Σ (bit b của OR) · 2ᵇ · 2ⁿ⁻¹ = OR · 2ⁿ⁻¹ = OR << (n − 1)
```

Với `[5, 1, 6]`: 5 = `101`, 1 = `001`, 6 = `110`, OR = `111` = 7, n = 3, nên 7 · 4 = 28. Thời gian O(n), bộ nhớ O(1).

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Quay lui | O(2ⁿ) | O(n) ngăn xếp |
| Mặt nạ bit | O(n · 2ⁿ) | O(1) |
| Đếm theo bit | O(n) | O(1) |

Với n ≤ 12, khác biệt giữa ba cách không đo được bằng mắt. Không có số đo nào đáng in ở đây. Giá trị của cách 3 là lập luận: nó cho thấy tổng chỉ phụ thuộc vào OR của mảng và độ dài mảng.

## Ví dụ chạy được

[TypeScript](../code/neetcode-sum-of-all-subset-xor-totals/solution.ts) · [Python](../code/neetcode-sum-of-all-subset-xor-totals/solution.py) · [Go](../code/neetcode-sum-of-all-subset-xor-totals/solution.go) · [Java](../code/neetcode-sum-of-all-subset-xor-totals/solution.java) · [JavaScript](../code/neetcode-sum-of-all-subset-xor-totals/solution.js) · [PHP](../code/neetcode-sum-of-all-subset-xor-totals/solution.php) · [Rust](../code/neetcode-sum-of-all-subset-xor-totals/solution.rs)

```ts
// Cách 1: quay lui theo khuôn tập con. Mỗi nút của cây lựa chọn là một tập con,
// cur là XOR của tập đó, nên cộng cur ở mọi nút.
function xorSumBacktrack(nums: number[]): number {
    let total = 0
    function walk(start: number, cur: number): void {
        total += cur // ghi ở mọi nút, kể cả gốc (tập rỗng, XOR = 0)
        for (let i = start; i < nums.length; i++) {
            walk(i + 1, cur ^ nums[i]) // cur là số, truyền giá trị nên không cần gỡ
        }
    }
    walk(0, 0)
    return total
}

// Cách 2: mặt nạ bit. Bit j của mask bật nghĩa là lấy nums[j].
function xorSumBitmask(nums: number[]): number {
    const n = nums.length
    let total = 0
    for (let mask = 0; mask < 1 << n; mask++) {
        let x = 0
        for (let j = 0; j < n; j++) {
            if (mask & (1 << j)) x ^= nums[j]
        }
        total += x
    }
    return total
}

// Cách 3: đếm theo bit. Bit b xuất hiện trong OR của mảng thì nó bật
// ở đúng một nửa số tập con, tức 2^(n-1) tập. Đáp án = OR · 2^(n-1).
function subsetXORSum(nums: number[]): number {
    let or = 0
    for (const x of nums) or |= x
    return or << (nums.length - 1)
}
```

```python
# Cách 1: quay lui theo khuôn tập con. Mỗi nút của cây lựa chọn là một tập con,
# cur là XOR của tập đó, nên cộng cur ở mọi nút.
def xor_sum_backtrack(nums: list[int]) -> int:
    total = 0

    def walk(start: int, cur: int) -> None:
        nonlocal total  # thiếu dòng này thì total += cur ném UnboundLocalError
        total += cur  # ghi ở mọi nút, kể cả gốc (tập rỗng, XOR = 0)
        for i in range(start, len(nums)):
            walk(i + 1, cur ^ nums[i])  # cur là số, truyền giá trị nên không cần gỡ

    walk(0, 0)
    return total


# Cách 2: mặt nạ bit. Bit j của mask bật nghĩa là lấy nums[j].
def xor_sum_bitmask(nums: list[int]) -> int:
    n = len(nums)
    total = 0
    for mask in range(1 << n):
        x = 0
        for j in range(n):
            if mask & (1 << j):
                x ^= nums[j]
        total += x
    return total


# Cách 3: đếm theo bit. Bit b xuất hiện trong OR của mảng thì nó bật
# ở đúng một nửa số tập con, tức 2^(n-1) tập. Đáp án = OR · 2^(n-1).
def subset_xor_sum(nums: list[int]) -> int:
    acc = 0
    for x in nums:
        acc |= x
    return acc << (len(nums) - 1)
```

```go
// Cách 1: quay lui theo khuôn tập con. Mỗi nút của cây lựa chọn là một tập con,
// cur là XOR của tập đó, nên cộng cur ở mọi nút.
func xorSumBacktrack(nums []int) int {
	total := 0
	var walk func(start, cur int)
	walk = func(start, cur int) { // khai báo trước để hàm gọi được chính nó
		total += cur // ghi ở mọi nút, kể cả gốc (tập rỗng, XOR = 0)
		for i := start; i < len(nums); i++ {
			walk(i+1, cur^nums[i]) // cur là số, truyền giá trị nên không cần gỡ
		}
	}
	walk(0, 0)
	return total
}

// Cách 2: mặt nạ bit. Bit j của mask bật nghĩa là lấy nums[j].
func xorSumBitmask(nums []int) int {
	n := len(nums)
	total := 0
	for mask := 0; mask < 1<<n; mask++ {
		x := 0
		for j := 0; j < n; j++ {
			if mask&(1<<j) != 0 {
				x ^= nums[j]
			}
		}
		total += x
	}
	return total
}

// Cách 3: đếm theo bit. Bit b xuất hiện trong OR của mảng thì nó bật
// ở đúng một nửa số tập con, tức 2^(n-1) tập. Đáp án = OR · 2^(n-1).
func subsetXORSum(nums []int) int {
	or := 0
	for _, x := range nums {
		or |= x
	}
	return or << (len(nums) - 1)
}
```

```java
// Cách 1: quay lui theo khuôn tập con. Mỗi nút của cây lựa chọn là một tập con,
// cur là XOR của tập đó, nên cộng cur ở mọi nút.
static int xorSumBacktrack(int[] nums) {
    return walk(nums, 0, 0);
}

// Trả về tổng XOR của nút này và mọi nút con, nên không cần biến dùng chung.
static int walk(int[] nums, int start, int cur) {
    int total = cur; // ghi ở mọi nút, kể cả gốc (tập rỗng, XOR = 0)
    for (int i = start; i < nums.length; i++) {
        total += walk(nums, i + 1, cur ^ nums[i]); // cur là số, truyền giá trị nên không cần gỡ
    }
    return total;
}

// Cách 2: mặt nạ bit. Bit j của mask bật nghĩa là lấy nums[j].
static int xorSumBitmask(int[] nums) {
    int n = nums.length, total = 0;
    for (int mask = 0; mask < 1 << n; mask++) {
        int x = 0;
        for (int j = 0; j < n; j++) {
            if ((mask & (1 << j)) != 0) x ^= nums[j];
        }
        total += x;
    }
    return total;
}

// Cách 3: đếm theo bit. Bit b xuất hiện trong OR của mảng thì nó bật
// ở đúng một nửa số tập con, tức 2^(n-1) tập. Đáp án = OR · 2^(n-1).
static int subsetXORSum(int[] nums) {
    int or = 0;
    for (int x : nums) or |= x;
    return or << (nums.length - 1);
}
```

```js
// Cách 1: quay lui theo khuôn tập con. Mỗi nút của cây lựa chọn là một tập con,
// cur là XOR của tập đó, nên cộng cur ở mọi nút.
function xorSumBacktrack(nums) {
    let total = 0
    function walk(start, cur) {
        total += cur // ghi ở mọi nút, kể cả gốc (tập rỗng, XOR = 0)
        for (let i = start; i < nums.length; i++) {
            walk(i + 1, cur ^ nums[i]) // cur là số, truyền giá trị nên không cần gỡ
        }
    }
    walk(0, 0)
    return total
}

// Cách 2: mặt nạ bit. Bit j của mask bật nghĩa là lấy nums[j].
function xorSumBitmask(nums) {
    const n = nums.length
    let total = 0
    for (let mask = 0; mask < 1 << n; mask++) {
        let x = 0
        for (let j = 0; j < n; j++) {
            if (mask & (1 << j)) x ^= nums[j]
        }
        total += x
    }
    return total
}

// Cách 3: đếm theo bit. Bit b xuất hiện trong OR của mảng thì nó bật
// ở đúng một nửa số tập con, tức 2^(n-1) tập. Đáp án = OR · 2^(n-1).
function subsetXORSum(nums) {
    let or = 0
    for (const x of nums) or |= x
    return or << (nums.length - 1)
}
```

```php
<?php
// Cách 1: quay lui theo khuôn tập con. Mỗi nút của cây lựa chọn là một tập con,
// $cur là XOR của tập đó, nên cộng $cur ở mọi nút.
function xorSumBacktrack(array $nums): int {
    $total = 0;
    $walk = function (int $start, int $cur) use (&$walk, &$total, $nums): void {
        $total += $cur; // ghi ở mọi nút, kể cả gốc (tập rỗng, XOR = 0)
        for ($i = $start; $i < count($nums); $i++) {
            $walk($i + 1, $cur ^ $nums[$i]); // $cur là số, truyền giá trị nên không cần gỡ
        }
    };
    $walk(0, 0);
    return $total;
}

// Cách 2: mặt nạ bit. Bit j của mask bật nghĩa là lấy nums[j].
function xorSumBitmask(array $nums): int {
    $n = count($nums);
    $total = 0;
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        $x = 0;
        for ($j = 0; $j < $n; $j++) {
            if ($mask & (1 << $j)) $x ^= $nums[$j];
        }
        $total += $x;
    }
    return $total;
}

// Cách 3: đếm theo bit. Bit b xuất hiện trong OR của mảng thì nó bật
// ở đúng một nửa số tập con, tức 2^(n-1) tập. Đáp án = OR · 2^(n-1).
function subsetXORSum(array $nums): int {
    $or = 0;
    foreach ($nums as $x) $or |= $x;
    return $or << (count($nums) - 1);
}
```

```rust
// Cách 1: quay lui theo khuôn tập con. Mỗi nút của cây lựa chọn là một tập con,
// cur là XOR của tập đó, nên cộng cur ở mọi nút.
fn xor_sum_backtrack(nums: &[i32]) -> i32 {
    // Closure trong Rust không tự gọi lại được, nên dùng một hàm lồng.
    fn walk(nums: &[i32], start: usize, cur: i32) -> i32 {
        let mut total = cur; // ghi ở mọi nút, kể cả gốc (tập rỗng, XOR = 0)
        for i in start..nums.len() {
            total += walk(nums, i + 1, cur ^ nums[i]); // cur là số, truyền giá trị nên không cần gỡ
        }
        total
    }
    walk(nums, 0, 0)
}

// Cách 2: mặt nạ bit. Bit j của mask bật nghĩa là lấy nums[j].
fn xor_sum_bitmask(nums: &[i32]) -> i32 {
    let n = nums.len();
    let mut total = 0;
    for mask in 0u32..(1 << n) {
        let mut x = 0;
        for j in 0..n {
            if mask & (1 << j) != 0 {
                x ^= nums[j];
            }
        }
        total += x;
    }
    total
}

// Cách 3: đếm theo bit. Bit b xuất hiện trong OR của mảng thì nó bật
// ở đúng một nửa số tập con, tức 2^(n-1) tập. Đáp án = OR · 2^(n-1).
fn subset_xor_sum(nums: &[i32]) -> i32 {
    let or = nums.iter().fold(0, |acc, &x| acc | x);
    or << (nums.len() - 1)
}
```

Mỗi file kiểm 7 ca. Sáu ca cố định gồm `[1, 3]`, `[5, 1, 6]`, `[3, 4, 5, 6, 7, 8]`, một phần tử, toàn số 0, và mười hai số 20 (giới hạn lớn nhất của đề). Ca thứ bảy đòi ba cách khớp nhau trên 12 mảng dựng sẵn dài từ 1 đến 12. Kết quả của cả bảy ngôn ngữ:

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **XOR cả mảng rồi nhân.** XOR của `[5, 1, 6]` là 2, cho 8 chứ không phải 28. Thứ quyết định là bit nào **có mặt** trong mảng (OR), không phải bit nào lẻ lần (XOR).
- **Quên tập rỗng hoặc bỏ nút gốc.** Tập rỗng góp 0 nên không đổi tổng, nhưng bỏ nhầm cả tầng đầu (chỉ ghi khi `start > 0`, chẳng hạn) sẽ mất các tập một phần tử.
- **Ghi ở lá thay vì ở mọi nút.** Trong cây theo [[concepts/start-index|Start Index]], mọi nút đều là một tập con. Chỉ ghi ở nút không còn con sẽ bỏ sót `{5}`, `{5, 1}` và nhiều tập khác.
- **Gộp tập có giá trị trùng.** Đề tính mọi cách chọn theo vị trí. `[1, 1]` có bốn tập với XOR 0, 1, 1, 0, tổng 2, đúng bằng 1 · 2¹. Đừng áp dụng bỏ trùng như Subsets II.
- **Python quên `nonlocal`.** Trong hàm lồng, `total += cur` khiến `total` thành biến cục bộ, và lần đầu đọc nó ném `UnboundLocalError`. Bản Python khai báo `nonlocal total`.
- **PHP closure không bắt theo tham chiếu.** `use ($total)` chép giá trị lúc tạo closure, nên tổng bên ngoài vẫn là 0. Phải `use (&$total, &$walk)`; `$walk` cũng phải theo tham chiếu thì closure mới gọi lại được chính nó.
- **Go closure đệ quy.** `walk := func(...) { walk(...) }` không biên dịch được, vì `walk` chưa tồn tại khi vế phải được đọc. Khai báo `var walk func(start, cur int)` trước rồi mới gán.
- **Java lambda không sửa được biến cục bộ bên ngoài.** Biến bị bắt phải là "effectively final". Bản Java cho hàm `walk` trả về tổng của cả nhánh thay vì cộng dồn vào một biến chung.
- **Rust closure không tự gọi lại được.** Bản Rust dùng một `fn` lồng bên trong và truyền `nums` vào.
- **Thứ tự ưu tiên của `&` trong JavaScript và Java.** `mask & 1 << j !== 0` được đọc là `mask & ((1 << j) !== 0)`, vì so sánh mạnh hơn `&`. JavaScript cho kết quả sai mà không báo lỗi; Java báo lỗi kiểu. Luôn bọc ngoặc: `(mask & (1 << j)) !== 0`. Go thì `&` mạnh hơn `!=`, nên không gặp bẫy này.
- **`<<` trong JavaScript cắt về 32 bit có dấu.** Ở đây OR ≤ 31 và n ≤ 12 nên an toàn, nhưng `1 << 31` đã là số âm. Nếu đề cho mảng dài hơn, dùng `OR * 2 ** (n - 1)` hoặc `BigInt`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao cách quay lui ở đây không cần bước gỡ lựa chọn?
> Lời giải dở dang là một số `cur`, truyền theo giá trị. Mỗi lời gọi con nhận `cur ^ nums[i]` làm bản riêng, còn `cur` của nút cha không bị đổi. Subsets cần gỡ vì cả cây dùng chung một danh sách `path`.

> [!question]- `[2, 2, 2]` cho đáp án bao nhiêu? Tính bằng công thức rồi đối chiếu bằng tay.
> OR là 2, n = 3, nên 2 · 4 = 8. Bằng tay: tập lấy lẻ số phần tử có XOR 2, và có 3 + 1 = 4 tập như vậy (ba tập một phần tử và tập đủ ba), tổng 8.

> [!question]- Vì sao số tập con có bit b trong XOR không phụ thuộc vào m, số phần tử có bit b?
> Trong m phần tử có bit b, đúng một nửa số cách chọn lấy lẻ phần tử (với m ≥ 1). Các phần tử còn lại chọn tùy ý. Tích là 2ᵐ⁻¹ · 2ⁿ⁻ᵐ = 2ⁿ⁻¹, m triệt tiêu.

> [!question]- Nếu đề đổi XOR thành OR, tổng OR của mọi tập con còn tính được bằng một công thức gọn không?
> Được, cũng bằng cách đếm theo bit. Bit b bật trong OR của một tập khi tập đó lấy ít nhất một trong m phần tử có bit b, nên có 2ⁿ − 2ⁿ⁻ᵐ tập như vậy. Lần này số tập phụ thuộc m, nên phải đếm m cho từng bit.

## Tham khảo

- [LeetCode 1863, Sum of All Subset XOR Totals](https://leetcode.com/problems/sum-of-all-subset-xor-totals/)
- [Jeff Erickson, Algorithms, chương 2: Backtracking](https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf)
- [MDN, thứ tự ưu tiên toán tử trong JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence)
