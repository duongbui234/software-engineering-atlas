---
title: "Rotate Array"
description: "Xoay mảng sang phải k bước ngay trên chính nó: rút k về k mod n, rồi đảo cả mảng và đảo từng khúc, hoặc đi theo gcd(n, k) vòng đổi chỗ. Cả hai đều O(n) thời gian, O(1) bộ nhớ phụ."
date: 2026-12-09
tags: [algorithms, neetcode, arrays, in-place, two-pointers]
type: problem
lc: 189
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/rotate-array/
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#arraycopy(java.lang.Object,int,java.lang.Object,int,int)
  - https://doc.rust-lang.org/std/primitive.slice.html#method.rotate_right
---

> [!tldr] Đọc nhanh
> - Xoay phải k bước nghĩa là số ở ô i chuyển tới ô `(i + k) mod n`. Xoay n bước là về chỗ cũ, nên việc đầu tiên luôn là `k %= n`.
> - Mảng phụ thì dễ: ghi từng số vào chỗ mới, rồi chép lại. O(n) thời gian nhưng tốn O(n) bộ nhớ.
> - Cách tại chỗ gọn nhất là [[concepts/reversal-rotation|ba lần đảo]]: đảo cả mảng, đảo k số đầu, đảo n − k số còn lại. Mỗi lần đảo là hai con trỏ đi vào giữa.
> - Cách tại chỗ thứ hai đi theo vòng: cầm một số, đặt nó vào chỗ mới, cầm số bị đẩy ra, đi tiếp. Có đúng gcd(n, k) vòng. Chỉ đi một vòng là sai khi gcd > 1.

> [!info] Bối cảnh
> Đây là bài LeetCode 189, thuộc [[posts/2026-12-09-neetcode-in-place-sorting|ga 08: Sắp xếp và đổi chỗ tại chỗ]] trên **tuyến NeetCode: Mảng và chuỗi**. Ga này dạy cách sắp lại mảng mà không xin thêm mảng mới. Ở bài này, thứ cần sắp lại là thứ tự vòng của các phần tử, chứ không phải giá trị. Bạn chỉ cần biết mảng, vòng lặp, phép chia lấy dư và phép đổi chỗ hai phần tử.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Xoay phải k bước** (rotate right): k số cuối mảng chuyển lên đầu, các số còn lại lùi sang phải, giữ nguyên thứ tự.
> - **Phép chia lấy dư** `a mod n` (`a % n`) cho phần dư khi chia a cho n. Ở đây nó "quấn vòng" chỉ số vượt cuối mảng về đầu.
> - [[concepts/two-pointers|Two Pointers]] (hai con trỏ) là hai chỉ số đi về phía nhau. Đảo một đoạn mảng là đổi chỗ hai đầu rồi cùng bước vào trong.
> - [[concepts/reversal-rotation|Reversal Rotation]] là xoay mảng bằng ba lần đảo đoạn.
> - [[concepts/euclidean-algorithm|Ước chung lớn nhất]] `gcd(n, k)` là số lớn nhất chia hết cả n và k. Nó quyết định số vòng của cách đi theo vòng.

## Hình dung trước: dời sách trên một kệ chật

Một kệ sách có n cuốn xếp sát nhau, không còn chỗ trống, cũng không có kệ phụ. Chủ tiệm muốn k cuốn cuối kệ lên đầu kệ, phần còn lại lùi về sau, và thứ tự trong từng phần không đổi. Lấy hết sách xuống sàn rồi xếp lại thì dễ, nhưng tốn cả một khoảng sàn bằng cái kệ.

Có một mẹo chỉ cần hai tay. Đầu tiên lật ngược cả dãy: cuốn cuối thành cuốn đầu. Lúc này k cuốn cần lên đầu đã ở đầu, chỉ có điều bị ngược thứ tự. Phần còn lại cũng ngược. Lật ngược riêng k cuốn đầu, rồi lật ngược riêng phần sau, là xong. Mỗi lần lật chỉ là cầm cuốn ở hai đầu đổi cho nhau, rồi cùng bước vào trong.

