---
title: "N-th Tribonacci Number"
description: "Tính số Tribonacci thứ n bằng cách cộng ba số liền trước, và so vét cạn, memoization, bảng và ba biến cuộn."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming]
type: problem
lc: 1137
level: beginner
draft: false
sources:
  - https://leetcode.com/problems/n-th-tribonacci-number/
  - https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec19/
  - https://oeis.org/A000073
---

> [!tldr] Đọc nhanh
> - Dãy bắt đầu `T(0) = 0`, `T(1) = 1`, `T(2) = 1`. Từ đó mỗi số bằng tổng **ba** số liền trước: `T(n) = T(n−1) + T(n−2) + T(n−3)`.
> - Gọi đệ quy thẳng theo công thức làm số lời gọi tăng theo cấp số mũ: 56,8 triệu lời gọi ở n = 30. Ghi lại từng `T(i)` đưa việc tính về n − 2 lượt cộng.
> - Mỗi lượt chỉ đọc ba số gần nhất, nên ba biến là đủ. Phải tính tổng mới **trước** khi dịch cửa sổ.
> - Ở giới hạn đề, `T(37) = 2.082.876.103` vừa số nguyên có dấu 32 bit. `T(38)` đã tràn.

> [!info] Bối cảnh
> Bài LeetCode 1137, thuộc [[posts/2026-11-27-neetcode-linear-dp|ga DP-01: Truy hồi một chiều]] trên **tuyến NeetCode: Quy hoạch động**. Đây là [[problems/climbing-stairs|Climbing Stairs]] mở rộng từ hai lên ba số trước. Bạn chỉ cần biết vòng lặp, mảng và cách một hàm gọi lại chính nó.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/recurrence-relation|Truy hồi]] là công thức tính một số từ các số nhỏ hơn đã có. Ở đây là cộng ba số liền trước.
> - [[concepts/dp-state|Trạng thái DP]] là câu hỏi gắn với một chỉ số. Ở đây ô i trả lời "T(i) bằng bao nhiêu".
> - [[concepts/memoization|Memoization]] cất đáp án của một đối số để lần gọi sau đọc lại thay vì tính lại.
> - [[concepts/rolling-state|Trạng thái cuộn]] chỉ giữ những ô mà lượt sau còn đọc, ở đây là ba ô.
> - **Cấp số mũ** nghĩa là mỗi khi n tăng 1, công việc nhân lên một hệ số cố định, ở đây khoảng 1,84.
> - **Tràn số** là khi kết quả vượt giá trị lớn nhất kiểu số chứa được, ví dụ 2.147.483.647 với số nguyên có dấu 32 bit.

## Hình dung trước: sổ ghi ba trang gần nhất

Một thủ kho ghi sổ mỗi ngày. Quy tắc của kho: số trên trang hôm nay bằng tổng ba trang ngay trước. Ba trang đầu đã in sẵn 0, 1, 1. Muốn biết trang thứ n, thủ kho không cần lật lại cả cuốn. Anh chỉ cầm ba trang mới nhất, cộng lại, ghi trang mới, rồi bỏ trang cũ nhất.

| Đời thường | Khái niệm |
|---|---|
| Trang thứ i của sổ | Trạng thái `T(i)` |
| Quy tắc "cộng ba trang trước" | Truy hồi |
| Ba trang in sẵn 0, 1, 1 | Ca cơ sở |
| Ghi số lên trang rồi đọc lại khi cần | Memoization hoặc bảng |
| Chỉ cầm ba trang mới nhất trong tay | Ba biến cuộn |
| Cộng xong mới bỏ trang cũ | Tính trước, dịch sau |

```mermaid
flowchart TB
  A["Cầm ba trang mới nhất:<br/>a = T(i−3), b = T(i−2), c = T(i−1)"]
  B["Cộng: next = a + b + c"]
  C["Bỏ trang cũ nhất:<br/>a ← b, b ← c, c ← next"]
  D["Đã tới trang n?"]
  E["Trả về c"]
  A --> B --> C --> D
  D -- "chưa" --> B
  D -- "rồi" --> E
```

## Vấn đề: một số nguyên n, một số Tribonacci

