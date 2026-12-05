---
title: "Perfect Squares"
description: "Tìm số ít nhất các số chính phương cộng ra n bằng ba lô không giới hạn, BFS theo tầng, rồi định lý bốn bình phương đưa về O(√n)."
date: 2026-12-05T10:10:00+07:00
tags: [algorithms, neetcode, dynamic-programming, knapsack, math]
type: problem
lc: 279
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/perfect-squares/
  - https://en.wikipedia.org/wiki/Lagrange%27s_four-square_theorem
  - https://en.wikipedia.org/wiki/Legendre%27s_three-square_theorem
---

> [!tldr] Đọc nhanh
> - Các số chính phương 1, 4, 9, … là các loại "đồng xu" dùng lại tùy ý, và đề hỏi số đồng ít nhất cộng ra `n`. Đó là [[problems/coin-change|Coin Change]] với mệnh giá là các bình phương.
> - Lấy bình phương lớn nhất còn vừa là sai: `12 = 9 + 1 + 1 + 1` (4 số) nhưng `12 = 4 + 4 + 4` (3 số). Tham lam sai ở 6 440 trên 10 000 giá trị đầu.
> - DP `best[i] = 1 + min(best[i − k²])` tốn `O(n√n)`. BFS trên phần còn thiếu dừng ở tầng đầu tiên chạm 0.
> - [[concepts/four-square-theorem|Định lý bốn bình phương]] nói đáp án luôn từ 1 đến 4. Kiểm 1, 4, rồi 2 theo thứ tự, còn lại là 3. Cả bài còn `O(√n)`.

> [!info] Bối cảnh
> Bài LeetCode 279 thuộc [[posts/2026-11-27-neetcode-knapsack|ga DP-03: Ba lô và đổi tiền]] trên **tuyến NeetCode: Quy hoạch động**. Ga đó đã giải Coin Change bằng ba lô không giới hạn. Bài này dùng cùng khuôn, rồi cho thấy một định lý số học thay được cả bảng. Bạn cần mảng, vòng lặp và hàng đợi.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Số chính phương** (perfect square): bình phương của một số nguyên, như 1, 4, 9, 16.
> - [[concepts/unbounded-knapsack|Ba lô không giới hạn]]: mỗi loại món dùng lại được nhiều lần.
> - [[concepts/breadth-first-search|BFS]]: duyệt theo tầng bằng hàng đợi, nên lần đầu chạm đích là đường ngắn nhất tính theo số bước.
> - [[concepts/four-square-theorem|Định lý bốn bình phương]]: mọi số tự nhiên là tổng của tối đa bốn số chính phương.
> - `isqrt`: căn bậc hai làm tròn xuống, tính trên số nguyên.

## Hình dung trước: trả tiền bằng xu hình vuông

Một xứ chỉ đúc xu mệnh giá 1, 4, 9, 16, 25, … Bạn cần trả đúng `n` đồng và muốn dùng ít xu nhất. Người bán hàng vội thì cứ nhặt xu to nhất còn vừa, nhưng cách đó không phải lúc nào cũng ít xu nhất. Một nhà toán học đứng cạnh nói: "Đừng tính nữa, không bao giờ cần quá bốn xu".

| Đời thường | Khái niệm |
|---|---|
| Xu mệnh giá 1, 4, 9, … | Các số chính phương `k²` |
| Số xu ít nhất để trả `i` đồng | `best[i]` |
| Nhặt xu to nhất còn vừa | Tham lam, sai |
| Ghi sẵn số xu cho mọi số tiền nhỏ hơn | DP ba lô không giới hạn |
| Thử mọi xu, mỗi lượt là một tầng | BFS trên phần còn thiếu |
| "Không bao giờ quá bốn xu" | Định lý bốn bình phương |

```mermaid
flowchart TB
  A["Cần trả n đồng"]
  B["Chọn xu cuối k²"]
  C["Còn thiếu n − k²"]
  D["best[n] = 1 + min<br/>trên mọi k"]
  A --> B --> C --> D
```

