---
title: "Longest Turbulent Subarray"
description: "Tìm đoạn liền dài nhất mà chiều so sánh đổi dấu ở mỗi bước, bằng hai bộ đếm lên và xuống hoặc một cửa sổ khởi động lại ngay chỗ gãy."
date: 2026-12-08
tags: [algorithms, neetcode, greedy, sliding-window]
type: problem
lc: 978
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/longest-turbulent-subarray/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/04-greedy.pdf
---

> [!tldr] Đọc nhanh
> - Một đoạn **gập ghềnh** (turbulent) là đoạn mà các bước lên, xuống luân phiên: `a < b > c < d …` hoặc `a > b < c > d …`. Hai số bằng nhau không có chiều, nên làm gãy đoạn.
> - Đi mảng một lượt, ở mỗi bước chỉ cần so chiều của cặp `(i − 1, i)` với cặp `(i − 2, i − 1)`.
> - Cách gọn nhất giữ một con số `start`: hai bước **cùng chiều** thì đoạn mới bắt đầu ở `i − 1` (cặp cuối vẫn dùng được), gặp **bằng nhau** thì bắt đầu ở `i`. O(n) thời gian, O(1) bộ nhớ.
> - Vét cạn dừng sớm nên trông nhanh trên dữ liệu ngẫu nhiên, nhưng trên mảng răng cưa `0, 1, 0, 1…` dài 20.000 phần tử nó mất khoảng 2 giây so với dưới 1 ms.