Cho số nguyên n với 0 ≤ n ≤ 37. Trả về `T(n)` theo định nghĩa trên. Đề bảo đảm đáp án vừa số nguyên 32 bit, tức không quá 2³¹ − 1. Ví dụ dãy mở đầu là 0, 1, 1, 2, 4, 7, 13, 24, nên `T(6) = 13`. [Đề gốc LeetCode 1137](https://leetcode.com/problems/n-th-tribonacci-number/)

Mình từng nghĩ bài này chỉ cần dịch công thức thành hàm đệ quy. Nhưng với n = 37, hàm đó gọi chính nó vài tỉ lần. Vấn đề thật của bài là tránh tính lại cùng một `T(i)`.

## Cơ chế

### Cách 1: vét cạn theo công thức

Hàm `T(n)` gọi `T(n−1)`, `T(n−2)` và `T(n−3)`, rồi mỗi lời gọi lại tách ba. Cây gọi của `T(4)` đã gặp `T(2)` ba lần và `T(1)` hai lần:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 12, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  T4["T(4)"] --> T3["T(3)"]
  T4 --> T2a["T(2)"]
  T4 --> T1a["T(1)"]
  T3 --> T2b["T(2)"]
  T3 --> T1b["T(1)"]
  T3 --> T0["T(0)"]
```

Số lời gọi `C(n)` thỏa `C(n) = 1 + C(n−1) + C(n−2) + C(n−3)`, nên nó tăng cùng tốc độ với chính dãy Tribonacci, khoảng 1,84ⁿ. Hằng số 1,839… là nghiệm thực của `x³ = x² + x + 1`. Bộ nhớ là độ sâu ngăn xếp O(n).

### Cách 2: memoization

Mọi lời gọi `T(i)` cho cùng một kết quả, nên lần đầu tính xong mình ghi vào một bảng tra theo i. Lần sau gặp lại i thì đọc bảng. Mỗi i từ 3 đến n chỉ được tính một lần: O(n) thời gian, O(n) bộ nhớ cho bảng và ngăn xếp.

### Cách 3: điền bảng từ dưới lên

Đảo chiều: bắt đầu từ `[0, 1, 1]` và điền i = 3, 4, …, n. Ô i chỉ đọc ba ô nhỏ hơn đã có. Không còn đệ quy, nên không lo độ sâu ngăn xếp. Vẫn O(n) thời gian và O(n) bộ nhớ.

### Cách 4: ba biến cuộn

Lượt i chỉ đọc `T(i−1)`, `T(i−2)`, `T(i−3)`. Sau lượt này, `T(i−3)` không bao giờ được đọc nữa. Vì vậy mình chỉ giữ ba biến `a, b, c`. Bất biến trước lượt i là `a = T(i−3)`, `b = T(i−2)`, `c = T(i−1)`. Trong lượt i, tính `next = a + b + c`, rồi dịch `a ← b`, `b ← c`, `c ← next`. Hết vòng, `c = T(n)`.

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Vét cạn | khoảng 1,84ⁿ lời gọi | O(n) ngăn xếp |
| Memoization | O(n) | O(n) |
| Bảng từ dưới lên | O(n) | O(n) |
| Ba biến cuộn | O(n) | O(1) |

Có thể nhân ma trận 3×3 lũy thừa n để được O(log n) phép nhân. Với n ≤ 37, vòng lặp 35 lượt đã đủ nhanh, nên trang này không đi theo hướng đó.

### Đo: vét cạn so với vòng lặp

Đoạn đo trong `solution.ts` đếm lời gọi của vét cạn trên Node 24:

| n | Lời gọi của vét cạn | Thời gian | Lượt của vòng lặp |
|---|---|---|---|
| 20 | 128.287 | 0,7 ms | 18 |
| 25 | 2.700.421 | 7,6 ms | 23 |
| 30 | 56.843.233 | 167,6 ms | 28 |

Mỗi khi n tăng 5, số lời gọi nhân khoảng 21 lần, đúng với 1,84⁵. Nếu giữ tỉ lệ đó, n = 37 cần khoảng 4 tỉ lời gọi. Vòng lặp chỉ cần 35 lượt cộng.

## Ví dụ chạy được

[TypeScript](../code/neetcode-n-th-tribonacci-number/solution.ts) · [Python](../code/neetcode-n-th-tribonacci-number/solution.py) · [Go](../code/neetcode-n-th-tribonacci-number/solution.go) · [Java](../code/neetcode-n-th-tribonacci-number/solution.java) · [JavaScript](../code/neetcode-n-th-tribonacci-number/solution.js) · [PHP](../code/neetcode-n-th-tribonacci-number/solution.php) · [Rust](../code/neetcode-n-th-tribonacci-number/solution.rs)

```ts
// Cách 1: vét cạn, gọi thẳng theo công thức. Số lời gọi tăng theo cấp số mũ.
function bruteForce(n: number): number {
    if (n === 0) return 0
    if (n <= 2) return 1
    return bruteForce(n - 1) + bruteForce(n - 2) + bruteForce(n - 3)
}

// Cách 2: memoization, mỗi n chỉ tính một lần.
function memoized(n: number, memo: Map<number, number> = new Map()): number {
    if (n === 0) return 0
    if (n <= 2) return 1
    const saved = memo.get(n)
    if (saved !== undefined) return saved
    const answer = memoized(n - 1, memo) + memoized(n - 2, memo) + memoized(n - 3, memo)
    memo.set(n, answer)
    return answer
}

// Cách 3: điền bảng từ dưới lên.
function tabulated(n: number): number {
    const t = [0, 1, 1]
    for (let i = 3; i <= n; i++) t[i] = t[i - 1] + t[i - 2] + t[i - 3]
    return t[n]
}

// Cách 4: giữ ba số gần nhất. O(n) thời gian, O(1) bộ nhớ.
function tribonacci(n: number): number {
    if (n === 0) return 0
    let a = 0, b = 1, c = 1 // T(i-3), T(i-2), T(i-1) trước lượt i
    for (let i = 3; i <= n; i++) {
        const next = a + b + c // tính trước, rồi mới dịch cửa sổ
        a = b
        b = c
        c = next
    }
    return c
}
```

```python
# Cách 1: vét cạn, gọi thẳng theo công thức. Số lời gọi tăng theo cấp số mũ.
def brute_force(n: int) -> int:
    if n == 0:
        return 0
    if n <= 2:
        return 1
    return brute_force(n - 1) + brute_force(n - 2) + brute_force(n - 3)


# Cách 2: memoization, mỗi n chỉ tính một lần.
@lru_cache(maxsize=None)
def memoized(n: int) -> int:
    if n == 0:
        return 0
    if n <= 2:
        return 1
    return memoized(n - 1) + memoized(n - 2) + memoized(n - 3)


# Cách 3: điền bảng từ dưới lên.
def tabulated(n: int) -> int:
    t = [0, 1, 1]
    for i in range(3, n + 1):
        t.append(t[i - 1] + t[i - 2] + t[i - 3])
    return t[n]


# Cách 4: giữ ba số gần nhất. O(n) thời gian, O(1) bộ nhớ.
def tribonacci(n: int) -> int:
    if n == 0:
        return 0
    a, b, c = 0, 1, 1  # T(i-3), T(i-2), T(i-1) trước lượt i
    for _ in range(3, n + 1):
        a, b, c = b, c, a + b + c  # vế phải tính xong mới gán
    return c
```

```go
// Cách 1: vét cạn, gọi thẳng theo công thức. Số lời gọi tăng theo cấp số mũ.
func bruteForce(n int) int {
	if n == 0 {
		return 0
	}
	if n <= 2 {
		return 1
	}
	return bruteForce(n-1) + bruteForce(n-2) + bruteForce(n-3)
}

// Cách 2: memoization, mỗi n chỉ tính một lần.
func memoized(n int, memo map[int]int) int {
	if n == 0 {
		return 0
	}
	if n <= 2 {
		return 1
	}
	if v, ok := memo[n]; ok {
		return v
	}
	v := memoized(n-1, memo) + memoized(n-2, memo) + memoized(n-3, memo)
	memo[n] = v
	return v
}

// Cách 3: điền bảng từ dưới lên.
func tabulated(n int) int {
	t := []int{0, 1, 1}
	for i := 3; i <= n; i++ {
		t = append(t, t[i-1]+t[i-2]+t[i-3])
	}
	return t[n]
}

// Cách 4: giữ ba số gần nhất. O(n) thời gian, O(1) bộ nhớ.
func tribonacci(n int) int {
	if n == 0 {
		return 0
	}
	a, b, c := 0, 1, 1 // T(i-3), T(i-2), T(i-1) trước lượt i
	for i := 3; i <= n; i++ {
		a, b, c = b, c, a+b+c // vế phải tính xong mới gán
	}
	return c
}
```

```java
// Cách 1: vét cạn, gọi thẳng theo công thức. Số lời gọi tăng theo cấp số mũ.
static int bruteForce(int n) {
    if (n == 0) return 0;
    if (n <= 2) return 1;
    return bruteForce(n - 1) + bruteForce(n - 2) + bruteForce(n - 3);
}

// Cách 2: memoization, mỗi n chỉ tính một lần.
static int memoized(int n, Map<Integer, Integer> memo) {
    if (n == 0) return 0;
    if (n <= 2) return 1;
    Integer saved = memo.get(n);
    if (saved != null) return saved;
    int answer = memoized(n - 1, memo) + memoized(n - 2, memo) + memoized(n - 3, memo);
    memo.put(n, answer);
    return answer;
}

// Cách 3: điền bảng từ dưới lên.
static int tabulated(int n) {
    int[] t = new int[Math.max(3, n + 1)];
    t[1] = t[2] = 1;
    for (int i = 3; i <= n; i++) t[i] = t[i - 1] + t[i - 2] + t[i - 3];
    return t[n];
}

// Cách 4: giữ ba số gần nhất. O(n) thời gian, O(1) bộ nhớ.
static int tribonacci(int n) {
    if (n == 0) return 0;
    int a = 0, b = 1, c = 1; // T(i-3), T(i-2), T(i-1) trước lượt i
    for (int i = 3; i <= n; i++) {
        int next = a + b + c; // tính trước, rồi mới dịch cửa sổ
        a = b;
        b = c;
        c = next;
    }
    return c;
}
```

```js
// Cách 1: vét cạn, gọi thẳng theo công thức. Số lời gọi tăng theo cấp số mũ.
function bruteForce(n) {
    if (n === 0) return 0
    if (n <= 2) return 1
    return bruteForce(n - 1) + bruteForce(n - 2) + bruteForce(n - 3)
}

// Cách 2: memoization, mỗi n chỉ tính một lần.
function memoized(n, memo = new Map()) {
    if (n === 0) return 0
    if (n <= 2) return 1
    const saved = memo.get(n)
    if (saved !== undefined) return saved
    const answer = memoized(n - 1, memo) + memoized(n - 2, memo) + memoized(n - 3, memo)
    memo.set(n, answer)
    return answer
}

// Cách 3: điền bảng từ dưới lên.
function tabulated(n) {
    const t = [0, 1, 1]
    for (let i = 3; i <= n; i++) t[i] = t[i - 1] + t[i - 2] + t[i - 3]
    return t[n]
}

// Cách 4: giữ ba số gần nhất. O(n) thời gian, O(1) bộ nhớ.
function tribonacci(n) {
    if (n === 0) return 0
    let a = 0, b = 1, c = 1 // T(i-3), T(i-2), T(i-1) trước lượt i
    for (let i = 3; i <= n; i++) {
        const next = a + b + c // tính trước, rồi mới dịch cửa sổ
        a = b
        b = c
        c = next
    }
    return c
}
```

```php
<?php
// Cách 1: vét cạn, gọi thẳng theo công thức. Số lời gọi tăng theo cấp số mũ.
function bruteForce(int $n): int {
    if ($n === 0) return 0;
    if ($n <= 2) return 1;
    return bruteForce($n - 1) + bruteForce($n - 2) + bruteForce($n - 3);
}

// Cách 2: memoization, mỗi n chỉ tính một lần. $memo truyền theo tham chiếu.
function memoized(int $n, array &$memo): int {
    if ($n === 0) return 0;
    if ($n <= 2) return 1;
    if (isset($memo[$n])) return $memo[$n];
    return $memo[$n] = memoized($n - 1, $memo) + memoized($n - 2, $memo) + memoized($n - 3, $memo);
}

// Cách 3: điền bảng từ dưới lên.
function tabulated(int $n): int {
    $t = [0, 1, 1];
    for ($i = 3; $i <= $n; $i++) $t[$i] = $t[$i - 1] + $t[$i - 2] + $t[$i - 3];
    return $t[$n];
}

// Cách 4: giữ ba số gần nhất. O(n) thời gian, O(1) bộ nhớ.
function tribonacci(int $n): int {
    if ($n === 0) return 0;
    [$a, $b, $c] = [0, 1, 1]; // T(i-3), T(i-2), T(i-1) trước lượt i
    for ($i = 3; $i <= $n; $i++) {
        [$a, $b, $c] = [$b, $c, $a + $b + $c]; // vế phải tính xong mới gán
    }
    return $c;
}
```

```rust
// Cách 1: vét cạn, gọi thẳng theo công thức. Số lời gọi tăng theo cấp số mũ.
fn brute_force(n: i32) -> i32 {
    match n {
        0 => 0,
        1 | 2 => 1,
        _ => brute_force(n - 1) + brute_force(n - 2) + brute_force(n - 3),
    }
}

// Cách 2: memoization, mỗi n chỉ tính một lần.
fn memoized(n: i32, memo: &mut HashMap<i32, i32>) -> i32 {
    if n == 0 {
        return 0;
    }
    if n <= 2 {
        return 1;
    }
    if let Some(&v) = memo.get(&n) {
        return v;
    }
    let v = memoized(n - 1, memo) + memoized(n - 2, memo) + memoized(n - 3, memo);
    memo.insert(n, v);
    v
}

// Cách 3: điền bảng từ dưới lên.
fn tabulated(n: i32) -> i32 {
    let n = n as usize;
    let mut t = vec![0, 1, 1];
    for i in 3..=n {
        t.push(t[i - 1] + t[i - 2] + t[i - 3]);
    }
    t[n]
}

// Cách 4: giữ ba số gần nhất. O(n) thời gian, O(1) bộ nhớ.
fn tribonacci(n: i32) -> i32 {
    if n == 0 {
        return 0;
    }
    let (mut a, mut b, mut c) = (0, 1, 1); // T(i-3), T(i-2), T(i-1) trước lượt i
    for _ in 3..=n {
        (a, b, c) = (b, c, a + b + c); // vế phải tính xong mới gán
    }
    c
}
```

Mỗi file kiểm 7 ca. Sáu ca cố định gồm n = 0, 1, 2, 4, 25 và 37. Ca thứ bảy chạy mọi cách trên cả miền 0..37 và đòi chúng khớp nhau. Vét cạn chỉ được chạy tới n = 25 (Python và PHP tới 20–22) để bộ kiểm xong trong vài giây. Kết quả của cả bảy ngôn ngữ:

```text
7/7 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên:

```text
n=20: vét cạn 128287 lời gọi, 0.7 ms; vòng lặp 18 lượt
n=25: vét cạn 2700421 lời gọi, 7.6 ms; vòng lặp 23 lượt
n=30: vét cạn 56843233 lời gọi, 167.6 ms; vòng lặp 28 lượt
```

## Hiểu lầm và bẫy hay gặp

- **Viết ca cơ sở sai.** `T(0) = 0` nhưng `T(1) = T(2) = 1`. Nếu chỉ viết `if n < 2 return n`, hàm tính `T(2) = T(1) + T(0) + T(−1) = 1 + 0 + (−1) = 0` và mọi số sau đều lệch (bản sai cho `T(4) = 2` thay vì 4).
- **Dịch biến trước khi cộng.** Nếu gán `a = b` rồi mới tính `a + b + c`, tổng đọc hai lần cùng một số. Tính `next` trước, hoặc gán đồng thời như `a, b, c = b, c, a + b + c` trong Python và Go, hay `(a, b, c) = (b, c, a + b + c)` trong Rust.
- **Nghĩ rằng đệ quy "chỉ chậm một chút".** Mỗi n thêm 1, vét cạn chậm thêm khoảng 1,84 lần. Ở n = 30 nó đã mất 167 ms, còn n = 37 cần khoảng 4 tỉ lời gọi.
- **Tràn số khi mở rộng giới hạn.** `T(38) = 3.831.006.429` vượt 2³¹ − 1. Java `int` sẽ quay vòng thành số âm mà không báo lỗi. Rust `i32` gây panic ở bản debug nhưng quay vòng im lặng khi build với `-O`. Go `int` là 64 bit trên máy 64 bit nên chưa tràn. JavaScript tính đúng tới 2⁵³, Python không giới hạn.
- **PHP truyền mảng theo giá trị.** Hàm memo nhận `array $memo` sẽ ghi vào bản sao và mất hết kết quả khi trả về. Phải khai báo `array &$memo`.
- **Python `lru_cache` sống suốt chương trình.** Bộ nhớ đệm trên hàm toàn cục được dùng lại giữa các lần gọi. Ở đây điều đó vô hại vì `T(i)` không đổi. Với bài có tham số khác nhau giữa các lần chạy, cần `cache_clear()` hoặc memo cục bộ.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao vét cạn gọi khoảng 1,84ⁿ lần mà không phải 3ⁿ?
> Ba nhánh có độ sâu khác nhau: nhánh `n−3` cạn nhanh hơn nhánh `n−1`. Số lời gọi thỏa cùng truy hồi với dãy Tribonacci, nên tăng theo nghiệm của `x³ = x² + x + 1`, khoảng 1,839.

> [!question]- Sau lượt i của bản cuộn, vì sao bỏ được T(i−3)?
> Lượt i+1 đọc `T(i)`, `T(i−1)`, `T(i−2)`. Không lượt nào sau đó đọc `T(i−3)`.

> [!question]- Nếu đề cho n tới 100, cần đổi gì?
> Kết quả vượt cả 64 bit. Cần số nguyên lớn: `BigInt` trong JavaScript và TypeScript, `BigInteger` trong Java, `math/big` trong Go. Python không cần đổi.

## Tham khảo

- [LeetCode 1137, N-th Tribonacci Number](https://leetcode.com/problems/n-th-tribonacci-number/)
- [MIT 6.006, bài giảng về bài toán con và memoization](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec19/)
- [OEIS A000073, dãy Tribonacci](https://oeis.org/A000073)