## Vấn đề: ít số chính phương nhất

Cho số nguyên `n` từ 1 đến 10⁴. Trả về số ít nhất các số chính phương (được lặp lại) có tổng bằng `n`. Ví dụ của mình: `n = 13` cần 2 số (`9 + 4`), `n = 43` cần 3 (`25 + 9 + 9`), `n = 7` cần 4 (`4 + 1 + 1 + 1`). Đề gốc ở [LeetCode 279](https://leetcode.com/problems/perfect-squares/).

## Cơ chế

### Vì sao tham lam sai

Nhặt bình phương lớn nhất còn vừa: `12 → 9`, còn 3, rồi `1 + 1 + 1`, tổng 4 số. Nhưng `4 + 4 + 4` chỉ cần 3. Nhặt 9 trước để lại phần dư 3, mà 3 lại cần ba số. File TypeScript chạy tham lam trên mọi `n` từ 1 đến 10 000 và đếm được 6 440 giá trị sai.

### Cách 1: ba lô không giới hạn

`best[0] = 0`. Với mỗi `i`, thử mọi số cuối `k²` (`k² ≤ i`): `best[i] = min(best[i], best[i − k²] + 1)`. Đúng vì cách tối ưu nào cho `i` cũng có một số cuối `k²`, và phần trước nó phải là cách tối ưu cho `i − k²`. Thời gian `O(n√n)`, khoảng 6,7 · 10⁵ phép so khi `n = 10⁴`. Bộ nhớ `O(n)`.

### Cách 2: BFS trên phần còn thiếu

Tầng 0 là `n`. Từ mỗi số `r` trong tầng, trừ mọi `k² ≤ r` để được tầng sau. Lần đầu chạm 0 ở tầng `d` thì `d` là đáp án, vì BFS đi hết tầng `d − 1` trước tầng `d`. Đánh dấu số đã gặp để không đưa cùng một phần dư vào hàng đợi hai lần. Trường hợp xấu nhất vẫn là `O(n√n)`, nhưng BFS dừng ngay khi tìm thấy, và đáp án không bao giờ quá 4.

```mermaid
flowchart TB
  A["Tầng 0: 12"]
  B["Tầng 1: 11, 8, 3"]
  C["Tầng 2: 10, 7, 2, 4, …"]
  D["Tầng 3: chạm 0<br/>(12 − 4 − 4 − 4)"]
  A --> B --> C --> D
```

### Cách 3: toán học

Hai định lý trả lời gần hết bài:

- **Lagrange (1770):** mọi số tự nhiên là tổng của bốn số chính phương (cho phép số 0). Vậy đáp án không quá 4.
- **Legendre (1798):** `n` là tổng của ba số chính phương khi và chỉ khi `n` **không** có dạng `4ᵃ(8b + 7)`.

Thuật toán, theo thứ tự:

| Bước | Kiểm | Đáp án |
|---|---|---|
| bước 1 | `n` là số chính phương | 1 |
| bước 2 | chia `n` cho 4 tới khi không chia hết, phần còn lại chia 8 dư 7 | 4 |
| bước 3 | có `k` để `n − k²` là số chính phương | 2 |
| bước 4 | không bước nào ở trên khớp | 3 |

Bước 2 đứng trước bước 3 vì số có dạng `4ᵃ(8b + 7)` không bao giờ là tổng hai bình phương, nên có thể trả 4 ngay. Bước 3 thử tối đa `√n` giá trị `k`, nên cả thuật toán tốn `O(√n)` thời gian và `O(1)` bộ nhớ. Trên 10 000 giá trị đầu, đáp án 1 xuất hiện 100 lần, 2 xuất hiện 2 649 lần, 3 xuất hiện 5 586 lần và 4 xuất hiện 1 665 lần.

### Đo ba cách

TypeScript trên Node 24, trung vị 7 lần chạy:

| n | Đáp án | DP | BFS | Toán |
|---|---:|---:|---:|---:|
| 9 999 | 4 | 2,52 ms | 0,38 ms | 0,0002 ms |
| 9 998 | 3 | 2,46 ms | 0,03 ms | 0,0004 ms |

Python chậm hơn nhiều với DP: `n = 9 999` mất 82 ms, còn cách toán mất 0,008 ms. Một lời giải Python chạy DP lại từ đầu cho mỗi ca kiểm thử có thể quá giờ trên LeetCode.

## Ví dụ chạy được

Các tab gồm DP và cách toán. File tải về còn có BFS (và tham lam trong bản TypeScript), và tự kiểm 13 ca: 12 giá trị chọn sẵn (cả ba cách phải cùng đáp án), cộng một ca đối chiếu cách toán với bảng DP trên mọi `n` từ 1 đến 10 000.

[TypeScript](../code/neetcode-perfect-squares/solution.ts) · [Python](../code/neetcode-perfect-squares/solution.py) · [Go](../code/neetcode-perfect-squares/solution.go) · [Java](../code/neetcode-perfect-squares/solution.java) · [JavaScript](../code/neetcode-perfect-squares/solution.js) · [PHP](../code/neetcode-perfect-squares/solution.php) · [Rust](../code/neetcode-perfect-squares/solution.rs)

```ts
// Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
function numSquaresDp(n: number): number {
  const best = Array<number>(n + 1).fill(Infinity)
  best[0] = 0
  for (let i = 1; i <= n; i++) {
    for (let k = 1; k * k <= i; k++) best[i] = Math.min(best[i], best[i - k * k] + 1)
  }
  return best[n]
}

// Cách 3: toán. Lagrange: mọi số là tổng tối đa 4 số chính phương.
// Legendre: cần đúng 4 khi và chỉ khi n = 4^a (8b + 7).
function isSquare(x: number): boolean {
  const r = Math.floor(Math.sqrt(x))
  return r * r === x
}

function numSquaresMath(n: number): number {
  if (isSquare(n)) return 1
  let m = n
  while (m % 4 === 0) m /= 4
  if (m % 8 === 7) return 4
  for (let k = 1; k * k <= n; k++) if (isSquare(n - k * k)) return 2
  return 3
}
```

```python
# Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
def num_squares_dp(n):
    best = [0] + [math.inf] * n
    for i in range(1, n + 1):
        k = 1
        while k * k <= i:
            best[i] = min(best[i], best[i - k * k] + 1)
            k += 1
    return best[n]

# Cách 3: toán. Lagrange: mọi số là tổng tối đa 4 số chính phương.
# Legendre: cần đúng 4 khi và chỉ khi n = 4^a (8b + 7).
def is_square(x):
    r = math.isqrt(x)
    return r * r == x

def num_squares_math(n):
    if is_square(n):
        return 1
    m = n
    while m % 4 == 0:
        m //= 4
    if m % 8 == 7:
        return 4
    k = 1
    while k * k <= n:
        if is_square(n - k * k):
            return 2
        k += 1
    return 3
```

```go
// Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
func numSquaresDp(n int) int {
	best := make([]int, n+1)
	for i := 1; i <= n; i++ {
		best[i] = math.MaxInt
		for k := 1; k*k <= i; k++ {
			best[i] = min(best[i], best[i-k*k]+1)
		}
	}
	return best[n]
}

// Cách 3: toán. Lagrange: mọi số là tổng tối đa 4 số chính phương.
// Legendre: cần đúng 4 khi và chỉ khi n = 4^a (8b + 7).
func isSquare(x int) bool {
	r := int(math.Sqrt(float64(x)))
	for r*r > x {
		r--
	}
	for (r+1)*(r+1) <= x {
		r++
	}
	return r*r == x
}

func numSquaresMath(n int) int {
	if isSquare(n) {
		return 1
	}
	m := n
	for m%4 == 0 {
		m /= 4
	}
	if m%8 == 7 {
		return 4
	}
	for k := 1; k*k <= n; k++ {
		if isSquare(n - k*k) {
			return 2
		}
	}
	return 3
}
```

```java
// Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
static int numSquaresDp(int n) {
    int[] best = new int[n + 1];
    for (int i = 1; i <= n; i++) {
        best[i] = Integer.MAX_VALUE;
        for (int k = 1; k * k <= i; k++) best[i] = Math.min(best[i], best[i - k * k] + 1);
    }
    return best[n];
}

// Cách 3: toán. Lagrange: mọi số là tổng tối đa 4 số chính phương.
// Legendre: cần đúng 4 khi và chỉ khi n = 4^a (8b + 7).
static boolean isSquare(int x) {
    int r = (int) Math.sqrt(x);
    return r * r == x;
}

static int numSquaresMath(int n) {
    if (isSquare(n)) return 1;
    int m = n;
    while (m % 4 == 0) m /= 4;
    if (m % 8 == 7) return 4;
    for (int k = 1; k * k <= n; k++) if (isSquare(n - k * k)) return 2;
    return 3;
}
```

```js
// Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
function numSquaresDp(n) {
  const best = Array(n + 1).fill(Infinity)
  best[0] = 0
  for (let i = 1; i <= n; i++) {
    for (let k = 1; k * k <= i; k++) best[i] = Math.min(best[i], best[i - k * k] + 1)
  }
  return best[n]
}

// Cách 3: toán. Lagrange: mọi số là tổng tối đa 4 số chính phương.
// Legendre: cần đúng 4 khi và chỉ khi n = 4^a (8b + 7).
function isSquare(x) {
  const r = Math.floor(Math.sqrt(x))
  return r * r === x
}

function numSquaresMath(n) {
  if (isSquare(n)) return 1
  let m = n
  while (m % 4 === 0) m /= 4
  if (m % 8 === 7) return 4
  for (let k = 1; k * k <= n; k++) if (isSquare(n - k * k)) return 2
  return 3
}
```

```php
// Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
function numSquaresDp(int $n): int
{
    $best = array_fill(0, $n + 1, PHP_INT_MAX);
    $best[0] = 0;
    for ($i = 1; $i <= $n; $i++) {
        for ($k = 1; $k * $k <= $i; $k++) $best[$i] = min($best[$i], $best[$i - $k * $k] + 1);
    }
    return $best[$n];
}

// Cách 3: toán. Lagrange: mọi số là tổng tối đa 4 số chính phương.
// Legendre: cần đúng 4 khi và chỉ khi n = 4^a (8b + 7).
function isSquare(int $x): bool
{
    $r = (int) sqrt($x);
    return $r * $r === $x;
}

function numSquaresMath(int $n): int
{
    if (isSquare($n)) return 1;
    $m = $n;
    while ($m % 4 === 0) $m = intdiv($m, 4);
    if ($m % 8 === 7) return 4;
    for ($k = 1; $k * $k <= $n; $k++) if (isSquare($n - $k * $k)) return 2;
    return 3;
}
```

```rust
// Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
fn num_squares_dp(n: i32) -> i32 {
    let n = n as usize;
    let mut best = vec![i32::MAX; n + 1];
    best[0] = 0;
    for i in 1..=n {
        let mut k = 1;
        while k * k <= i {
            best[i] = best[i].min(best[i - k * k] + 1);
            k += 1;
        }
    }
    best[n]
}

// Cách 3: toán. Lagrange: mọi số là tổng tối đa 4 số chính phương.
// Legendre: cần đúng 4 khi và chỉ khi n = 4^a (8b + 7).
fn is_square(x: i32) -> bool {
    let r = (x as f64).sqrt() as i32;
    r * r == x
}

fn num_squares_math(n: i32) -> i32 {
    if is_square(n) {
        return 1;
    }
    let mut m = n;
    while m % 4 == 0 {
        m /= 4;
    }
    if m % 8 == 7 {
        return 4;
    }
    let mut k = 1;
    while k * k <= n {
        if is_square(n - k * k) {
            return 2;
        }
        k += 1;
    }
    3
}
```

Bản TypeScript in:

```text
13/13 ca đúng
Tham lam sai ở 6440/10000 giá trị, ví dụ 12: tham lam 4, đúng 3
n = 9999 (đáp án 4): DP 2.52 ms, BFS 0.38 ms, toán 0.0002 ms
n = 9998 (đáp án 3): DP 2.46 ms, BFS 0.03 ms, toán 0.0004 ms
```

Bản Python in:

```text
13/13 ca đúng
n = 9999: DP 82 ms, toán 0.008 ms
```

Go, Java, JavaScript, PHP và Rust in `13/13 ca đúng`. Chạy bằng `node solution.ts`, `python3 solution.py`, `go run solution.go`, `java solution.java`, `node solution.js`, `php solution.php` hoặc `rustc --edition 2021 -O solution.rs -o /tmp/ps && /tmp/ps`.

## Hiểu lầm và bẫy hay gặp

- **Tham lam là đủ.** Sai ở 12, và ở 6 440 trên 10 000 giá trị đầu.
- **Đáp án có thể lớn cỡ √n.** Không bao giờ quá 4. Biết điều này, BFS chỉ cần tối đa bốn tầng.
- **Kiểm số chính phương bằng căn số thực.** Với `n ≤ 10⁴`, `Math.floor(Math.sqrt(x))` luôn đúng. Với số rất lớn (trên khoảng 2⁵²), căn số thực có thể lệch một đơn vị. Python có `math.isqrt` tính trên số nguyên. Bản Go của mình chỉnh lại `r` lên xuống một bước cho chắc.
- **Python và DP.** Vòng lặp lồng `O(n√n)` trong Python mất khoảng 80 ms cho một `n`. Cách toán, hoặc một bảng DP dùng chung cho mọi lần gọi, tránh được.
- **Thứ tự kiểm trong cách toán.** Nếu kiểm "tổng hai bình phương" sau khi đã trả 3 mặc định, mọi số cần 2 bị báo là 3. Kiểm 1, rồi 4, rồi 2, cuối cùng mới trả 3.
- **Quên chia hết cho 4.** `28 = 4 · 7` cần 4 số, nhưng `28 mod 8 = 4`. Phải chia hết thừa số 4 trước khi xét `mod 8`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao tham lam cho 4 số với `n = 12`?
> Nó lấy 9 trước, để lại 3, mà 3 chỉ viết được thành `1 + 1 + 1`. Cách tối ưu `4 + 4 + 4` không dùng 9.

> [!question]- Bài này khác Coin Change ở chỗ nào?
> Chỉ khác tập mệnh giá: các số chính phương không quá `n`. Luôn có xu 1 nên luôn có đáp án, không cần trả −1.

> [!question]- `n = 112` cần mấy số chính phương?
> `112 = 16 · 7 = 4² · 7`. Chia hết cho 4 còn 7, và `7 mod 8 = 7`, nên cần 4 số.

> [!question]- Vì sao BFS chỉ cần đánh dấu một mảng `n + 1` ô?
> Mọi phần còn thiếu nằm trong khoảng 0 đến `n`, và mỗi phần dư chỉ cần vào hàng đợi một lần, ở tầng nhỏ nhất.

## Tham khảo

- [LeetCode 279, đề gốc](https://leetcode.com/problems/perfect-squares/)
- [Định lý bốn bình phương của Lagrange (Wikipedia)](https://en.wikipedia.org/wiki/Lagrange%27s_four-square_theorem)
- [Định lý ba bình phương của Legendre (Wikipedia)](https://en.wikipedia.org/wiki/Legendre%27s_three-square_theorem)