> [!info] Bối cảnh
> Bài LeetCode 978, thuộc [[posts/2026-11-28-neetcode-greedy-array|ga MISC-03: Tham lam trên mảng]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Ga này đi mảng một lượt với vài con số trong tay. Bài này giữ một con số, điểm đầu `start` của đoạn đang sống, và dời nó theo [[concepts/restart-argument|lý lẽ khởi động lại]]. Bạn chỉ cần biết mảng, vòng lặp và phép so sánh.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/restart-argument|Restart Argument]] (lý lẽ khởi động lại) là chứng minh rằng khi đoạn đang xét gãy ở i, không điểm đầu nào nằm trước chỗ gãy còn dùng được, nên bắt đầu lại ngay sát chỗ gãy.
> - [[concepts/kadane-algorithm|Kadane's Algorithm]] là bài mẫu của kiểu "giữ đoạn tốt nhất kết thúc ở i": đoạn kết thúc ở i hoặc nối tiếp đoạn kết thúc ở i − 1, hoặc bắt đầu lại.
> - **So sánh ba chiều** (`cmp`) trả 1 nếu `a > b`, −1 nếu `a < b`, 0 nếu bằng. Chiều của bước từ `arr[i − 1]` sang `arr[i]` là `cmp(arr[i], arr[i − 1])`.
> - **Đoạn con** (subarray) là một khúc liền của mảng, không được nhảy cóc.
> - **Mảng răng cưa** (zigzag) như `0, 1, 0, 1, …` là mảng mà cả mảng đã gập ghềnh.

## Hình dung trước: một con đường đèo

Mình đi bộ trên một con đường đèo và ghi độ cao ở từng cột mốc. Mình thích những quãng **lượn liên tục**: lên dốc rồi xuống dốc rồi lại lên, không có hai dốc lên liền nhau, không có khúc đất bằng. Mình muốn biết quãng lượn liền dài nhất có bao nhiêu cột mốc.

Cách của mình: đứng ở mỗi cột mốc, nhìn dốc vừa đi so với dốc trước đó. Nếu đổi chiều, quãng lượn dài thêm. Nếu hai dốc cùng chiều, quãng cũ gãy, nhưng dốc vừa đi vẫn là khởi đầu tốt cho quãng mới. Nếu gặp đất bằng, quãng mới bắt đầu từ chính cột mốc này.

| Đời thường | Khái niệm |
|---|---|
| Độ cao ở từng cột mốc | `arr[i]` |
| Dốc lên, dốc xuống, đất bằng | `cmp(arr[i], arr[i − 1])` là 1, −1, 0 |
| Quãng lượn liên tục | Đoạn gập ghềnh (turbulent) |
| Cột mốc bắt đầu quãng lượn đang đi | `start` |
| Hai dốc cùng chiều: quãng mới bắt đầu từ dốc vừa đi | `start = i − 1` |
| Đất bằng: quãng mới bắt đầu từ cột mốc này | `start = i` |
| Kỷ lục quãng lượn dài nhất | `best = max(best, i − start + 1)` |

```mermaid
flowchart TB
  A["Bước i: c = chiều<br/>từ arr[i−1] sang arr[i]"]
  B["c = 0?<br/>(đất bằng)"]
  C["start = i"]
  D["c cùng chiều<br/>bước trước?"]
  E["start = i − 1"]
  F["Đổi chiều:<br/>giữ start"]
  G["best = max(best,<br/>i − start + 1)"]
  A --> B
  B -- "có" --> C
  B -- "không" --> D
  D -- "có" --> E
  D -- "không" --> F
  C --> G
  E --> G
  F --> G
```

## Vấn đề: đoạn lượn lên xuống dài nhất

Cho mảng số nguyên `arr` dài n, với 1 ≤ n ≤ 4 · 10⁴ và 0 ≤ `arr[i]` ≤ 10⁹. Một đoạn liền `arr[i..j]` gọi là gập ghềnh nếu chiều so sánh giữa hai phần tử kề nhau đổi dấu ở mỗi bước. Đoạn một phần tử luôn gập ghềnh. Trả về độ dài đoạn gập ghềnh dài nhất. [Đề gốc LeetCode 978](https://leetcode.com/problems/longest-turbulent-subarray/)

Ví dụ `[3, 7, 2, 2, 5, 1, 6, 6]`: `3 < 7 > 2` dài 3, rồi `2 = 2` làm gãy, rồi `2 < 5 > 1 < 6` dài 4, rồi `6 = 6` gãy. Đáp án 4.

Mình từng nghĩ khi đoạn gãy thì phải bắt đầu lại từ chính phần tử gây gãy, như Kadane bỏ hẳn tiền tố âm. Hóa ra khi hai bước cùng chiều, bước thứ hai vẫn là một cặp hợp lệ, nên đoạn mới bắt đầu sớm hơn một ô: ở `i − 1`. Bỏ sót chi tiết đó làm đáp án hụt một.

## Cơ chế

### Cách 1: vét cạn

Từ mỗi điểm đầu `i`, kéo `j` sang phải chừng nào bước `(j − 1, j)` còn khác 0 và ngược chiều bước `(j − 2, j − 1)`. Gãy thì dừng, sang `i` kế tiếp. Trường hợp xấu nhất là cả mảng gập ghềnh: mỗi `i` đi tới cuối, nên O(n²) thời gian. Bộ nhớ O(1).

### Cách 2: hai bộ đếm lên và xuống

Gọi `up` là độ dài đoạn gập ghềnh dài nhất **kết thúc ở i** với bước cuối đi lên, `down` là bước cuối đi xuống. Bước cuối đi lên chỉ nối được sau một đoạn có bước cuối đi xuống, nên:

```text
arr[i] > arr[i−1]:  up = down + 1,  down = 1
arr[i] < arr[i−1]:  down = up + 1,  up = 1
arr[i] = arr[i−1]:  up = down = 1
```

Đây là quy hoạch động một chiều có hai trạng thái, giống cách [[problems/maximum-product-subarray|Maximum Product Subarray]] giữ cả tích lớn nhất lẫn nhỏ nhất. Với `[3, 7, 2, 2, 5, 1, 6, 6]`:

| i | arr[i] | chiều | up | down |
|---|---|---|---|---|
| 1 | 7 | lên | 2 | 1 |
| 2 | 2 | xuống | 1 | 3 |
| 3 | 2 | bằng | 1 | 1 |
| 4 | 5 | lên | 2 | 1 |
| 5 | 1 | xuống | 1 | 3 |
| 6 | 6 | lên | 4 | 1 |
| 7 | 6 | bằng | 1 | 1 |

Số lớn nhất từng xuất hiện là 4. O(n) thời gian, O(1) bộ nhớ.

### Cách 3: cửa sổ khởi động lại

Giữ `start`, điểm đầu của đoạn gập ghềnh dài nhất kết thúc ở i. Ở mỗi bước:

- `c = 0`: không đoạn nào chứa cặp `(i − 1, i)` gập ghềnh được, nên đoạn mới chỉ có `arr[i]`: `start = i`.
- `c` cùng chiều với bước trước: mọi đoạn chứa cả ba phần tử `i − 2, i − 1, i` đều hỏng, nên điểm đầu sớm nhất còn dùng được là `i − 1`: `start = i − 1`.
- `c` đổi chiều: đoạn cũ kéo dài thêm một ô, giữ `start`.

Đây là [[concepts/restart-argument|lý lẽ khởi động lại]] ở dạng thuần nhất: chỗ gãy là một bức tường, mọi điểm đầu nằm trước bức tường đều hỏng như nhau, nên nhảy thẳng tới sát tường. `start` chỉ tiến, không lùi, nên tổng công việc là O(n).

Cách 2 và cách 3 tính cùng một thứ: `i − start + 1` luôn bằng `max(up, down)` ở bước i.

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Vét cạn | O(n²) xấu nhất | O(1) |
| Hai bộ đếm | O(n) | O(1) |
| Cửa sổ khởi động lại | O(n) | O(1) |

### Đo: vét cạn chỉ chậm khi mảng thật sự gập ghềnh

Vét cạn từ mỗi điểm đầu chỉ đi bằng độ dài đoạn gập ghềnh bắt đầu ở đó. Trên mảng ngẫu nhiên, đoạn đó ngắn (đáp án chỉ khoảng 20), nên vét cạn gần như O(n). Trên mảng răng cưa, đoạn dài bằng cả mảng. Đoạn đo trong `solution.ts` trên Node 24, n = 20.000:

| Mảng | Đáp án | Vét cạn | Cửa sổ |
|---|---|---|---|
| Ngẫu nhiên trong [0, 1000) | 21 | khoảng 1 ms | khoảng 0,3 ms |
| Răng cưa `0, 1, 0, 1…` | 20.000 | khoảng 2.000 ms | khoảng 0,3 ms |

Một bộ kiểm chỉ có dữ liệu ngẫu nhiên sẽ không bắt được cách vét cạn. Đó là lý do bộ kiểm của LeetCode có những mảng răng cưa dài.

## Ví dụ chạy được

[TypeScript](../code/neetcode-longest-turbulent-subarray/solution.ts) · [Python](../code/neetcode-longest-turbulent-subarray/solution.py) · [Go](../code/neetcode-longest-turbulent-subarray/solution.go) · [Java](../code/neetcode-longest-turbulent-subarray/solution.java) · [JavaScript](../code/neetcode-longest-turbulent-subarray/solution.js) · [PHP](../code/neetcode-longest-turbulent-subarray/solution.php) · [Rust](../code/neetcode-longest-turbulent-subarray/solution.rs)

```ts
// So sánh hai số: 1 nếu a > b, -1 nếu a < b, 0 nếu bằng.
function cmp(a: number, b: number): number {
    return a > b ? 1 : a < b ? -1 : 0
}

// Cách 1: vét cạn. Từ mỗi điểm đầu, kéo dài tới khi chiều so sánh không còn đổi dấu.
function bruteForce(arr: number[]): number {
    const n = arr.length
    let best = 1
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const c = cmp(arr[j], arr[j - 1])
            if (c === 0) break // hai số bằng nhau thì không có chiều nào
            if (j >= i + 2 && c === cmp(arr[j - 1], arr[j - 2])) break // cùng chiều với cặp trước
            best = Math.max(best, j - i + 1)
        }
    }
    return best
}

// Cách 2: hai bộ đếm. up = đoạn dài nhất kết thúc ở i với bước cuối đi lên, down = đi xuống.
function upDown(arr: number[]): number {
    let up = 1, down = 1, best = 1
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] > arr[i - 1]) {
            up = down + 1 // bước lên nối sau một đoạn kết thúc bằng bước xuống
            down = 1
        } else if (arr[i] < arr[i - 1]) {
            down = up + 1
            up = 1
        } else {
            up = down = 1 // bằng nhau: không đoạn nào vượt qua được chỗ này
        }
        best = Math.max(best, up, down)
    }
    return best
}

// Cách 3: cửa sổ khởi động lại. start là đầu đoạn đang sống; gãy thì dời start.
function maxTurbulenceSize(arr: number[]): number {
    let start = 0, best = 1
    for (let i = 1; i < arr.length; i++) {
        const c = cmp(arr[i], arr[i - 1])
        if (c === 0) start = i // gãy ở chính i: đoạn mới chỉ có arr[i]
        else if (i >= 2 && c === cmp(arr[i - 1], arr[i - 2])) start = i - 1 // cùng chiều: giữ cặp cuối
        best = Math.max(best, i - start + 1)
    }
    return best
}
```

```python
# So sánh hai số: 1 nếu a > b, -1 nếu a < b, 0 nếu bằng.
def cmp(a: int, b: int) -> int:
    return (a > b) - (a < b)


# Cách 1: vét cạn. Từ mỗi điểm đầu, kéo dài tới khi chiều so sánh không còn đổi dấu.
def brute_force(arr: list[int]) -> int:
    n = len(arr)
    best = 1
    for i in range(n):
        for j in range(i + 1, n):
            c = cmp(arr[j], arr[j - 1])
            if c == 0:
                break  # hai số bằng nhau thì không có chiều nào
            if j >= i + 2 and c == cmp(arr[j - 1], arr[j - 2]):
                break  # cùng chiều với cặp trước
            best = max(best, j - i + 1)
    return best


# Cách 2: hai bộ đếm. up = đoạn dài nhất kết thúc ở i với bước cuối đi lên, down = đi xuống.
def up_down(arr: list[int]) -> int:
    up = down = best = 1
    for i in range(1, len(arr)):
        if arr[i] > arr[i - 1]:
            up, down = down + 1, 1  # bước lên nối sau một đoạn kết thúc bằng bước xuống
        elif arr[i] < arr[i - 1]:
            up, down = 1, up + 1
        else:
            up = down = 1  # bằng nhau: không đoạn nào vượt qua được chỗ này
        best = max(best, up, down)
    return best


# Cách 3: cửa sổ khởi động lại. start là đầu đoạn đang sống; gãy thì dời start.
def max_turbulence_size(arr: list[int]) -> int:
    start = 0
    best = 1
    for i in range(1, len(arr)):
        c = cmp(arr[i], arr[i - 1])
        if c == 0:
            start = i  # gãy ở chính i: đoạn mới chỉ có arr[i]
        elif i >= 2 and c == cmp(arr[i - 1], arr[i - 2]):
            start = i - 1  # cùng chiều: giữ cặp cuối
        best = max(best, i - start + 1)
    return best
```

```go
// So sánh hai số: 1 nếu a > b, -1 nếu a < b, 0 nếu bằng.
// Không nhân hai hiệu (a-b)*(c-d): int 64 bit chứa vừa, nhưng đổi sang int32 là tràn.
func cmp(a, b int) int {
	if a > b {
		return 1
	}
	if a < b {
		return -1
	}
	return 0
}

// Cách 1: vét cạn. Từ mỗi điểm đầu, kéo dài tới khi chiều so sánh không còn đổi dấu.
func bruteForce(arr []int) int {
	n := len(arr)
	best := 1
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			c := cmp(arr[j], arr[j-1])
			if c == 0 {
				break // hai số bằng nhau thì không có chiều nào
			}
			if j >= i+2 && c == cmp(arr[j-1], arr[j-2]) {
				break // cùng chiều với cặp trước
			}
			best = max(best, j-i+1)
		}
	}
	return best
}

// Cách 2: hai bộ đếm. up = đoạn dài nhất kết thúc ở i với bước cuối đi lên, down = đi xuống.
func upDown(arr []int) int {
	up, down, best := 1, 1, 1
	for i := 1; i < len(arr); i++ {
		switch {
		case arr[i] > arr[i-1]:
			up, down = down+1, 1 // bước lên nối sau một đoạn kết thúc bằng bước xuống
		case arr[i] < arr[i-1]:
			up, down = 1, up+1
		default:
			up, down = 1, 1 // bằng nhau: không đoạn nào vượt qua được chỗ này
		}
		best = max(best, up, down)
	}
	return best
}

// Cách 3: cửa sổ khởi động lại. start là đầu đoạn đang sống; gãy thì dời start.
func maxTurbulenceSize(arr []int) int {
	start, best := 0, 1
	for i := 1; i < len(arr); i++ {
		c := cmp(arr[i], arr[i-1])
		if c == 0 {
			start = i // gãy ở chính i: đoạn mới chỉ có arr[i]
		} else if i >= 2 && c == cmp(arr[i-1], arr[i-2]) {
			start = i - 1 // cùng chiều: giữ cặp cuối
		}
		best = max(best, i-start+1)
	}
	return best
}
```

```java
// So sánh hai số: Integer.compare trả dấu, không trừ để khỏi tràn.
// (a-b)*(c-d) < 0 tràn int với số tới 10⁹.
static int cmp(int a, int b) {
    return Integer.compare(a, b);
}

// Cách 1: vét cạn. Từ mỗi điểm đầu, kéo dài tới khi chiều so sánh không còn đổi dấu.
static int bruteForce(int[] arr) {
    int n = arr.length;
    int best = 1;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int c = cmp(arr[j], arr[j - 1]);
            if (c == 0) break; // hai số bằng nhau thì không có chiều nào
            if (j >= i + 2 && c == cmp(arr[j - 1], arr[j - 2])) break; // cùng chiều với cặp trước
            best = Math.max(best, j - i + 1);
        }
    }
    return best;
}

// Cách 2: hai bộ đếm. up = đoạn dài nhất kết thúc ở i với bước cuối đi lên, down = đi xuống.
static int upDown(int[] arr) {
    int up = 1, down = 1, best = 1;
    for (int i = 1; i < arr.length; i++) {
        if (arr[i] > arr[i - 1]) {
            up = down + 1; // bước lên nối sau một đoạn kết thúc bằng bước xuống
            down = 1;
        } else if (arr[i] < arr[i - 1]) {
            down = up + 1;
            up = 1;
        } else {
            up = down = 1; // bằng nhau: không đoạn nào vượt qua được chỗ này
        }
        best = Math.max(best, Math.max(up, down));
    }
    return best;
}

// Cách 3: cửa sổ khởi động lại. start là đầu đoạn đang sống; gãy thì dời start.
static int maxTurbulenceSize(int[] arr) {
    int start = 0, best = 1;
    for (int i = 1; i < arr.length; i++) {
        int c = cmp(arr[i], arr[i - 1]);
        if (c == 0) start = i; // gãy ở chính i: đoạn mới chỉ có arr[i]
        else if (i >= 2 && c == cmp(arr[i - 1], arr[i - 2])) start = i - 1; // cùng chiều: giữ cặp cuối
        best = Math.max(best, i - start + 1);
    }
    return best;
}
```

```js
// So sánh hai số: 1 nếu a > b, -1 nếu a < b, 0 nếu bằng.
function cmp(a, b) {
    return a > b ? 1 : a < b ? -1 : 0
}

// Cách 1: vét cạn. Từ mỗi điểm đầu, kéo dài tới khi chiều so sánh không còn đổi dấu.
function bruteForce(arr) {
    const n = arr.length
    let best = 1
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const c = cmp(arr[j], arr[j - 1])
            if (c === 0) break // hai số bằng nhau thì không có chiều nào
            if (j >= i + 2 && c === cmp(arr[j - 1], arr[j - 2])) break // cùng chiều với cặp trước
            best = Math.max(best, j - i + 1)
        }
    }
    return best
}

// Cách 2: hai bộ đếm. up = đoạn dài nhất kết thúc ở i với bước cuối đi lên, down = đi xuống.
function upDown(arr) {
    let up = 1, down = 1, best = 1
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] > arr[i - 1]) {
            up = down + 1 // bước lên nối sau một đoạn kết thúc bằng bước xuống
            down = 1
        } else if (arr[i] < arr[i - 1]) {
            down = up + 1
            up = 1
        } else {
            up = down = 1 // bằng nhau: không đoạn nào vượt qua được chỗ này
        }
        best = Math.max(best, up, down)
    }
    return best
}

// Cách 3: cửa sổ khởi động lại. start là đầu đoạn đang sống; gãy thì dời start.
function maxTurbulenceSize(arr) {
    let start = 0, best = 1
    for (let i = 1; i < arr.length; i++) {
        const c = cmp(arr[i], arr[i - 1])
        if (c === 0) start = i // gãy ở chính i: đoạn mới chỉ có arr[i]
        else if (i >= 2 && c === cmp(arr[i - 1], arr[i - 2])) start = i - 1 // cùng chiều: giữ cặp cuối
        best = Math.max(best, i - start + 1)
    }
    return best
}
```

```php
<?php
// So sánh hai số bằng toán tử <=>: 1 nếu a > b, -1 nếu a < b, 0 nếu bằng.
function cmp(int $a, int $b): int {
    return $a <=> $b;
}

// Cách 1: vét cạn. Từ mỗi điểm đầu, kéo dài tới khi chiều so sánh không còn đổi dấu.
function bruteForce(array $arr): int {
    $n = count($arr);
    $best = 1;
    for ($i = 0; $i < $n; $i++) {
        for ($j = $i + 1; $j < $n; $j++) {
            $c = cmp($arr[$j], $arr[$j - 1]);
            if ($c === 0) break; // hai số bằng nhau thì không có chiều nào
            if ($j >= $i + 2 && $c === cmp($arr[$j - 1], $arr[$j - 2])) break; // cùng chiều với cặp trước
            $best = max($best, $j - $i + 1);
        }
    }
    return $best;
}

// Cách 2: hai bộ đếm. up = đoạn dài nhất kết thúc ở i với bước cuối đi lên, down = đi xuống.
function upDown(array $arr): int {
    $up = $down = $best = 1;
    for ($i = 1; $i < count($arr); $i++) {
        if ($arr[$i] > $arr[$i - 1]) {
            $up = $down + 1; // bước lên nối sau một đoạn kết thúc bằng bước xuống
            $down = 1;
        } elseif ($arr[$i] < $arr[$i - 1]) {
            $down = $up + 1;
            $up = 1;
        } else {
            $up = $down = 1; // bằng nhau: không đoạn nào vượt qua được chỗ này
        }
        $best = max($best, $up, $down);
    }
    return $best;
}

// Cách 3: cửa sổ khởi động lại. start là đầu đoạn đang sống; gãy thì dời start.
function maxTurbulenceSize(array $arr): int {
    $start = 0;
    $best = 1;
    for ($i = 1; $i < count($arr); $i++) {
        $c = cmp($arr[$i], $arr[$i - 1]);
        if ($c === 0) $start = $i; // gãy ở chính i: đoạn mới chỉ có arr[i]
        elseif ($i >= 2 && $c === cmp($arr[$i - 1], $arr[$i - 2])) $start = $i - 1; // cùng chiều: giữ cặp cuối
        $best = max($best, $i - $start + 1);
    }
    return $best;
}
```

```rust
use std::cmp::Ordering;

// Cách 1: vét cạn. Từ mỗi điểm đầu, kéo dài tới khi chiều so sánh không còn đổi dấu.
// a.cmp(&b) trả Ordering (Less, Equal, Greater), so sánh được bằng ==.
fn brute_force(arr: &[i32]) -> usize {
    let n = arr.len();
    let mut best = 1;
    for i in 0..n {
        for j in i + 1..n {
            let c = arr[j].cmp(&arr[j - 1]);
            if c == Ordering::Equal {
                break; // hai số bằng nhau thì không có chiều nào
            }
            if j >= i + 2 && c == arr[j - 1].cmp(&arr[j - 2]) {
                break; // cùng chiều với cặp trước
            }
            best = best.max(j - i + 1);
        }
    }
    best
}

// Cách 2: hai bộ đếm. up = đoạn dài nhất kết thúc ở i với bước cuối đi lên, down = đi xuống.
fn up_down(arr: &[i32]) -> usize {
    let (mut up, mut down, mut best) = (1, 1, 1);
    for i in 1..arr.len() {
        match arr[i].cmp(&arr[i - 1]) {
            Ordering::Greater => (up, down) = (down + 1, 1), // bước lên nối sau bước xuống
            Ordering::Less => (up, down) = (1, up + 1),
            Ordering::Equal => (up, down) = (1, 1), // bằng nhau: không đoạn nào vượt qua
        }
        best = best.max(up).max(down);
    }
    best
}

// Cách 3: cửa sổ khởi động lại. start là đầu đoạn đang sống; gãy thì dời start.
fn max_turbulence_size(arr: &[i32]) -> usize {
    let (mut start, mut best) = (0, 1);
    for i in 1..arr.len() {
        let c = arr[i].cmp(&arr[i - 1]);
        if c == Ordering::Equal {
            start = i; // gãy ở chính i: đoạn mới chỉ có arr[i]
        } else if i >= 2 && c == arr[i - 1].cmp(&arr[i - 2]) {
            start = i - 1; // cùng chiều: giữ cặp cuối
        }
        best = best.max(i - start + 1);
    }
    best
}
```

Mỗi file kiểm 8 ca. Bảy ca cố định gồm mảng một phần tử, mảng toàn bằng nhau, mảng tăng dần, mảng răng cưa và một mảng có giá trị 10⁹ để bắt lỗi tràn số. Ca thứ tám sinh 500 mảng ngẫu nhiên giá trị trong [0, 4) (nhiều cặp bằng nhau) và đòi ba cách cho cùng kết quả. Cả bảy ngôn ngữ in:

```text
8/8 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên, chẳng hạn:

```text
ngẫu nhiên, n=20000: vét cạn 0.8 ms, cửa sổ 0.29 ms, đáp án 21, khớp: true
răng cưa, n=20000: vét cạn 2047.2 ms, cửa sổ 0.26 ms, đáp án 20000, khớp: true
```

## Hiểu lầm và bẫy hay gặp

- **Hai bước cùng chiều thì bắt đầu lại ở `i`.** Sai: cặp `(i − 1, i)` vẫn hợp lệ, nên đoạn mới dài 2 chứ không phải 1. Với `[1, 2, 3, 2]`, cách sai trả 2 thay vì 3 (`2, 3, 2`); với `[1, 2, 3, 2, 3]`, nó trả 3 thay vì 4 (`2, 3, 2, 3`).
- **Gặp bằng nhau thì đặt độ dài về 0.** Một phần tử vẫn là đoạn dài 1. Đặt `up = down = 1`, không phải 0, và đáp án của mảng không rỗng luôn ≥ 1.
- **Coi bước bằng nhau là "đổi chiều".** `cmp = 0` khác cả 1 lẫn −1, nên nếu chỉ kiểm `c != chiều trước`, cặp `(5, 5)` sau một bước lên sẽ bị coi là hợp lệ. Kiểm `c == 0` trước.
- **Nhân hai hiệu để kiểm đổi dấu.** `(arr[i] − arr[i−1]) * (arr[i−1] − arr[i−2]) < 0` gọn, nhưng với giá trị tới 10⁹ tích lên tới 10¹⁸: Java `int` tràn và cho dấu sai, Rust `i32` panic ở bản debug. JS và Python không tràn (JS sai số ở mức 10¹⁸ nhưng dấu vẫn đúng), Go `int` 64 bit chứa vừa. Dùng so sánh trực tiếp hoặc `Integer.compare`.
- **Cập nhật `up` và `down` lệch nhau.** Viết `up = down + 1; down = up + 1` trong cùng một nhánh là đọc `up` mới. Mỗi nhánh chỉ được đọc giá trị cũ; Python và Go gán đồng thời bằng `up, down = down + 1, 1`.
- **Rust trả `usize` nhưng LeetCode đòi `i32`.** Code ở đây dùng `usize` cho độ dài; nộp lên LeetCode thì ép `as i32` ở cuối.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao khi hai bước cùng chiều, đoạn mới bắt đầu ở i − 1 chứ không phải i?
> Cặp `(i − 1, i)` một mình là một đoạn dài 2 hợp lệ, vì nó có một chiều khác 0. Chỉ có bộ ba `i − 2, i − 1, i` là hỏng. Bắt đầu ở `i` sẽ bỏ phí cặp đó và làm đáp án hụt một.

> [!question]- Với [4, 4, 4, 9], đáp án là bao nhiêu?
> 2. Các cặp `4 = 4` làm gãy, còn `4 < 9` là đoạn dài 2.

> [!question]- Vì sao cách cửa sổ là O(n) dù có biến start?
> `start` chỉ tiến về phía `i`, không bao giờ lùi, và mỗi bước làm O(1) việc. Không có vòng lặp lồng nào.

> [!question]- Vì sao ở mỗi bước, i − start + 1 của cách 3 bằng max(up, down) của cách 2?
> Cả hai cùng đo đoạn gập ghềnh dài nhất kết thúc ở i. Bước cuối của đoạn đó đi lên hoặc đi xuống, nên độ dài là `up` hoặc `down`, và số còn lại bằng 1. Bộ kiểm ngẫu nhiên của các file xác nhận ba cách luôn cho cùng đáp án.

## Tham khảo

- [LeetCode 978, Longest Turbulent Subarray](https://leetcode.com/problems/longest-turbulent-subarray/)
- [Jeff Erickson, Algorithms, chương 4: Greedy Algorithms](https://jeffe.cs.illinois.edu/teaching/algorithms/book/04-greedy.pdf)