| Đời thường | Khái niệm |
|---|---|
| Kệ n cuốn, không chỗ trống | Mảng n phần tử, xoay tại chỗ |
| k cuốn cuối lên đầu kệ | Xoay phải k bước |
| Xoay n cuốn là về như cũ | `k %= n` |
| Bày hết ra sàn rồi xếp lại | Mảng phụ, O(n) bộ nhớ |
| Lật ngược cả dãy | Đảo cả mảng |
| Lật riêng từng phần | Đảo k số đầu, đảo n − k số sau |
| Hai tay đổi hai cuốn ở hai đầu | [[concepts/two-pointers\|Hai con trỏ]] |
| Cầm một cuốn, đặt vào chỗ mới, cầm cuốn bị đẩy ra | Đi theo vòng |

```mermaid
flowchart TB
  A["1 2 3 4 5 6 7<br/>k = 3"]
  B["Đảo cả mảng<br/>7 6 5 4 3 2 1"]
  C["Đảo 3 số đầu<br/>5 6 7 4 3 2 1"]
  D["Đảo 4 số sau<br/>5 6 7 1 2 3 4"]
  A --> B --> C --> D
```

## Vấn đề: xoay tại chỗ

Cho mảng `nums` độ dài n với 1 ≤ n ≤ 10⁵, các phần tử là số nguyên 32 bit có dấu, và số bước k với 0 ≤ k ≤ 10⁵. Xoay mảng sang phải k bước, sửa thẳng trên `nums`, không trả về gì. Đề gợi ý tìm cách dùng O(1) bộ nhớ phụ. [Đề gốc LeetCode 189](https://leetcode.com/problems/rotate-array/)

Với `[1, 2, 3, 4, 5, 6, 7]` và k = 3, kết quả là `[5, 6, 7, 1, 2, 3, 4]`. Với `[1, 2]` và k = 3, xoay 2 bước là về như cũ, nên chỉ còn 1 bước thật: `[2, 1]`. Chú ý k có thể lớn hơn n nhiều lần.

Mình từng nghĩ xoay tại chỗ thì phải dời từng phần tử một bước, làm k lần. Hóa ra nhìn kết quả theo hai khúc thì dễ hơn. Gọi A là n − k số đầu, B là k số cuối. Mảng là `A B` và kết quả là `B A`. Xoay mảng chỉ là đổi chỗ hai khúc liền nhau có độ dài khác nhau.

## Cơ chế

### Cách 1: xoay từng bước, k lần

Mỗi bước nhấc số cuối ra, dời cả mảng sang phải một ô (đi từ cuối về đầu để không ghi đè), rồi đặt số vừa nhấc vào ô 0. Làm `k mod n` lần.

Thời gian O(n · k), bộ nhớ O(1). Với n = 10⁵ và k = 5 · 10⁴, đó là 5 · 10⁹ phép gán, quá chậm.

### Cách 2: mảng phụ

Số ở ô i đi tới ô `(i + k) mod n`. Ghi hết vào một mảng mới `out`, rồi chép `out` ngược vào `nums`. Phép chia lấy dư lo luôn chuyện k lớn hơn n.

Thời gian O(n), bộ nhớ O(n). Bước chép ngược là bắt buộc: đề kiểm chính mảng `nums`, và gán `nums = out` trong hàm chỉ đổi biến cục bộ (xem phần bẫy).

### Cách 3: ba lần đảo

Đây là [[concepts/reversal-rotation|Reversal Rotation]]. Gọi `rev(X)` là X viết ngược. Mảng là `A B`, cần ra `B A`:

1. Đảo cả mảng: `rev(A B) = rev(B) rev(A)`. Đảo một chuỗi ghép thì hai khúc đổi chỗ, và mỗi khúc cũng bị ngược.
2. Đảo k số đầu: `rev(rev(B)) = B`.
3. Đảo n − k số còn lại: `rev(rev(A)) = A`.

Kết quả là `B A`. Mỗi lần đảo một đoạn `[lo, hi]` là [[concepts/two-pointers|hai con trỏ]]: đổi chỗ `nums[lo]` và `nums[hi]`, rồi `lo++`, `hi--`, tới khi gặp nhau. Ba lần đảo đổi chỗ tổng cộng khoảng `n/2 + k/2 + (n − k)/2 = n` cặp, nên thời gian O(n) và bộ nhớ O(1).

Thứ tự đảo quyết định hướng xoay. Đảo cả mảng **trước** rồi đảo hai khúc `[0, k)` và `[k, n)` cho xoay phải. Đảo hai khúc `[0, k)` và `[k, n)` trước rồi mới đảo cả mảng cho xoay **trái** k bước.

### Cách 4: đi theo vòng

Không đảo, mà đặt từng số thẳng vào chỗ cuối cùng của nó. Bắt đầu ở ô `start = 0`, cầm số ở đó. Đặt nó vào ô `(start + k) mod n`, cầm số vừa bị đẩy ra, đặt tiếp vào ô sau đó k bước, cứ thế tới khi quay về `start`. Mỗi số chỉ bị ghi đúng một lần.

Một vòng có đi qua hết mọi ô không? Không phải lúc nào cũng vậy. Từ `start`, các ô đi qua là `start + m·k mod n`. Chúng chính là các ô `start + m·g mod n`, với `g = gcd(n, k)`. Vậy một vòng có `n / g` ô, và cần đúng g vòng, bắt đầu ở 0, 1, …, g − 1. Với n = 6 và k = 2, g = 2: vòng từ ô 0 đi `0 → 2 → 4 → 0`, vòng từ ô 1 đi `1 → 3 → 5 → 1`. Code trong bài không tính gcd. Nó đếm số lần đặt, và mở vòng mới ở `start + 1` tới khi đủ n lần. Bản Python thì dùng thẳng `math.gcd`.

```mermaid
flowchart TB
  subgraph V1["vòng từ ô 0"]
    direction LR
    a0["ô 0"] --> a2["ô 2"] --> a4["ô 4"] --> a0
  end
  subgraph V2["vòng từ ô 1"]
    direction LR
    b1["ô 1"] --> b3["ô 3"] --> b5["ô 5"] --> b1
  end
  V1 ~~~ V2
```

Thời gian O(n), bộ nhớ O(1), và chỉ n lần ghi, ít hơn ba lần đảo (n lần đổi chỗ, tức 2n lần ghi). Đổi lại, cách này nhảy cóc k ô mỗi bước, nên kém thân thiện với bộ nhớ đệm của CPU hơn hai con trỏ đi tuần tự.

| Cách | Thời gian | Bộ nhớ phụ | Ghi chú |
|---|---|---|---|
| Xoay từng bước | O(n · k) | O(1) | chậm khi k lớn |
| Mảng phụ | O(n) | O(n) | dễ viết nhất |
| Ba lần đảo | O(n) | O(1) | n lần đổi chỗ, đi tuần tự |
| Đi theo vòng | O(n) | O(1) | n lần ghi, nhảy cóc k ô |

Thư viện chuẩn có sẵn phép này. Rust có `slice::rotate_right`. C++ có `std::rotate`, xoay trái về một vị trí giữa cho trước.

### Đo: bốn cách

Đoạn đo cuối `solution.ts`, Node 24, mảng `0..n−1`, chỉ tính thời gian xoay:

| Đầu vào | Cách | Thời gian mỗi lần |
|---|---|---|
| n = 10⁴, k = 5000 | Xoay từng bước | khoảng 40 ms |
| n = 10⁴, k = 5000 | Ba lần đảo | khoảng 0,2 ms |
| n = 10⁶, k = 333333 | Mảng phụ | khoảng 15 ms |
| n = 10⁶, k = 333333 | Ba lần đảo | khoảng 10 ms |
| n = 10⁶, k = 333333 | Đi theo vòng | khoảng 14 ms |

Ở n = 10⁴, xoay từng bước đã chậm hơn ba lần đảo khoảng 200 lần, vì nó làm 5 · 10⁷ phép gán. Ở n = 10⁶, ba cách O(n) cùng cỡ. Ba lần đảo nhanh nhất ở lần đo này dù ghi nhiều hơn đi theo vòng. Mình đoán lý do là nó đọc ghi tuần tự. Mình chưa đo riêng hiệu ứng bộ nhớ đệm để chắc chắn.

## Ví dụ chạy được

[TypeScript](../code/neetcode-rotate-array/solution.ts) · [Python](../code/neetcode-rotate-array/solution.py) · [Go](../code/neetcode-rotate-array/solution.go) · [Java](../code/neetcode-rotate-array/solution.java) · [JavaScript](../code/neetcode-rotate-array/solution.js) · [PHP](../code/neetcode-rotate-array/solution.php) · [Rust](../code/neetcode-rotate-array/solution.rs)

```ts
// Cách 1: xoay từng bước, k lần. Mỗi bước nhấc số cuối, dời cả mảng sang phải một ô
// rồi đặt số đó vào đầu. O(n · k) thời gian, O(1) bộ nhớ phụ.
function rotateStep(nums: number[], k: number): void {
    const n = nums.length
    k %= n
    for (let s = 0; s < k; s++) {
        const last = nums[n - 1]
        for (let i = n - 1; i > 0; i--) nums[i] = nums[i - 1]
        nums[0] = last
    }
}

// Cách 2: mảng phụ. Số ở ô i đi tới ô (i + k) % n, rồi chép ngược vào nums.
// O(n) thời gian, O(n) bộ nhớ phụ.
function rotateCopy(nums: number[], k: number): void {
    const n = nums.length
    const out = new Array<number>(n)
    for (let i = 0; i < n; i++) out[(i + k) % n] = nums[i]
    for (let i = 0; i < n; i++) nums[i] = out[i] // gán `nums = out` chỉ đổi biến cục bộ
}

// Cách 3: ba lần đảo. Đảo cả mảng, rồi đảo k số đầu, rồi đảo n − k số còn lại.
// O(n) thời gian, O(1) bộ nhớ phụ.
function reverse(nums: number[], lo: number, hi: number): void {
    while (lo < hi) {
        ;[nums[lo], nums[hi]] = [nums[hi], nums[lo]]
        lo++
        hi--
    }
}

function rotate(nums: number[], k: number): void {
    const n = nums.length
    k %= n // k có thể lớn hơn n; xoay n bước là về chỗ cũ
    reverse(nums, 0, n - 1)
    reverse(nums, 0, k - 1)
    reverse(nums, k, n - 1)
}

// Cách 4: đi theo vòng. Cầm số ở ô start, đặt nó vào ô (start + k) % n, cầm số bị đẩy ra,
// cứ thế tới khi về lại start. Có gcd(n, k) vòng như vậy; đếm đủ n lần đặt là xong.
function rotateCycles(nums: number[], k: number): void {
    const n = nums.length
    k %= n
    let moved = 0
    for (let start = 0; moved < n; start++) {
        let cur = start
        let carry = nums[start]
        do {
            const next = (cur + k) % n
            const tmp = nums[next]
            nums[next] = carry
            carry = tmp
            cur = next
            moved++
        } while (cur !== start)
    }
}
```

```python
# Cách 1: xoay từng bước, k lần. Mỗi bước nhấc số cuối, dời cả mảng sang phải một ô
# rồi đặt số đó vào đầu. O(n · k) thời gian, O(1) bộ nhớ phụ.
def rotate_step(nums: list[int], k: int) -> None:
    n = len(nums)
    for _ in range(k % n):
        last = nums[n - 1]
        for i in range(n - 1, 0, -1):
            nums[i] = nums[i - 1]
        nums[0] = last


# Cách 2: mảng phụ, viết bằng lát cắt. Phải gán vào nums[:] để sửa chính danh sách
# được truyền vào; `nums = …` chỉ gắn tên cục bộ vào danh sách mới.
# O(n) thời gian, O(n) bộ nhớ phụ.
def rotate_copy(nums: list[int], k: int) -> None:
    k %= len(nums)
    nums[:] = nums[-k:] + nums[:-k]  # k = 0: nums[0:] + nums[:0], vẫn đúng


# Cách 3: ba lần đảo. Đảo cả mảng, rồi đảo k số đầu, rồi đảo n − k số còn lại.
# O(n) thời gian, O(1) bộ nhớ phụ.
def reverse(nums: list[int], lo: int, hi: int) -> None:
    while lo < hi:
        nums[lo], nums[hi] = nums[hi], nums[lo]
        lo += 1
        hi -= 1


def rotate(nums: list[int], k: int) -> None:
    n = len(nums)
    k %= n  # k có thể lớn hơn n; xoay n bước là về chỗ cũ
    reverse(nums, 0, n - 1)
    reverse(nums, 0, k - 1)
    reverse(nums, k, n - 1)


# Cách 4: đi theo vòng. Cầm số ở ô start, đặt nó vào ô (start + k) % n, cầm số bị đẩy ra,
# cứ thế tới khi về lại start. Có đúng gcd(n, k) vòng như vậy, bắt đầu ở 0, 1, …
def rotate_cycles(nums: list[int], k: int) -> None:
    n = len(nums)
    k %= n
    for start in range(gcd(n, k) if k else 0):
        cur, carry = start, nums[start]
        while True:
            nxt = (cur + k) % n
            nums[nxt], carry = carry, nums[nxt]
            cur = nxt
            if cur == start:
                break
```

```go
// Cách 1: xoay từng bước, k lần. Mỗi bước nhấc số cuối, dời cả mảng sang phải một ô
// rồi đặt số đó vào đầu. O(n · k) thời gian, O(1) bộ nhớ phụ.
func rotateStep(nums []int, k int) {
	n := len(nums)
	k %= n
	for s := 0; s < k; s++ {
		last := nums[n-1]
		for i := n - 1; i > 0; i-- {
			nums[i] = nums[i-1]
		}
		nums[0] = last
	}
}

// Cách 2: mảng phụ. Số ở ô i đi tới ô (i + k) % n, rồi chép ngược vào nums.
// O(n) thời gian, O(n) bộ nhớ phụ.
func rotateCopy(nums []int, k int) {
	n := len(nums)
	out := make([]int, n)
	for i, v := range nums {
		out[(i+k)%n] = v
	}
	copy(nums, out) // gán `nums = out` chỉ đổi slice header cục bộ
}

// Cách 3: ba lần đảo. Đảo cả mảng, rồi đảo k số đầu, rồi đảo n − k số còn lại.
// O(n) thời gian, O(1) bộ nhớ phụ.
func reverse(nums []int, lo, hi int) {
	for lo < hi {
		nums[lo], nums[hi] = nums[hi], nums[lo]
		lo++
		hi--
	}
}

func rotate(nums []int, k int) {
	n := len(nums)
	k %= n // k có thể lớn hơn n; xoay n bước là về chỗ cũ
	reverse(nums, 0, n-1)
	reverse(nums, 0, k-1)
	reverse(nums, k, n-1)
}

// Cách 4: đi theo vòng. Cầm số ở ô start, đặt nó vào ô (start + k) % n, cầm số bị đẩy ra,
// cứ thế tới khi về lại start. Có gcd(n, k) vòng như vậy; đếm đủ n lần đặt là xong.
func rotateCycles(nums []int, k int) {
	n := len(nums)
	k %= n
	moved := 0
	for start := 0; moved < n; start++ {
		cur, carry := start, nums[start]
		for {
			next := (cur + k) % n
			nums[next], carry = carry, nums[next]
			cur = next
			moved++
			if cur == start {
				break
			}
		}
	}
}
```

```java
// Cách 1: xoay từng bước, k lần. Mỗi bước nhấc số cuối, dời cả mảng sang phải một ô
// rồi đặt số đó vào đầu. O(n · k) thời gian, O(1) bộ nhớ phụ.
static void rotateStep(int[] nums, int k) {
    int n = nums.length;
    k %= n;
    for (int s = 0; s < k; s++) {
        int last = nums[n - 1];
        System.arraycopy(nums, 0, nums, 1, n - 1); // chép đè chồng lấn vẫn đúng
        nums[0] = last;
    }
}

// Cách 2: mảng phụ. Số ở ô i đi tới ô (i + k) % n, rồi chép ngược vào nums.
// O(n) thời gian, O(n) bộ nhớ phụ.
static void rotateCopy(int[] nums, int k) {
    int n = nums.length;
    int[] out = new int[n];
    for (int i = 0; i < n; i++) out[(i + k) % n] = nums[i];
    System.arraycopy(out, 0, nums, 0, n); // gán `nums = out` chỉ đổi tham chiếu cục bộ
}

// Cách 3: ba lần đảo. Đảo cả mảng, rồi đảo k số đầu, rồi đảo n − k số còn lại.
// O(n) thời gian, O(1) bộ nhớ phụ.
static void reverse(int[] nums, int lo, int hi) {
    while (lo < hi) {
        int tmp = nums[lo];
        nums[lo++] = nums[hi];
        nums[hi--] = tmp;
    }
}

static void rotate(int[] nums, int k) {
    int n = nums.length;
    k %= n; // k có thể lớn hơn n; xoay n bước là về chỗ cũ
    reverse(nums, 0, n - 1);
    reverse(nums, 0, k - 1);
    reverse(nums, k, n - 1);
}

// Cách 4: đi theo vòng. Cầm số ở ô start, đặt nó vào ô (start + k) % n, cầm số bị đẩy ra,
// cứ thế tới khi về lại start. Có gcd(n, k) vòng như vậy; đếm đủ n lần đặt là xong.
static void rotateCycles(int[] nums, int k) {
    int n = nums.length;
    k %= n;
    int moved = 0;
    for (int start = 0; moved < n; start++) {
        int cur = start, carry = nums[start];
        do {
            int next = (cur + k) % n;
            int tmp = nums[next];
            nums[next] = carry;
            carry = tmp;
            cur = next;
            moved++;
        } while (cur != start);
    }
}
```

```js
// Cách 1: xoay từng bước, k lần. Mỗi bước nhấc số cuối, dời cả mảng sang phải một ô
// rồi đặt số đó vào đầu. O(n · k) thời gian, O(1) bộ nhớ phụ.
function rotateStep(nums, k) {
    const n = nums.length
    k %= n
    for (let s = 0; s < k; s++) {
        const last = nums[n - 1]
        for (let i = n - 1; i > 0; i--) nums[i] = nums[i - 1]
        nums[0] = last
    }
}

// Cách 2: mảng phụ. Số ở ô i đi tới ô (i + k) % n, rồi chép ngược vào nums.
// O(n) thời gian, O(n) bộ nhớ phụ.
function rotateCopy(nums, k) {
    const n = nums.length
    const out = new Array(n)
    for (let i = 0; i < n; i++) out[(i + k) % n] = nums[i]
    for (let i = 0; i < n; i++) nums[i] = out[i] // gán `nums = out` chỉ đổi biến cục bộ
}

// Cách 3: ba lần đảo. Đảo cả mảng, rồi đảo k số đầu, rồi đảo n − k số còn lại.
// O(n) thời gian, O(1) bộ nhớ phụ.
function reverse(nums, lo, hi) {
    while (lo < hi) {
        ;[nums[lo], nums[hi]] = [nums[hi], nums[lo]]
        lo++
        hi--
    }
}

function rotate(nums, k) {
    const n = nums.length
    k %= n // k có thể lớn hơn n; xoay n bước là về chỗ cũ
    reverse(nums, 0, n - 1)
    reverse(nums, 0, k - 1)
    reverse(nums, k, n - 1)
}

// Cách 4: đi theo vòng. Cầm số ở ô start, đặt nó vào ô (start + k) % n, cầm số bị đẩy ra,
// cứ thế tới khi về lại start. Có gcd(n, k) vòng như vậy; đếm đủ n lần đặt là xong.
function rotateCycles(nums, k) {
    const n = nums.length
    k %= n
    let moved = 0
    for (let start = 0; moved < n; start++) {
        let cur = start
        let carry = nums[start]
        do {
            const next = (cur + k) % n
            const tmp = nums[next]
            nums[next] = carry
            carry = tmp
            cur = next
            moved++
        } while (cur !== start)
    }
}
```

```php
<?php
// Mảng PHP truyền theo giá trị: muốn sửa mảng của người gọi thì tham số phải là &$nums.

// Cách 1: xoay từng bước, k lần. Mỗi bước nhấc số cuối, dời cả mảng sang phải một ô
// rồi đặt số đó vào đầu. O(n · k) thời gian, O(1) bộ nhớ phụ.
function rotateStep(array &$nums, int $k): void {
    $n = count($nums);
    $k %= $n;
    for ($s = 0; $s < $k; $s++) {
        $last = $nums[$n - 1];
        for ($i = $n - 1; $i > 0; $i--) $nums[$i] = $nums[$i - 1];
        $nums[0] = $last;
    }
}

// Cách 2: mảng phụ. Số ở ô i đi tới ô (i + k) % n.
// O(n) thời gian, O(n) bộ nhớ phụ.
function rotateCopy(array &$nums, int $k): void {
    $n = count($nums);
    $out = array_fill(0, $n, 0); // tạo đủ ô trước để khóa đi theo thứ tự 0..n−1
    foreach ($nums as $i => $v) $out[($i + $k) % $n] = $v;
    $nums = $out; // với &$nums, gán này sửa mảng của người gọi
}

// Cách 3: ba lần đảo. Đảo cả mảng, rồi đảo k số đầu, rồi đảo n − k số còn lại.
// O(n) thời gian, O(1) bộ nhớ phụ.
function reverseRange(array &$nums, int $lo, int $hi): void {
    while ($lo < $hi) {
        [$nums[$lo], $nums[$hi]] = [$nums[$hi], $nums[$lo]];
        $lo++;
        $hi--;
    }
}

function rotate(array &$nums, int $k): void {
    $n = count($nums);
    $k %= $n; // k có thể lớn hơn n; xoay n bước là về chỗ cũ
    reverseRange($nums, 0, $n - 1);
    reverseRange($nums, 0, $k - 1);
    reverseRange($nums, $k, $n - 1);
}

// Cách 4: đi theo vòng. Cầm số ở ô start, đặt nó vào ô (start + k) % n, cầm số bị đẩy ra,
// cứ thế tới khi về lại start. Có gcd(n, k) vòng như vậy; đếm đủ n lần đặt là xong.
function rotateCycles(array &$nums, int $k): void {
    $n = count($nums);
    $k %= $n;
    $moved = 0;
    for ($start = 0; $moved < $n; $start++) {
        $cur = $start;
        $carry = $nums[$start];
        do {
            $next = ($cur + $k) % $n;
            [$nums[$next], $carry] = [$carry, $nums[$next]];
            $cur = $next;
            $moved++;
        } while ($cur !== $start);
    }
}
```

```rust
// Cách 1: xoay từng bước, k lần. Mỗi bước nhấc số cuối, dời cả mảng sang phải một ô
// rồi đặt số đó vào đầu. O(n · k) thời gian, O(1) bộ nhớ phụ.
fn rotate_step(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    let k = k as usize % n;
    for _ in 0..k {
        let last = nums[n - 1];
        for i in (1..n).rev() {
            nums[i] = nums[i - 1];
        }
        nums[0] = last;
    }
}

// Cách 2: mảng phụ. Số ở ô i đi tới ô (i + k) % n, rồi chép ngược vào nums.
// O(n) thời gian, O(n) bộ nhớ phụ.
fn rotate_copy(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    let k = k as usize % n;
    let mut out = vec![0; n];
    for (i, &v) in nums.iter().enumerate() {
        out[(i + k) % n] = v;
    }
    nums.copy_from_slice(&out);
}

// Cách 3: ba lần đảo. Đảo cả mảng, rồi đảo k số đầu, rồi đảo n − k số còn lại.
// O(n) thời gian, O(1) bộ nhớ phụ. reverse() của slice đảo tại chỗ.
fn rotate(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    let k = k as usize % n; // k có thể lớn hơn n; xoay n bước là về chỗ cũ
    nums.reverse();
    nums[..k].reverse();
    nums[k..].reverse();
}

// Cách 4: đi theo vòng. Cầm số ở ô start, đặt nó vào ô (start + k) % n, cầm số bị đẩy ra,
// cứ thế tới khi về lại start. Có gcd(n, k) vòng như vậy; đếm đủ n lần đặt là xong.
fn rotate_cycles(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    let k = k as usize % n;
    let mut moved = 0;
    let mut start = 0;
    while moved < n {
        let mut cur = start;
        let mut carry = nums[start];
        loop {
            let next = (cur + k) % n;
            std::mem::swap(&mut nums[next], &mut carry);
            cur = next;
            moved += 1;
            if cur == start {
                break;
            }
        }
        start += 1;
    }
}
```

Mỗi file kiểm 10 ca. Chín ca cố định gồm k = 0, k = n, k lớn hơn n (`[1, 2]` với k = 3, mảng 9 số với k = 100000), mảng một phần tử, và hai ca n = 6 với k = 2, k = 4, nơi gcd(n, k) = 2 nên cần hai vòng. Ca thứ mười sinh 500 mảng ngẫu nhiên với k từ 0 tới 39 bằng cùng một bộ sinh số Park-Miller ở mọi ngôn ngữ, và đòi bốn cách cho cùng kết quả. Kết quả của cả bảy ngôn ngữ:

```text
10/10 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên (một lần chạy):

```text
n=10000, k=5000: từng bước 39.19 ms, ba lần đảo 0.20 ms
n=1000000, k=333333: mảng phụ 14.59 ms
n=1000000, k=333333: ba lần đảo 9.29 ms
n=1000000, k=333333: đi theo vòng 14.71 ms
10/10 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Quên `k %= n`.** Với `[1, 2]` và k = 3, bước "đảo k số đầu" đảo đoạn `[0, 2]`, mà ô 2 không tồn tại. Python báo `IndexError: list index out of range`. JavaScript thì lặng lẽ đổi chỗ với `undefined` và nới mảng: mình chạy thử ra `[undefined, 1, 2]`, dài 3.
- **Gán lại biến thay vì sửa mảng.** Trong JS/TS, Java, Go và Python, `nums = out` chỉ làm biến cục bộ trỏ sang mảng mới. Mảng của người gọi không đổi, và bài trả sai dù hàm "đúng". Hãy chép từng ô, `System.arraycopy`, `copy(nums, out)`, hoặc `nums[:] = …` trong Python.
- **PHP truyền mảng theo giá trị.** Hàm nhận `array $nums` sửa một bản sao. Tham số phải là `array &$nums` thì mới sửa được mảng của người gọi.
- **Đi theo vòng chỉ một vòng.** Khi gcd(n, k) > 1, một vòng không đi hết mảng. Mình chạy thử với `[1, 2, 3, 4, 5, 6]` và k = 2: một vòng từ ô 0 cho `[5, 2, 1, 4, 3, 6]`, các ô lẻ còn nguyên. Phải đi đủ g vòng, hoặc đếm đủ n lần đặt.
- **Đảo sai thứ tự nên xoay sai hướng.** Đảo hai khúc `[0, k)`, `[k, n)` trước rồi mới đảo cả mảng là xoay trái. Kiểm bằng ví dụ `[1, 2, 3]`, k = 1: xoay phải phải ra `[3, 1, 2]`.
- **Python lát cắt và k.** `nums[-k:] + nums[:-k]` đúng với k = 0: `nums[-0:]` là cả mảng vì −0 bằng 0, còn `nums[:-0]` rỗng. Nhưng nó cần `k %= n` trước. Với `[1, 2]` và k = 3, `nums[-3:]` là cả mảng, `nums[:-3]` rỗng, kết quả `[1, 2]` thay vì `[2, 1]`, và không có lỗi nào báo ra.
- **Java `System.arraycopy` trên cùng một mảng.** Chép chồng lấn trong cùng mảng vẫn đúng, vì tài liệu Java bảo đảm nó chép như thể qua một mảng tạm. Vòng `for` tự viết đi từ trái sang thì không: nó ghi đè số chưa kịp đọc. Bản xoay từng bước tự viết vì thế đi từ cuối về đầu.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao ba lần đảo cho ra đúng kết quả xoay phải?
> Mảng là `A B` với B là k số cuối. Đảo cả mảng cho `rev(B) rev(A)`. Đảo lại khúc đầu (dài k) cho B, đảo lại khúc sau cho A. Kết quả là `B A`, đúng là xoay phải k bước.

> [!question]- Với n = 12 và k = 8, cách đi theo vòng có mấy vòng, mỗi vòng dài bao nhiêu?
> gcd(12, 8) = 4, nên có 4 vòng, mỗi vòng 12 / 4 = 3 ô. Ví dụ vòng từ ô 0 là `0 → 8 → 4 → 0`.

> [!question]- Muốn xoay **trái** k bước bằng ba lần đảo thì làm thế nào?
> Đảo k số đầu, đảo n − k số sau, rồi đảo cả mảng. Hoặc giữ nguyên code xoay phải và gọi với `n − (k mod n)` bước.

> [!question]- Khi nào nên chọn mảng phụ thay vì ba lần đảo?
> Khi bộ nhớ không bị giới hạn và người đọc code quan trọng hơn vài mili giây. Mảng phụ dễ đọc và khó sai. Ở n = 10⁶ nó chỉ chậm hơn ba lần đảo khoảng 1,5 lần trong lần đo ở trên.

## Tham khảo

- [LeetCode 189: Rotate Array](https://leetcode.com/problems/rotate-array/)
- [Java SE 21: System.arraycopy](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#arraycopy(java.lang.Object,int,java.lang.Object,int,int)). Phần mô tả trường hợp nguồn và đích là cùng một mảng.
- [Rust std: slice::rotate_right](https://doc.rust-lang.org/std/primitive.slice.html#method.rotate_right)
